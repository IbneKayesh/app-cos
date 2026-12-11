import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const dpsSchedulesRoutes = Router();

const REQUIRED = [
  'dps_account_id',
  'installment_no',
  'due_date',
  'due_amount',
  'paid_amount',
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

const getAllHandler = asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};

    const page = Math.max(1, Number(reqBody.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
    const values = [];
    const conditions = [];

    if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== '') {
      values.push(reqBody.branch_id);
      conditions.push(`t.branch_id = $${values.length}`);
    }
    if (reqBody.dps_account_id !== undefined && reqBody.dps_account_id !== null && reqBody.dps_account_id !== '') {
      values.push(reqBody.dps_account_id);
      conditions.push(`t.dps_account_id = $${values.length}`);
    }
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, ma.account_no, count(*) OVER() AS __total
         FROM c_dps_schedules t
              LEFT JOIN c_dps_accounts d ON d.id = t.dps_account_id
              LEFT JOIN c_member_accounts ma ON ma.id = d.member_account_id ${where}
        ORDER BY t.due_date ASC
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

dpsSchedulesRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
dpsSchedulesRoutes.post('/list', getAllHandler);

dpsSchedulesRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, ma.account_no FROM c_dps_schedules t
              LEFT JOIN c_dps_accounts d ON d.id = t.dps_account_id
              LEFT JOIN c_member_accounts ma ON ma.id = d.member_account_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

dpsSchedulesRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      dps_account_id,
      installment_no,
      due_date,
      due_amount,
      paid_amount,
      paid_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
    if (Number(reqBody.paid_amount) > Number(reqBody.due_amount)) {
    throw new ApiError(400, 'paid_amount cannot exceed due_amount');
  }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_dps_schedules (society_id, branch_id, dps_account_id, installment_no, due_date, due_amount, paid_amount, paid_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        dps_account_id ?? null,
        installment_no ?? null,
        due_date ?? null,
        due_amount ?? null,
        paid_amount ?? null,
        paid_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, ma.account_no FROM c_dps_schedules t
              LEFT JOIN c_dps_accounts d ON d.id = t.dps_account_id
              LEFT JOIN c_member_accounts ma ON ma.id = d.member_account_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

dpsSchedulesRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      dps_account_id,
      installment_no,
      due_date,
      due_amount,
      paid_amount,
      paid_date,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'dps_account_id', 'installment_no', 'due_date', 'due_amount', 'paid_amount', 'paid_date', 'status'].filter(
      (column) => reqBody[column] !== undefined,
    );
    if (!provided.length) throw new ApiError(400, 'No updatable fields provided');

    const emptyProvided = REQUIRED.filter(
      (column) =>
        reqBody[column] !== undefined && (reqBody[column] === null || reqBody[column] === ''),
    );
    if (emptyProvided.length) {
      throw new ApiError(400, emptyProvided.join(', ') + ' is missing');
    }
    if (reqBody.paid_amount !== undefined && reqBody.due_amount !== undefined && Number(reqBody.paid_amount) > Number(reqBody.due_amount)) {
    throw new ApiError(400, 'paid_amount cannot exceed due_amount');
  }

    const result = await query(
      `UPDATE c_dps_schedules
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              dps_account_id = COALESCE($3, dps_account_id),
              installment_no = COALESCE($4, installment_no),
              due_date = COALESCE($5, due_date),
              due_amount = COALESCE($6, due_amount),
              paid_amount = COALESCE($7, paid_amount),
              paid_date = COALESCE($8, paid_date),
              status = COALESCE($9, status),
              updated_by = COALESCE($10, updated_by),
              updated_at = now()
        WHERE id = $11
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        dps_account_id ?? null,
        installment_no ?? null,
        due_date ?? null,
        due_amount ?? null,
        paid_amount ?? null,
        paid_date ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, ma.account_no FROM c_dps_schedules t
              LEFT JOIN c_dps_accounts d ON d.id = t.dps_account_id
              LEFT JOIN c_member_accounts ma ON ma.id = d.member_account_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

dpsSchedulesRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_dps_schedules WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
