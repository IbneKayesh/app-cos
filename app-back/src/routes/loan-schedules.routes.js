import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const loanSchedulesRoutes = Router();

const REQUIRED = [
  'loan_id',
  'installment_no',
  'due_date',
  'principal_due',
  'profit_due',
  'total_due',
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
  const total = Number(body.principal_due ?? 0) + Number(body.profit_due ?? 0);
  if (body.total_due !== undefined && Math.abs(Number(body.total_due) - total) > 0.0001) {
    throw new ApiError(400, 'total_due must equal principal_due + profit_due');
  }
  if (
    body.principal_paid !== undefined &&
    Number(body.principal_paid) > Number(body.principal_due ?? 0)
  ) {
    throw new ApiError(400, 'principal_paid cannot exceed principal_due');
  }
  if (
    body.profit_paid !== undefined &&
    Number(body.profit_paid) > Number(body.profit_due ?? 0)
  ) {
    throw new ApiError(400, 'profit_paid cannot exceed profit_due');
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
         FROM c_loan_schedules t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id ${where}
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

loanSchedulesRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
loanSchedulesRoutes.post('/list', getAllHandler);

loanSchedulesRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_schedules t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

loanSchedulesRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      loan_id,
      installment_no,
      due_date,
      principal_due,
      profit_due,
      total_due,
      principal_paid,
      profit_paid,
      paid_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
    validateExtra(reqBody);

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_loan_schedules (society_id, branch_id, loan_id, installment_no, due_date, principal_due, profit_due, total_due, principal_paid, profit_paid, paid_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        loan_id ?? null,
        installment_no ?? null,
        due_date ?? null,
        principal_due ?? null,
        profit_due ?? null,
        total_due ?? null,
        principal_paid ?? null,
        profit_paid ?? null,
        paid_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_schedules t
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

loanSchedulesRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      loan_id,
      installment_no,
      due_date,
      principal_due,
      profit_due,
      total_due,
      principal_paid,
      profit_paid,
      paid_date,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'loan_id', 'installment_no', 'due_date', 'principal_due', 'profit_due', 'total_due', 'principal_paid', 'profit_paid', 'paid_date', 'status'].filter(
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
      `UPDATE c_loan_schedules
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              loan_id = COALESCE($3, loan_id),
              installment_no = COALESCE($4, installment_no),
              due_date = COALESCE($5, due_date),
              principal_due = COALESCE($6, principal_due),
              profit_due = COALESCE($7, profit_due),
              total_due = COALESCE($8, total_due),
              principal_paid = COALESCE($9, principal_paid),
              profit_paid = COALESCE($10, profit_paid),
              paid_date = COALESCE($11, paid_date),
              status = COALESCE($12, status),
              updated_by = COALESCE($13, updated_by),
              updated_at = now()
        WHERE id = $14
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        loan_id ?? null,
        installment_no ?? null,
        due_date ?? null,
        principal_due ?? null,
        profit_due ?? null,
        total_due ?? null,
        principal_paid ?? null,
        profit_paid ?? null,
        paid_date ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, l.loan_no, ma.account_no FROM c_loan_schedules t
              LEFT JOIN c_loans l ON l.id = t.loan_id
              LEFT JOIN c_member_accounts ma ON ma.id = l.member_account_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

loanSchedulesRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_loan_schedules WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
