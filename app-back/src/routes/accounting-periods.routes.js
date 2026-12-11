import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const accountingPeriodsRoutes = Router();

const REQUIRED = [
  'financial_year_id',
  'period_name',
  'start_date',
  'end_date',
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
      conditions.push(`t.period_name ILIKE $${values.length}`);
    }
    if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.financial_year_id !== undefined && reqBody.financial_year_id !== null && reqBody.financial_year_id !== '') {
      values.push(reqBody.financial_year_id);
      conditions.push(`t.financial_year_id = $${values.length}`);
    }
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, f.year_name AS financial_year_name, count(*) OVER() AS __total
         FROM b_accounting_periods t
              LEFT JOIN b_financial_years f ON f.id = t.financial_year_id ${where}
        ORDER BY t.start_date DESC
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

accountingPeriodsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
accountingPeriodsRoutes.post('/list', getAllHandler);

accountingPeriodsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, f.year_name AS financial_year_name FROM b_accounting_periods t
              LEFT JOIN b_financial_years f ON f.id = t.financial_year_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

accountingPeriodsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO b_accounting_periods (society_id, financial_year_id, period_name, start_date, end_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        society_id ?? null,
        financial_year_id ?? null,
        period_name ?? null,
        start_date ?? null,
        end_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, f.year_name AS financial_year_name FROM b_accounting_periods t
              LEFT JOIN b_financial_years f ON f.id = t.financial_year_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

accountingPeriodsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
    } = reqBody;

    const provided = ['society_id', 'financial_year_id', 'period_name', 'start_date', 'end_date', 'status'].filter(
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
      `UPDATE b_accounting_periods
          SET society_id = COALESCE($1, society_id),
              financial_year_id = COALESCE($2, financial_year_id),
              period_name = COALESCE($3, period_name),
              start_date = COALESCE($4, start_date),
              end_date = COALESCE($5, end_date),
              status = COALESCE($6, status),
              updated_by = COALESCE($7, updated_by),
              updated_at = now()
        WHERE id = $8
        RETURNING id`,
      [
        society_id ?? null,
        financial_year_id ?? null,
        period_name ?? null,
        start_date ?? null,
        end_date ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, f.year_name AS financial_year_name FROM b_accounting_periods t
              LEFT JOIN b_financial_years f ON f.id = t.financial_year_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

accountingPeriodsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM b_accounting_periods WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
