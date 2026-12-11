import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const dpsAccountsRoutes = Router();

const REQUIRED = [
  'member_account_id',
  'party_id',
  'ledger_account_id',
  'installment_amount',
  'frequency',
  'start_date',
  'maturity_date',
  'duration',
  'duration_unit',
  'total_installments',
  'profit_rate',
  'calculation_method',
  'expected_maturity_amount',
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
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }
    if (reqBody.frequency !== undefined && reqBody.frequency !== null && reqBody.frequency !== '') {
      values.push(reqBody.frequency);
      conditions.push(`t.frequency = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name, count(*) OVER() AS __total
         FROM c_dps_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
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

dpsAccountsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
dpsAccountsRoutes.post('/list', getAllHandler);

dpsAccountsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_dps_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

dpsAccountsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      member_account_id,
      party_id,
      ledger_account_id,
      installment_amount,
      frequency,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      total_installments,
      profit_rate,
      calculation_method,
      expected_maturity_amount,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
    if (Number(reqBody.installment_amount) <= 0) {
    throw new ApiError(400, 'installment_amount must be greater than zero');
  }
  if (Number(reqBody.total_installments) <= 0 || Number(reqBody.duration) <= 0) {
    throw new ApiError(400, 'duration and total_installments must be greater than zero');
  }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_dps_accounts (society_id, branch_id, member_account_id, party_id, ledger_account_id, installment_amount, frequency, start_date, maturity_date, duration, duration_unit, total_installments, profit_rate, calculation_method, expected_maturity_amount, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        installment_amount ?? null,
        frequency ?? null,
        start_date ?? null,
        maturity_date ?? null,
        duration ?? null,
        duration_unit ?? null,
        total_installments ?? null,
        profit_rate ?? null,
        calculation_method ?? null,
        expected_maturity_amount ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_dps_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

dpsAccountsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      member_account_id,
      party_id,
      ledger_account_id,
      installment_amount,
      frequency,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      total_installments,
      profit_rate,
      calculation_method,
      expected_maturity_amount,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'member_account_id', 'party_id', 'ledger_account_id', 'installment_amount', 'frequency', 'start_date', 'maturity_date', 'duration', 'duration_unit', 'total_installments', 'profit_rate', 'calculation_method', 'expected_maturity_amount', 'status'].filter(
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
    if (reqBody.installment_amount !== undefined && Number(reqBody.installment_amount) <= 0) {
    throw new ApiError(400, 'installment_amount must be greater than zero');
  }

    const result = await query(
      `UPDATE c_dps_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_account_id = COALESCE($3, member_account_id),
              party_id = COALESCE($4, party_id),
              ledger_account_id = COALESCE($5, ledger_account_id),
              installment_amount = COALESCE($6, installment_amount),
              frequency = COALESCE($7, frequency),
              start_date = COALESCE($8, start_date),
              maturity_date = COALESCE($9, maturity_date),
              duration = COALESCE($10, duration),
              duration_unit = COALESCE($11, duration_unit),
              total_installments = COALESCE($12, total_installments),
              profit_rate = COALESCE($13, profit_rate),
              calculation_method = COALESCE($14, calculation_method),
              expected_maturity_amount = COALESCE($15, expected_maturity_amount),
              status = COALESCE($16, status),
              updated_by = COALESCE($17, updated_by),
              updated_at = now()
        WHERE id = $18
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        installment_amount ?? null,
        frequency ?? null,
        start_date ?? null,
        maturity_date ?? null,
        duration ?? null,
        duration_unit ?? null,
        total_installments ?? null,
        profit_rate ?? null,
        calculation_method ?? null,
        expected_maturity_amount ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_dps_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

dpsAccountsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_dps_accounts WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
