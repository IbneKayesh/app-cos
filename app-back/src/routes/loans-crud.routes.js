import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const loansCrudRouter = Router();

const TABLE = 'c_loans';
const FROM = `c_loans t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_parties p ON p.id = t.party_id`;
const SELECT = `t.*, ma.account_no, m.name_en AS member_name,
                b.name_en AS branch_name, p.party_name`;
const ORDER_BY = 't.application_date DESC';
const WRITABLE = [
  'society_id', 'branch_id', 'member_account_id', 'party_id',
  'ledger_account_id', 'income_account_id', 'penalty_account_id',
  'loan_no', 'purpose', 'principal_amount', 'profit_rate',
  'calculation_method', 'application_date', 'approval_date',
  'disbursement_date', 'duration', 'duration_unit', 'total_installments',
  'outstanding_principal', 'status',
];
const REQUIRED = [
  'member_account_id', 'party_id', 'ledger_account_id', 'income_account_id',
  'penalty_account_id', 'loan_no', 'principal_amount', 'profit_rate',
  'calculation_method', 'application_date', 'duration', 'duration_unit',
  'total_installments', 'status',
];
const SEARCHABLE = ['loan_no', 'purpose'];
const FILTERS = ['society_id', 'branch_id', 'status'];

function serialize(row) {
  const { __total, ...clean } = row; // eslint-disable-line no-unused-vars
  return clean;
}

function pick(body) {
  const values = {};
  for (const column of WRITABLE) {
    if (body[column] !== undefined) values[column] = body[column];
  }
  return values;
}

function validateNumbers(body) {
  if (body.principal_amount !== undefined && Number(body.principal_amount) <= 0) {
    throw new ApiError(400, 'principal_amount must be greater than zero');
  }
  if (body.profit_rate !== undefined && (Number(body.profit_rate) < 0 || Number(body.profit_rate) > 100)) {
    throw new ApiError(400, 'profit_rate must be between 0 and 100');
  }
  if (body.duration !== undefined && Number(body.duration) <= 0) {
    throw new ApiError(400, 'duration must be greater than zero');
  }
  if (body.total_installments !== undefined && Number(body.total_installments) <= 0) {
    throw new ApiError(400, 'total_installments must be greater than zero');
  }
  if (body.outstanding_principal !== undefined && Number(body.outstanding_principal) < 0) {
    throw new ApiError(400, 'outstanding_principal cannot be negative');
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

loansCrudRouter.post(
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
      conditions.push(`(${SEARCHABLE.map((column) => `t.${column} ILIKE ${term}`).join(' OR ')})`);
    }
    for (const column of FILTERS) {
      const value = params[column];
      if (value !== undefined && value !== null && value !== '') {
        values.push(value);
        conditions.push(`t.${column} = $${values.length}`);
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

loansCrudRouter.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT ${SELECT} FROM ${FROM} WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({ data: serialize(result.rows[0]) });
  }),
);

loansCrudRouter.post(
  '/create',
  asyncHandler(async (req, res) => {
    const body = pick(req.body ?? {});
    if (!body.society_id) body.society_id = env.defaultSocietyId;
    if (!body.loan_no) {
      const year = String(body.application_date || new Date().toISOString()).slice(0, 4);
      body.loan_no = await nextNumber(query, {
        table: 'c_loans',
        column: 'loan_no',
        prefix: `LN-${year}`,
        pad: 4,
        societyId: body.society_id,
      });
    }
    validateCreate(body);
    body.created_by = body.created_by || env.systemUserId;
    body.updated_by = body.updated_by || env.systemUserId;

    const keys = Object.keys(body);
    const inserted = await query(
      `INSERT INTO ${TABLE} (${keys.join(', ')})
       VALUES (${keys.map((_, index) => `$${index + 1}`).join(', ')})
       RETURNING id`,
      keys.map((key) => body[key]),
    );
    const result = await query(`SELECT ${SELECT} FROM ${FROM} WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({ data: serialize(result.rows[0]) });
  }),
);

loansCrudRouter.post(
  '/update',
  asyncHandler(async (req, res) => {
    const { id, ...rest } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const body = pick(rest);
    const keys = Object.keys(body);
    if (!keys.length) throw new ApiError(400, 'No updatable fields provided');
    validateUpdate(body);

    body.updated_by = env.systemUserId;
    const allKeys = [...keys, 'updated_by'];
    const result = await query(
      `UPDATE ${TABLE}
          SET ${allKeys.map((key, index) => `${key} = $${index + 1}`).join(', ')},
              updated_at = now()
        WHERE id = $${allKeys.length + 1}
        RETURNING id`,
      [...allKeys.map((key) => body[key]), id],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT ${SELECT} FROM ${FROM} WHERE t.id = $1`, [id]);
    res.json({ data: serialize(updated.rows[0]) });
  }),
);

loansCrudRouter.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({ data: { id } });
  }),
);
