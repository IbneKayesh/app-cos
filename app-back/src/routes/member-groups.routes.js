import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const memberGroupsRouter = Router();

const TABLE = 'c_member_groups';
const FROM = `c_member_groups g
              LEFT JOIN a_branches b ON b.id = g.branch_id`;
const SELECT = `g.*, b.name_en AS branch_name,
  (SELECT count(*)::int FROM c_member_group_members m
    WHERE m.group_id = g.id AND m.status = 'Active') AS member_count,
  (SELECT count(DISTINCT d.cycle_month)::int FROM c_member_group_deposits d
    WHERE d.group_id = g.id) AS collected_months,
  (SELECT count(*)::int FROM c_member_group_payouts p
    WHERE p.group_id = g.id) AS paid_months,
  (g.share_value * g.member_limit) AS payout_amount`;
const ORDER_BY = 'g.start_date DESC, g.group_no DESC';
const WRITABLE = [
  'society_id', 'branch_id', 'group_no', 'group_name', 'share_value',
  'member_limit', 'start_date', 'status',
];
const UPDATE_WRITABLE = [
  'branch_id', 'group_name', 'share_value', 'member_limit', 'start_date', 'status',
];
const REQUIRED = ['branch_id', 'group_name', 'share_value', 'member_limit', 'start_date', 'status'];
const SEARCHABLE = ['group_no', 'group_name'];
const FILTERS = ['society_id', 'branch_id', 'status'];

function serialize(row) {
  const { __total, ...clean } = row; // eslint-disable-line no-unused-vars
  return clean;
}

function pick(body, columns) {
  const values = {};
  for (const column of columns) {
    if (body[column] !== undefined) values[column] = body[column];
  }
  return values;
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

function validateCreate(body) {
  const missing = REQUIRED.filter(
    (column) => body[column] === undefined || body[column] === null || body[column] === '',
  );
  if (missing.length) throw new ApiError(400, `Missing required fields: ${missing.join(', ')}`);
  validateNumbers(body);
}

function validateUpdate(body) {
  const empty = REQUIRED.filter(
    (column) => body[column] !== undefined && (body[column] === null || body[column] === ''),
  );
  if (empty.length) throw new ApiError(400, `Missing required fields: ${empty.join(', ')}`);
  validateNumbers(body);
}

async function loadGroupRow(id) {
  const result = await query(`SELECT ${SELECT} FROM ${FROM} WHERE g.id = $1`, [id]);
  if (!result.rows[0]) throw new ApiError(404, 'Member group not found');
  return serialize(result.rows[0]);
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

memberGroupsRouter.post(
  '/list',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(params.limit) || 20));
    const values = [];
    const conditions = [];

    if (params.q && SEARCHABLE.length) {
      values.push(`%${params.q}%`);
      const term = `$${values.length}`;
      conditions.push(`(${SEARCHABLE.map((column) => `g.${column} ILIKE ${term}`).join(' OR ')})`);
    }
    for (const column of FILTERS) {
      const value = params[column];
      if (value !== undefined && value !== null && value !== '') {
        values.push(value);
        conditions.push(`g.${column} = $${values.length}`);
      }
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT ${SELECT}, count(*) OVER() AS __total
         FROM ${FROM} ${where}
        ORDER BY ${ORDER_BY}
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, (page - 1) * limit],
    );
    const total = Number(result.rows[0]?.__total ?? 0);

    res.json({
      data: result.rows.map(serialize),
      meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  }),
);

memberGroupsRouter.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    res.json({ data: await loadGroupRow(id) });
  }),
);

memberGroupsRouter.post(
  '/detail',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    res.json({ data: await loadDetail(id) });
  }),
);

memberGroupsRouter.post(
  '/create',
  asyncHandler(async (req, res) => {
    const body = pick(req.body ?? {}, WRITABLE);
    if (!body.society_id) body.society_id = env.defaultSocietyId;
    if (!body.group_no) {
      body.group_no = await nextNumber(query, {
        table: TABLE,
        column: 'group_no',
        prefix: 'GRP',
        pad: 3,
        societyId: body.society_id,
      });
    }
    validateCreate(body);
    body.created_by = req.body?.created_by || env.systemUserId;
    body.updated_by = body.created_by;

    const keys = Object.keys(body);
    const inserted = await query(
      `INSERT INTO ${TABLE} (${keys.join(', ')})
       VALUES (${keys.map((_, index) => `$${index + 1}`).join(', ')})
       RETURNING id`,
      keys.map((key) => body[key]),
    );
    res.status(201).json({ data: await loadGroupRow(inserted.rows[0].id) });
  }),
);

memberGroupsRouter.post(
  '/update',
  asyncHandler(async (req, res) => {
    const { id, ...rest } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const body = pick(rest, UPDATE_WRITABLE);
    const keys = Object.keys(body);
    if (!keys.length) throw new ApiError(400, 'No updatable fields provided');
    validateUpdate(body);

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
      ((body.share_value !== undefined && Number(body.share_value) !== Number(row.share_value)) ||
        (body.member_limit !== undefined &&
          Number(body.member_limit) !== Number(row.member_limit)))
    ) {
      throw new ApiError(
        400,
        'Share value and member count cannot change after collections have started',
      );
    }

    body.updated_by = env.systemUserId;
    const allKeys = [...keys, 'updated_by'];
    await query(
      `UPDATE ${TABLE}
          SET ${allKeys.map((key, index) => `${key} = $${index + 1}`).join(', ')},
              updated_at = now()
        WHERE id = $${allKeys.length + 1}`,
      [...allKeys.map((key) => body[key]), id],
    );
    res.json({ data: await loadGroupRow(id) });
  }),
);

memberGroupsRouter.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Member group not found');
    res.json({ data: { id } });
  }),
);

memberGroupsRouter.post(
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
    res.status(201).json({ data: await loadDetail(group_id) });
  }),
);

memberGroupsRouter.post(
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
    res.json({ data: await loadDetail(group_id) });
  }),
);

/** Collects one month's equal share from every active member. */
memberGroupsRouter.post(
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
      meta: { cycle_month: result.cycleMonth, deposits: result.deposits },
    });
  }),
);

/** Chooses the month's winner and pays out the whole collection. */
memberGroupsRouter.post(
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
      meta: { cycle_month: result.cycleMonth, winner_member_id: result.winnerId },
    });
  }),
);
