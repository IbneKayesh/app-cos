import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { CATEGORY_PREFIX, nextNumber } from '../utils/numbers.js';

export const productsRoutes = Router();

const REQUIRED = [
  'code',
  'name_en',
  'product_category',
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

    const result = await query(
      `SELECT t.* FROM c_products t
        ORDER BY t.code ASC`,
    );

    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: 'Data retrieved successfully',
        rows: result.rows.length,
      },
    });
});

productsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
productsRoutes.post('/list', getAllHandler);

productsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.* FROM c_products t WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

productsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    let {
      society_id,
      code,
      name_en,
      name_bn,
      product_category,
      description,
      status,
    } = reqBody;
    if (!society_id) society_id = env.defaultSocietyId;
    if (!code) {
      const prefix = CATEGORY_PREFIX[product_category] ?? 'PRD';
      code = await nextNumber(query, {
        table: 'c_products',
        column: 'code',
        prefix,
        pad: 3,
        societyId: society_id,
      });
    }

    reqBody.code = code;
    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }
  const categories = ['SAVINGS', 'DPS', 'FDR', 'LOAN'];
  if (!categories.includes(reqBody.product_category)) {
    throw new ApiError(400, `product_category must be one of ${categories.join(', ')}`);
  }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_products (society_id, code, name_en, name_bn, product_category, description, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        society_id ?? null,
        code ?? null,
        name_en ?? null,
        name_bn ?? null,
        product_category ?? null,
        description ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.* FROM c_products t WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

productsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      code,
      name_en,
      name_bn,
      product_category,
      description,
      status,
    } = reqBody;

    const provided = ['society_id', 'code', 'name_en', 'name_bn', 'product_category', 'description', 'status'].filter(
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
  const categories = ['SAVINGS', 'DPS', 'FDR', 'LOAN'];
  if (reqBody.product_category !== undefined && !categories.includes(reqBody.product_category)) {
    throw new ApiError(400, `product_category must be one of ${categories.join(', ')}`);
  }

    const result = await query(
      `UPDATE c_products
          SET society_id = COALESCE($1, society_id),
              code = COALESCE($2, code),
              name_en = COALESCE($3, name_en),
              name_bn = COALESCE($4, name_bn),
              product_category = COALESCE($5, product_category),
              description = COALESCE($6, description),
              status = COALESCE($7, status),
              updated_by = COALESCE($8, updated_by),
              updated_at = now()
        WHERE id = $9
        RETURNING id`,
      [
        society_id ?? null,
        code ?? null,
        name_en ?? null,
        name_bn ?? null,
        product_category ?? null,
        description ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.* FROM c_products t WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

productsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_products WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
