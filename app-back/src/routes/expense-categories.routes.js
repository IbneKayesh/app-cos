import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const expenseCategoriesRoutes = Router();

const REQUIRED = [
  'account_id',
  'code',
  'name_en',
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

    if (reqBody.q) {
      values.push(`%${reqBody.q}%`);
      conditions.push(`(t.code ILIKE $${values.length} OR t.name_en ILIKE $${values.length})`);
    }
    if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, a.account_code, a.name_en AS account_name, p.party_name, count(*) OVER() AS __total
         FROM a_expense_categories t
              LEFT JOIN a_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN b_parties p ON p.id = t.party_id ${where}
        ORDER BY t.code ASC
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

expenseCategoriesRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
expenseCategoriesRoutes.post('/list', getAllHandler);

expenseCategoriesRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, a.account_code, a.name_en AS account_name, p.party_name FROM a_expense_categories t
              LEFT JOIN a_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

expenseCategoriesRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    let {
      society_id,
      account_id,
      party_id,
      code,
      name_en,
      description,
      status,
    } = reqBody;
    if (!society_id) society_id = env.defaultSocietyId;
    if (!code) {
      code = await nextNumber(query, {
        table: 'a_expense_categories',
        column: 'code',
        prefix: 'EXP',
        pad: 3,
        societyId: society_id,
      });
    }

    reqBody.code = code;
    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    if (party_id) {
      const party = await query('SELECT account_id FROM b_parties WHERE id = $1', [party_id]);
      if (!party.rows[0]) throw new ApiError(404, 'Sub-ledger party not found');
      if (party.rows[0].account_id && party.rows[0].account_id !== account_id) {
        throw new ApiError(400, 'The party belongs to a different ledger account');
      }
    } else {
      // Create the sub-ledger party for this expense category.
      let branchId = reqBody.branch_id;
      if (!branchId) {
        const branch = await query(
          'SELECT id FROM a_branches WHERE society_id = $1 ORDER BY branch_code LIMIT 1',
          [society_id],
        );
        branchId = branch.rows[0]?.id;
      }
      if (!branchId) throw new ApiError(400, 'branch_id is required to create the expense party');

      const party = await query(
        `INSERT INTO b_parties
           (society_id, branch_id, chart_of_accounts_id, account_id, source_type,
            party_name, party_date, party_address, status, created_by, updated_by)
         VALUES ($1,$2,$3,$4,'Expenses',$5,CURRENT_DATE,$6,'Active',$7,$7)
         RETURNING id`,
        [
          society_id,
          branchId,
          account_id,
          account_id,
          String(name_en).slice(0, 50),
          String(name_en).slice(0, 30),
          createdBy,
        ],
      );
      party_id = party.rows[0].id;
    }

    const inserted = await query(
      `INSERT INTO a_expense_categories (society_id, account_id, party_id, code, name_en, description, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        society_id ?? null,
        account_id ?? null,
        party_id ?? null,
        code ?? null,
        name_en ?? null,
        description ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, a.account_code, a.name_en AS account_name, p.party_name FROM a_expense_categories t
              LEFT JOIN a_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

expenseCategoriesRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      account_id,
      party_id,
      code,
      name_en,
      description,
      status,
    } = reqBody;

    const provided = ['society_id', 'account_id', 'party_id', 'code', 'name_en', 'description', 'status'].filter(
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

    if (party_id || account_id) {
      const current = await query(
        'SELECT account_id, party_id FROM a_expense_categories WHERE id = $1',
        [id],
      );
      if (!current.rows[0]) throw new ApiError(404, 'Record not found');
      const accountId = account_id ?? current.rows[0].account_id;
      const partyId = party_id ?? current.rows[0].party_id;
      const party = await query('SELECT account_id FROM b_parties WHERE id = $1', [partyId]);
      if (!party.rows[0]) throw new ApiError(404, 'Sub-ledger party not found');
      if (party.rows[0].account_id && party.rows[0].account_id !== accountId) {
        throw new ApiError(400, 'The party belongs to a different ledger account');
      }
    }

    const result = await query(
      `UPDATE a_expense_categories
          SET society_id = COALESCE($1, society_id),
              account_id = COALESCE($2, account_id),
              party_id = COALESCE($3, party_id),
              code = COALESCE($4, code),
              name_en = COALESCE($5, name_en),
              description = COALESCE($6, description),
              status = COALESCE($7, status),
              updated_by = COALESCE($8, updated_by),
              updated_at = now()
        WHERE id = $9
        RETURNING id`,
      [
        society_id ?? null,
        account_id ?? null,
        party_id ?? null,
        code ?? null,
        name_en ?? null,
        description ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, a.account_code, a.name_en AS account_name, p.party_name FROM a_expense_categories t
              LEFT JOIN a_chart_of_accounts a ON a.id = t.account_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

expenseCategoriesRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM a_expense_categories WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
