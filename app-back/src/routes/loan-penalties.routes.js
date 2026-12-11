import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const loanPenaltiesRoutes = Router();

const REQUIRED = [
  'loan_id',
  'penalty_date',
  'amount',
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

function validateAmounts(body) {
  if (body.amount !== undefined && Number(body.amount) <= 0) {
    throw new ApiError(400, 'amount must be greater than zero');
  }
  if (
    body.paid_amount !== undefined &&
    body.amount !== undefined &&
    Number(body.paid_amount) > Number(body.amount)
  ) {
    throw new ApiError(400, 'paid_amount cannot exceed amount');
  }

}

function validateExtra(body) {
  validateAmounts(body);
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
    if (reqBody.loan_id !== undefined && reqBody.loan_id !== null && reqBody.loan_id !== '') {
      values.push(reqBody.loan_id);
      conditions.push(`t.loan_id = $${values.length}`);
    }
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, l.loan_no, ma.account_no, count(*) OVER() AS __total
         FROM c_loan_penalties t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id ${where}
        ORDER BY t.penalty_date DESC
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

loanPenaltiesRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
loanPenaltiesRoutes.post('/list', getAllHandler);

loanPenaltiesRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_penalties t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

loanPenaltiesRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      loan_id,
      journal_entry_id,
      penalty_date,
      amount,
      paid_amount,
      reason,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
    validateExtra(reqBody);

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_loan_penalties (society_id, branch_id, loan_id, journal_entry_id, penalty_date, amount, paid_amount, reason, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        loan_id ?? null,
        journal_entry_id ?? null,
        penalty_date ?? null,
        amount ?? null,
        paid_amount ?? null,
        reason ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_penalties t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

loanPenaltiesRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      loan_id,
      journal_entry_id,
      penalty_date,
      amount,
      paid_amount,
      reason,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'loan_id', 'journal_entry_id', 'penalty_date', 'amount', 'paid_amount', 'reason', 'status'].filter(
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
    validateExtra(reqBody);

    const result = await query(
      `UPDATE c_loan_penalties
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              loan_id = COALESCE($3, loan_id),
              journal_entry_id = COALESCE($4, journal_entry_id),
              penalty_date = COALESCE($5, penalty_date),
              amount = COALESCE($6, amount),
              paid_amount = COALESCE($7, paid_amount),
              reason = COALESCE($8, reason),
              status = COALESCE($9, status),
              updated_by = COALESCE($10, updated_by),
              updated_at = now()
        WHERE id = $11
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        loan_id ?? null,
        journal_entry_id ?? null,
        penalty_date ?? null,
        amount ?? null,
        paid_amount ?? null,
        reason ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_penalties t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

loanPenaltiesRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_loan_penalties WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
