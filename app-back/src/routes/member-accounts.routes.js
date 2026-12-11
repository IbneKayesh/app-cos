import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { CATEGORY_PREFIX, nextNumber } from '../utils/numbers.js';

export const memberAccountsRoutes = Router();

const REQUIRED = [
  'member_id',
  'product_id',
  'account_no',
  'account_name',
  'opening_date',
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
      conditions.push(`(t.account_no ILIKE $${values.length} OR t.account_name ILIKE $${values.length})`);
    }
    if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== '') {
      values.push(reqBody.branch_id);
      conditions.push(`t.branch_id = $${values.length}`);
    }
    if (reqBody.member_id !== undefined && reqBody.member_id !== null && reqBody.member_id !== '') {
      values.push(reqBody.member_id);
      conditions.push(`t.member_id = $${values.length}`);
    }
    if (reqBody.product_id !== undefined && reqBody.product_id !== null && reqBody.product_id !== '') {
      values.push(reqBody.product_id);
      conditions.push(`t.product_id = $${values.length}`);
    }
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, m.name_en AS member_name, m.member_no,
                p.name_en AS product_name, p.product_category, b.name_en AS branch_name, count(*) OVER() AS __total
         FROM c_member_accounts t
              LEFT JOIN c_members m ON m.id = t.member_id
              LEFT JOIN c_products p ON p.id = t.product_id
              LEFT JOIN a_branches b ON b.id = t.branch_id ${where}
        ORDER BY t.account_no ASC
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

memberAccountsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
memberAccountsRoutes.post('/list', getAllHandler);

memberAccountsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, m.name_en AS member_name, m.member_no,
                p.name_en AS product_name, p.product_category, b.name_en AS branch_name FROM c_member_accounts t
              LEFT JOIN c_members m ON m.id = t.member_id
              LEFT JOIN c_products p ON p.id = t.product_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

memberAccountsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    let {
      society_id,
      branch_id,
      member_id,
      product_id,
      account_no,
      account_name,
      opening_date,
      closing_date,
      ledger_account_id,
      status,
    } = reqBody;
    if (!society_id) society_id = env.defaultSocietyId;
    if (!account_no) {
      let prefix = 'ACC';
      if (product_id) {
        const product = await query('SELECT product_category FROM c_products WHERE id = $1', [product_id]);
        prefix = CATEGORY_PREFIX[product.rows[0]?.product_category] ?? 'ACC';
      }
      account_no = await nextNumber(query, {
        table: 'c_member_accounts',
        column: 'account_no',
        prefix,
        pad: 4,
        societyId: society_id,
      });
    }

    reqBody.account_no = account_no;
    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_member_accounts (society_id, branch_id, member_id, product_id, account_no, account_name, opening_date, closing_date, ledger_account_id, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_id ?? null,
        product_id ?? null,
        account_no ?? null,
        account_name ?? null,
        opening_date ?? null,
        closing_date ?? null,
        ledger_account_id ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, m.name_en AS member_name, m.member_no,
                p.name_en AS product_name, p.product_category, b.name_en AS branch_name FROM c_member_accounts t
              LEFT JOIN c_members m ON m.id = t.member_id
              LEFT JOIN c_products p ON p.id = t.product_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

memberAccountsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      member_id,
      product_id,
      account_no,
      account_name,
      opening_date,
      closing_date,
      ledger_account_id,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'member_id', 'product_id', 'account_no', 'account_name', 'opening_date', 'closing_date', 'ledger_account_id', 'status'].filter(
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
      `UPDATE c_member_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_id = COALESCE($3, member_id),
              product_id = COALESCE($4, product_id),
              account_no = COALESCE($5, account_no),
              account_name = COALESCE($6, account_name),
              opening_date = COALESCE($7, opening_date),
              closing_date = COALESCE($8, closing_date),
              ledger_account_id = COALESCE($9, ledger_account_id),
              status = COALESCE($10, status),
              updated_by = COALESCE($11, updated_by),
              updated_at = now()
        WHERE id = $12
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_id ?? null,
        product_id ?? null,
        account_no ?? null,
        account_name ?? null,
        opening_date ?? null,
        closing_date ?? null,
        ledger_account_id ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, m.name_en AS member_name, m.member_no,
                p.name_en AS product_name, p.product_category, b.name_en AS branch_name FROM c_member_accounts t
              LEFT JOIN c_members m ON m.id = t.member_id
              LEFT JOIN c_products p ON p.id = t.product_id
              LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

memberAccountsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_member_accounts WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
