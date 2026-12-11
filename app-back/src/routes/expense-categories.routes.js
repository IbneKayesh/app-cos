import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const expenseCategoriesRouter = Router();

const TABLE = 'b_expense_categories';
const FROM = `b_expense_categories t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN b_parties p ON p.id = t.party_id`;
const SELECT = 't.*, a.account_code, a.name_en AS account_name, p.party_name';
const ORDER_BY = 't.code ASC';
const WRITABLE = [
  'society_id', 'account_id', 'party_id', 'code', 'name_en', 'description', 'status',
];
const REQUIRED = ['account_id', 'party_id', 'code', 'name_en', 'status'];
const SEARCHABLE = ['code', 'name_en'];
const FILTERS = ['society_id', 'status'];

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

function validateCreate(body) {
  const missing = REQUIRED.filter(
    (column) => body[column] === undefined || body[column] === null || body[column] === '',
  );
  if (missing.length) throw new ApiError(400, `Missing required fields: ${missing.join(', ')}`);
}

function validateUpdate(body) {
  const empty = REQUIRED.filter(
    (column) => body[column] !== undefined && (body[column] === null || body[column] === ''),
  );
  if (empty.length) throw new ApiError(400, `Missing required fields: ${empty.join(', ')}`);
}

expenseCategoriesRouter.post(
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

expenseCategoriesRouter.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT ${SELECT} FROM ${FROM} WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({ data: serialize(result.rows[0]) });
  }),
);

expenseCategoriesRouter.post(
  '/create',
  asyncHandler(async (req, res) => {
    const body = pick(req.body ?? {});
    if (!body.society_id) body.society_id = env.defaultSocietyId;
    if (!body.code) {
      body.code = await nextNumber(query, {
        table: 'b_expense_categories',
        column: 'code',
        prefix: 'EXP',
        pad: 3,
        societyId: body.society_id,
      });
    }
    validateCreate(body);

    const party = await query('SELECT account_id FROM b_parties WHERE id = $1', [body.party_id]);
    if (!party.rows[0]) throw new ApiError(404, 'Sub-ledger party not found');
    if (party.rows[0].account_id && party.rows[0].account_id !== body.account_id) {
      throw new ApiError(400, 'The party belongs to a different ledger account');
    }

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

expenseCategoriesRouter.post(
  '/update',
  asyncHandler(async (req, res) => {
    const { id, ...rest } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const body = pick(rest);
    const keys = Object.keys(body);
    if (!keys.length) throw new ApiError(400, 'No updatable fields provided');
    validateUpdate(body);

    if (body.party_id || body.account_id) {
      const current = await query(
        'SELECT account_id, party_id FROM b_expense_categories WHERE id = $1',
        [id],
      );
      if (!current.rows[0]) throw new ApiError(404, 'Record not found');
      const accountId = body.account_id ?? current.rows[0].account_id;
      const partyId = body.party_id ?? current.rows[0].party_id;
      const party = await query('SELECT account_id FROM b_parties WHERE id = $1', [partyId]);
      if (!party.rows[0]) throw new ApiError(404, 'Sub-ledger party not found');
      if (party.rows[0].account_id && party.rows[0].account_id !== accountId) {
        throw new ApiError(400, 'The party belongs to a different ledger account');
      }
    }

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

expenseCategoriesRouter.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({ data: { id } });
  }),
);
