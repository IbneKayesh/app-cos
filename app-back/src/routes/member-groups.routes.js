import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const memberGroupsRoutes = Router();

const REQUIRED = [
  'branch_id',
  'group_name',
  'share_value',
  'member_limit',
  'start_date',
  'status',
];

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === '',
  );
  if (missing.length) return missing.join(', ');
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function validateNumbers(body) {
  if (body.share_value !== undefined) {
    const share = Number(body.share_value);
    if (!Number.isFinite(share) || share <= 0) {
      throw new ApiError(400, 'share_value must be greater than zero');
    }
  }
  if (body.member_limit !== undefined) {
    const limit = Number(body.member_limit);
    if (!Number.isInteger(limit) || limit < 2 || limit > 100) {
      throw new ApiError(400, 'member_limit must be a whole number between 2 and 100');
    }
  }
}

async function loadGroupRow(id) {
  const result = await query(
    `SELECT g.*, b.name_en AS branch_name,
            (SELECT count(*)::int FROM c_member_group_members m
              WHERE m.group_id = g.id AND m.status = 'Active') AS member_count,
            (SELECT count(DISTINCT d.cycle_month)::int FROM c_member_group_deposits d
              WHERE d.group_id = g.id) AS collected_months,
            (SELECT count(*)::int FROM c_member_group_payouts p
              WHERE p.group_id = g.id) AS paid_months,
            (g.share_value * g.member_limit) AS payout_amount
       FROM c_member_groups g
       LEFT JOIN a_branches b ON b.id = g.branch_id
      WHERE g.id = $1`,
    [id],
  );
  if (!result.rows[0]) throw new ApiError(404, 'Member group not found');
  const row = result.rows[0];
  delete row.__total;
  return row;
}

