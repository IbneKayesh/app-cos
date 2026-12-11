import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const branchLedgersRoutes = Router();

const REQUIRED = [
  'branch_id',
  'account_id',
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

    if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== '') {
      values.push(reqBody.branch_id);
      conditions.push(`t.branch_id = $${values.length}`);
    }
    if (reqBody.account_id !== undefined && reqBody.account_id !== null && reqBody.account_id !== '') {
      values.push(reqBody.account_id);
      conditions.push(`t.account_id = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name, count(*) OVER() AS __total
         FROM b_branches_coa t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN a_branches b ON b.id = t.branch_id ${where}
        ORDER BY t.created_at DESC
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

branchLedgersRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
branchLedgersRoutes.post('/list', getAllHandler);

branchLedgersRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name FROM b_branches_coa t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

branchLedgersRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const {
      branch_id,
      account_id,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO b_branches_coa (branch_id, account_id, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        branch_id ?? null,
        account_id ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name FROM b_branches_coa t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

branchLedgersRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      branch_id,
      account_id,
      status,
    } = reqBody;

    const provided = ['branch_id', 'account_id', 'status'].filter(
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

    const result = await query(
      `UPDATE b_branches_coa
          SET branch_id = COALESCE($1, branch_id),
              account_id = COALESCE($2, account_id),
              status = COALESCE($3, status),
              updated_by = COALESCE($4, updated_by),
              updated_at = now()
        WHERE id = $5
        RETURNING id`,
      [
        branch_id ?? null,
        account_id ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name FROM b_branches_coa t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

branchLedgersRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM b_branches_coa WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
