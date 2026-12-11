import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const savingsAccountsRoutes = Router();

const REQUIRED = [
  'member_account_id',
  'party_id',
  'ledger_account_id',
  'minimum_balance',
  'opening_deposit',
  'profit_rate',
  'profit_calculation_method',
  'withdrawal_limit',
  'last_profit_calculation_date',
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

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name, count(*) OVER() AS __total
         FROM c_savings_accounts t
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

savingsAccountsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
savingsAccountsRoutes.post('/list', getAllHandler);

savingsAccountsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_savings_accounts t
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

savingsAccountsRoutes.post(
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
      minimum_balance,
      opening_deposit,
      profit_rate,
      profit_calculation_method,
      withdrawal_limit,
      last_profit_calculation_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
  const numbers = ['minimum_balance', 'opening_deposit', 'profit_rate', 'withdrawal_limit'];
  for (const column of numbers) {
    if (Number(reqBody[column]) < 0) throw new ApiError(400, `${column} cannot be negative`);
  }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_savings_accounts (society_id, branch_id, member_account_id, party_id, ledger_account_id, minimum_balance, opening_deposit, profit_rate, profit_calculation_method, withdrawal_limit, last_profit_calculation_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        minimum_balance ?? null,
        opening_deposit ?? null,
        profit_rate ?? null,
        profit_calculation_method ?? null,
        withdrawal_limit ?? null,
        last_profit_calculation_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_savings_accounts t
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

savingsAccountsRoutes.post(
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
      minimum_balance,
      opening_deposit,
      profit_rate,
      profit_calculation_method,
      withdrawal_limit,
      last_profit_calculation_date,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'member_account_id', 'party_id', 'ledger_account_id', 'minimum_balance', 'opening_deposit', 'profit_rate', 'profit_calculation_method', 'withdrawal_limit', 'last_profit_calculation_date', 'status'].filter(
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
  const numbers = ['minimum_balance', 'opening_deposit', 'profit_rate', 'withdrawal_limit'];
  for (const column of numbers) {
    if (reqBody[column] !== undefined && Number(reqBody[column]) < 0) {
      throw new ApiError(400, `${column} cannot be negative`);
    }
  }

    const result = await query(
      `UPDATE c_savings_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_account_id = COALESCE($3, member_account_id),
              party_id = COALESCE($4, party_id),
              ledger_account_id = COALESCE($5, ledger_account_id),
              minimum_balance = COALESCE($6, minimum_balance),
              opening_deposit = COALESCE($7, opening_deposit),
              profit_rate = COALESCE($8, profit_rate),
              profit_calculation_method = COALESCE($9, profit_calculation_method),
              withdrawal_limit = COALESCE($10, withdrawal_limit),
              last_profit_calculation_date = COALESCE($11, last_profit_calculation_date),
              status = COALESCE($12, status),
              updated_by = COALESCE($13, updated_by),
              updated_at = now()
        WHERE id = $14
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        minimum_balance ?? null,
        opening_deposit ?? null,
        profit_rate ?? null,
        profit_calculation_method ?? null,
        withdrawal_limit ?? null,
        last_profit_calculation_date ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name FROM c_savings_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

savingsAccountsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_savings_accounts WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