/** Full group view: members, the deposit matrix and the monthly winners. */
async function loadDetail(id) {
  const group = await loadGroupRow(id);

  const members = await query(
    `SELECT gm.id, gm.member_id, gm.joined_date, gm.status,
            m.member_no, m.name_en, m.phone, m.branch_id,
            p.cycle_month AS won_month
       FROM c_member_group_members gm
       JOIN c_members m ON m.id = gm.member_id
       LEFT JOIN c_member_group_payouts p
         ON p.group_id = gm.group_id AND p.winner_member_id = gm.member_id
      WHERE gm.group_id = $1
      ORDER BY gm.joined_date, m.member_no`,
    [id],
  );

  const deposits = await query(
    `SELECT member_id, cycle_month, amount, deposit_date, status
       FROM c_member_group_deposits
      WHERE group_id = $1
      ORDER BY cycle_month, member_id`,
    [id],
  );

  const payouts = await query(
    `SELECT p.id, p.cycle_month, p.winner_member_id, p.payout_date, p.amount, p.status,
            m.member_no AS winner_member_no, m.name_en AS winner_name
       FROM c_member_group_payouts p
       JOIN c_members m ON m.id = p.winner_member_id
      WHERE p.group_id = $1
      ORDER BY p.cycle_month`,
    [id],
  );

  const collectedMonths = Number(group.collected_months);
  const paidMonths = Number(group.paid_months);
  const memberCount = Number(group.member_count);
  const memberLimit = Number(group.member_limit);
  const shareValue = Number(group.share_value);
  const totalCollected = deposits.rows.reduce((sum, row) => sum + Number(row.amount), 0);
  const totalPaidOut = payouts.rows.reduce((sum, row) => sum + Number(row.amount), 0);

  const active = group.status === 'Active';
  const full = memberCount === memberLimit;
  const canCollect =
    active && full && collectedMonths < memberLimit && collectedMonths === paidMonths;
  const canDraw = active && collectedMonths > paidMonths && paidMonths < memberLimit;

  return {
    group,
    members: members.rows,
    deposits: deposits.rows,
    payouts: payouts.rows,
    summary: {
      member_count: memberCount,
      member_limit: memberLimit,
      share_value: shareValue,
      monthly_collection: shareValue * memberCount,
      payout_amount: shareValue * memberCount,
      collected_months: collectedMonths,
      paid_months: paidMonths,
      total_collected: totalCollected,
      total_paid_out: totalPaidOut,
      remaining_members: memberLimit - paidMonths,
      next_collect_month: canCollect ? collectedMonths + 1 : null,
      next_draw_month: canDraw ? collectedMonths : null,
      can_collect: canCollect,
      can_draw: canDraw,
      is_complete: paidMonths >= memberLimit,
    },
  };
}

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const page = Math.max(1, Number(reqBody.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
  const values = [];
  const conditions = [];

  if (reqBody.q) {
    values.push(`%${reqBody.q}%`);
    conditions.push(
      `(g.group_no ILIKE $${values.length} OR g.group_name ILIKE $${values.length})`,
    );
  }
  if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
    values.push(reqBody.society_id);
    conditions.push(`g.society_id = $${values.length}`);
  }
  if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== '') {
    values.push(reqBody.branch_id);
    conditions.push(`g.branch_id = $${values.length}`);
  }
  if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
    values.push(reqBody.status);
    conditions.push(`g.status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT g.*, b.name_en AS branch_name,
            (SELECT count(*)::int FROM c_member_group_members m
              WHERE m.group_id = g.id AND m.status = 'Active') AS member_count,
            (SELECT count(DISTINCT d.cycle_month)::int FROM c_member_group_deposits d
              WHERE d.group_id = g.id) AS collected_months,
            (SELECT count(*)::int FROM c_member_group_payouts p
              WHERE p.group_id = g.id) AS paid_months,
            (g.share_value * g.member_limit) AS payout_amount,
            count(*) OVER() AS __total
       FROM c_member_groups g
       LEFT JOIN a_branches b ON b.id = g.branch_id ${where}
      ORDER BY g.start_date DESC, g.group_no DESC
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  const total = Number(result.rows[0]?.__total ?? 0);
  const rows = result.rows.map((row) => {
    const clean = { ...row };
    delete clean.__total;
    return clean;
  });

  res.json({
    data: rows,
    meta: {
      success: true,
      message: 'Data retrieved successfully',
      rows: rows.length,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

memberGroupsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
memberGroupsRoutes.post('/list', getAllHandler);

memberGroupsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    res.json({
      data: await loadGroupRow(id),
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

memberGroupsRoutes.post(
  '/detail',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    res.json({
      data: await loadDetail(id),
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

memberGroupsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      group_no,
      group_name,
      share_value,
      member_limit,
      start_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, 'Missing required fields: ' + missing);
    }
    validateNumbers(reqBody);

    let resolvedGroupNo = group_no;
    if (!resolvedGroupNo) {
      resolvedGroupNo = await nextNumber(query, {
        table: 'c_member_groups',
        column: 'group_no',
        prefix: 'GRP',
        pad: 3,
        societyId: society_id,
      });
    }
    reqBody.group_no = resolvedGroupNo;

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_member_groups (society_id, branch_id, group_no, group_name, share_value, member_limit, start_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        resolvedGroupNo ?? null,
        group_name ?? null,
        share_value ?? null,
        member_limit ?? null,
        start_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    res.status(201).json({
      data: await loadGroupRow(inserted.rows[0].id),
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

memberGroupsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      branch_id,
      group_name,
      share_value,
      member_limit,
      start_date,
      status,
    } = reqBody;

    const provided = ['branch_id', 'group_name', 'share_value', 'member_limit', 'start_date', 'status'].filter(
      (column) => reqBody[column] !== undefined,
    );
    if (!provided.length) throw new ApiError(400, 'No updatable fields provided');

    const emptyProvided = REQUIRED.filter(
      (column) =>
        reqBody[column] !== undefined && (reqBody[column] === null || reqBody[column] === ''),
    );
    if (emptyProvided.length) {
      throw new ApiError(400, 'Missing required fields: ' + emptyProvided.join(', '));
    }
    validateNumbers(reqBody);

    const current = await query(
      `SELECT g.share_value, g.member_limit,
              EXISTS (SELECT 1 FROM c_member_group_deposits d WHERE d.group_id = g.id) AS has_deposits
         FROM c_member_groups g WHERE g.id = $1`,
      [id],
    );
    if (!current.rows[0]) throw new ApiError(404, 'Member group not found');

    const row = current.rows[0];
    if (
      row.has_deposits &&
      ((reqBody.share_value !== undefined && Number(reqBody.share_value) !== Number(row.share_value)) ||
        (reqBody.member_limit !== undefined &&
          Number(reqBody.member_limit) !== Number(row.member_limit)))
    ) {
      throw new ApiError(
        400,
        'Share value and member count cannot change after collections have started',
      );
    }

    const result = await query(
      `UPDATE c_member_groups
          SET branch_id = COALESCE($1, branch_id),
              group_name = COALESCE($2, group_name),
              share_value = COALESCE($3, share_value),
              member_limit = COALESCE($4, member_limit),
              start_date = COALESCE($5, start_date),
              status = COALESCE($6, status),
              updated_by = $7,
              updated_at = now()
        WHERE id = $8
        RETURNING id`,
      [
        branch_id ?? null,
        group_name ?? null,
        share_value ?? null,
        member_limit ?? null,
        start_date ?? null,
        status ?? null,
        env.systemUserId,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Member group not found');
    res.json({
      data: await loadGroupRow(id),
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

memberGroupsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_member_groups WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Member group not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);

memberGroupsRoutes.post(
  '/add-member',
  asyncHandler(async (req, res) => {
    const { group_id, member_id, joined_date } = req.body ?? {};
    if (!group_id || !member_id) {
      throw new ApiError(400, 'group_id and member_id are required');
    }

    const group = await query(
      `SELECT id, society_id, status, member_limit,
              (SELECT count(*)::int FROM c_member_group_members m
                WHERE m.group_id = c_member_groups.id AND m.status = 'Active') AS member_count
         FROM c_member_groups WHERE id = $1`,
      [group_id],
    );
    if (!group.rows[0]) throw new ApiError(404, 'Member group not found');
    if (group.rows[0].status !== 'Active') {
      throw new ApiError(400, 'Only an active group can accept new members');
    }
    if (Number(group.rows[0].member_count) >= Number(group.rows[0].member_limit)) {
      throw new ApiError(400, `This group is already full (${group.rows[0].member_limit} members)`);
    }

    const member = await query(`SELECT id FROM c_members WHERE id = $1`, [member_id]);
    if (!member.rows[0]) throw new ApiError(404, 'Member not found');

    const exists = await query(
      `SELECT id FROM c_member_group_members WHERE group_id = $1 AND member_id = $2`,
      [group_id, member_id],
    );
    if (exists.rows[0]) throw new ApiError(400, 'This member is already in the group');

    await query(
      `INSERT INTO c_member_group_members
         (society_id, group_id, member_id, joined_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, 'Active', $5, $5)`,
      [
        group.rows[0].society_id,
        group_id,
        member_id,
        joined_date || todayDate(),
        env.systemUserId,
      ],
    );
    res.status(201).json({
      data: await loadDetail(group_id),
      meta: { success: true, message: 'Member added successfully', rows: 1 },
    });
  }),
);

memberGroupsRoutes.post(
  '/remove-member',
  asyncHandler(async (req, res) => {
    const { group_id, member_id } = req.body ?? {};
    if (!group_id || !member_id) {
      throw new ApiError(400, 'group_id and member_id are required');
    }

    const started = await query(
      `SELECT EXISTS (SELECT 1 FROM c_member_group_deposits WHERE group_id = $1) AS has_deposits`,
      [group_id],
    );
    if (started.rows[0]?.has_deposits) {
      throw new ApiError(400, 'Members cannot be removed after collections have started');
    }

    const removed = await query(
      `DELETE FROM c_member_group_members WHERE group_id = $1 AND member_id = $2`,
      [group_id, member_id],
    );
    if (!removed.rowCount) throw new ApiError(404, 'This member is not in the group');
    res.json({
      data: await loadDetail(group_id),
      meta: { success: true, message: 'Member removed successfully', rows: removed.rowCount },
    });
  }),
);

/** Collects one month's equal share from every active member. */
memberGroupsRoutes.post(
  '/collect',
  asyncHandler(async (req, res) => {
    const { group_id, deposit_date } = req.body ?? {};
    if (!group_id) throw new ApiError(400, 'group_id is required');

    const result = await withTransaction(async (client) => {
      const group = await client.query(
        `SELECT * FROM c_member_groups WHERE id = $1 FOR UPDATE`,
        [group_id],
      );
      if (!group.rows[0]) throw new ApiError(404, 'Member group not found');
      const row = group.rows[0];

      if (row.status !== 'Active') {
        throw new ApiError(400, `This group is ${row.status.toLowerCase()}`);
      }

      const members = await client.query(
        `SELECT count(*)::int AS n FROM c_member_group_members
          WHERE group_id = $1 AND status = 'Active'`,
        [group_id],
      );
      const memberCount = Number(members.rows[0].n);
      if (memberCount !== Number(row.member_limit)) {
        throw new ApiError(
          400,
          `The group needs exactly ${row.member_limit} members before collecting (has ${memberCount})`,
        );
      }

      const months = await client.query(
        `SELECT count(DISTINCT cycle_month)::int AS n FROM c_member_group_deposits
          WHERE group_id = $1`,
        [group_id],
      );
      const payouts = await client.query(
        `SELECT count(*)::int AS n FROM c_member_group_payouts WHERE group_id = $1`,
        [group_id],
      );
      const collected = Number(months.rows[0].n);
      const paid = Number(payouts.rows[0].n);

      if (collected >= Number(row.member_limit)) {
        throw new ApiError(400, 'All months have already been collected');
      }
      if (collected !== paid) {
        throw new ApiError(
          400,
          `Draw the winner for month ${collected} before collecting month ${collected + 1}`,
        );
      }

      const cycleMonth = collected + 1;
      const inserted = await client.query(
        `INSERT INTO c_member_group_deposits
           (society_id, group_id, member_id, cycle_month, deposit_date,
            amount, status, created_by, updated_by)
         SELECT $1, gm.group_id, gm.member_id, $2, $3, $4, 'Paid', $5, $5
           FROM c_member_group_members gm
          WHERE gm.group_id = $6 AND gm.status = 'Active'`,
        [
          row.society_id,
          cycleMonth,
          deposit_date || todayDate(),
          row.share_value,
          env.systemUserId,
          group_id,
        ],
      );

      return { cycleMonth, deposits: inserted.rowCount };
    });

    res.status(201).json({
      data: await loadDetail(group_id),
      meta: {
        success: true,
        message: 'Collection saved successfully',
        rows: result.deposits,
        cycle_month: result.cycleMonth,
        deposits: result.deposits,
      },
    });
  }),
);

/** Chooses the month's winner and pays out the whole collection. */
memberGroupsRoutes.post(
  '/draw',
  asyncHandler(async (req, res) => {
    const { group_id, winner_member_id, payout_date } = req.body ?? {};
    if (!group_id) throw new ApiError(400, 'group_id is required');

    const result = await withTransaction(async (client) => {
      const group = await client.query(
        `SELECT * FROM c_member_groups WHERE id = $1 FOR UPDATE`,
        [group_id],
      );
      if (!group.rows[0]) throw new ApiError(404, 'Member group not found');
      const row = group.rows[0];

      if (row.status !== 'Active') {
        throw new ApiError(400, `This group is ${row.status.toLowerCase()}`);
      }

      const months = await client.query(
        `SELECT count(DISTINCT cycle_month)::int AS n FROM c_member_group_deposits
          WHERE group_id = $1`,
        [group_id],
      );
      const payouts = await client.query(
        `SELECT count(*)::int AS n FROM c_member_group_payouts WHERE group_id = $1`,
        [group_id],
      );
      const collected = Number(months.rows[0].n);
      const paid = Number(payouts.rows[0].n);

      if (collected <= paid) {
        throw new ApiError(
          400,
          collected >= Number(row.member_limit)
            ? 'Every month already has a winner'
            : `Collect month ${collected + 1} before drawing a winner`,
        );
      }

      const cycleMonth = collected;
      const collection = await client.query(
        `SELECT COALESCE(sum(amount), 0) AS total, count(*)::int AS n
           FROM c_member_group_deposits
          WHERE group_id = $1 AND cycle_month = $2`,
        [group_id, cycleMonth],
      );
      if (Number(collection.rows[0].n) !== Number(row.member_limit)) {
        throw new ApiError(400, 'This month is not fully collected yet');
      }

      const eligible = await client.query(
        `SELECT gm.member_id
           FROM c_member_group_members gm
          WHERE gm.group_id = $1 AND gm.status = 'Active'
            AND NOT EXISTS (
              SELECT 1 FROM c_member_group_payouts p
               WHERE p.group_id = gm.group_id AND p.winner_member_id = gm.member_id
            )
          ORDER BY random()`,
        [group_id],
      );

      let winnerId = winner_member_id || eligible.rows[0]?.member_id;
      if (!winnerId) throw new ApiError(400, 'No member is left to win');
      if (winner_member_id) {
        const isValid = eligible.rows.some((item) => item.member_id === winner_member_id);
        if (!isValid) {
          throw new ApiError(400, 'The selected member has already won or is not in the group');
        }
      }

      await client.query(
        `INSERT INTO c_member_group_payouts
           (society_id, group_id, cycle_month, winner_member_id, payout_date,
            amount, status, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, 'Paid', $7, $7)`,
        [
          row.society_id,
          group_id,
          cycleMonth,
          winnerId,
          payout_date || todayDate(),
          collection.rows[0].total,
          env.systemUserId,
        ],
      );

      if (paid + 1 >= Number(row.member_limit)) {
        await client.query(
          `UPDATE c_member_groups SET status = 'Completed', updated_at = now() WHERE id = $1`,
          [group_id],
        );
      }

      return { cycleMonth, winnerId };
    });

    res.status(201).json({
      data: await loadDetail(group_id),
      meta: {
        success: true,
        message: 'Winner drawn successfully',
        rows: 1,
        cycle_month: result.cycleMonth,
        winner_member_id: result.winnerId,
      },
    });
  }),
);
