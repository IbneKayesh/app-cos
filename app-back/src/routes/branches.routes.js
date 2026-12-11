import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const branchesRoutes = Router();

const REQUIRED = [
  'branch_code',
  'name_en',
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

    const result = await query(
      `SELECT t.*, s.name_en AS society_name FROM a_branches t LEFT JOIN a_societies s ON s.id = t.society_id
        ORDER BY t.branch_code ASC`,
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

branchesRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
branchesRoutes.post('/list', getAllHandler);

branchesRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, s.name_en AS society_name FROM a_branches t LEFT JOIN a_societies s ON s.id = t.society_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

branchesRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_code,
      name_en,
      name_bn,
      manager_id,
      phone,
      email,
      address_en,
      address_bn,
      opening_date,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO a_branches (society_id, branch_code, name_en, name_bn, manager_id, phone, email, address_en, address_bn, opening_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id`,
      [
        society_id ?? null,
        branch_code ?? null,
        name_en ?? null,
        name_bn ?? null,
        manager_id ?? null,
        phone ?? null,
        email ?? null,
        address_en ?? null,
        address_bn ?? null,
        opening_date ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, s.name_en AS society_name FROM a_branches t LEFT JOIN a_societies s ON s.id = t.society_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

branchesRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_code,
      name_en,
      name_bn,
      manager_id,
      phone,
      email,
      address_en,
      address_bn,
      opening_date,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_code', 'name_en', 'name_bn', 'manager_id', 'phone', 'email', 'address_en', 'address_bn', 'opening_date', 'status'].filter(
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
      `UPDATE a_branches
          SET society_id = COALESCE($1, society_id),
              branch_code = COALESCE($2, branch_code),
              name_en = COALESCE($3, name_en),
              name_bn = COALESCE($4, name_bn),
              manager_id = COALESCE($5, manager_id),
              phone = COALESCE($6, phone),
              email = COALESCE($7, email),
              address_en = COALESCE($8, address_en),
              address_bn = COALESCE($9, address_bn),
              opening_date = COALESCE($10, opening_date),
              status = COALESCE($11, status),
              updated_by = COALESCE($12, updated_by),
              updated_at = now()
        WHERE id = $13
        RETURNING id`,
      [
        society_id ?? null,
        branch_code ?? null,
        name_en ?? null,
        name_bn ?? null,
        manager_id ?? null,
        phone ?? null,
        email ?? null,
        address_en ?? null,
        address_bn ?? null,
        opening_date ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, s.name_en AS society_name FROM a_branches t LEFT JOIN a_societies s ON s.id = t.society_id WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

branchesRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM a_branches WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
