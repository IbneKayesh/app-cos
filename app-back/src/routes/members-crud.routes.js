import { Router } from 'express';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';

export const membersCrudRoutes = Router();

const REQUIRED = [
  'member_no',
  'member_group',
  'member_role',
  'login_password',
  'name_en',
  'gender',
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

function serialize(row) {
  const clean = { ...row };
  delete clean.login_password;
  return clean;
}

const getAllHandler = asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};

    const result = await query(
      `SELECT t.*, b.name_en AS branch_name FROM c_members t LEFT JOIN a_branches b ON b.id = t.branch_id
        ORDER BY t.member_no ASC`,
    );

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: 'Data retrieved successfully',
        rows: result.rows.length,
      },
    });
});

membersCrudRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
membersCrudRoutes.post('/list', getAllHandler);

membersCrudRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT t.*, b.name_en AS branch_name FROM c_members t LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    res.json({
      data: serialize(result.rows[0]),
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

membersCrudRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    let {
      society_id,
      branch_id,
      member_no,
      member_group,
      member_role,
      login_password,
      name_en,
      name_bn,
      father_name,
      mother_name,
      spouse_name,
      gender,
      date_of_birth,
      nid_number,
      birth_certificate_no,
      phone,
      email,
      occupation,
      present_address,
      permanent_address,
      photo_path,
      joining_date,
      share_count,
      status,
    } = reqBody;
    if (!society_id) society_id = env.defaultSocietyId;
    if (!member_no) {
      member_no = await nextNumber(query, {
        table: 'c_members',
        column: 'member_no',
        prefix: 'MEM',
        pad: 3,
        societyId: society_id,
      });
    }

    reqBody.member_no = member_no;
    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + ' is missing');
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_members (society_id, branch_id, member_no, member_group, member_role, login_password, name_en, name_bn, father_name, mother_name, spouse_name, gender, date_of_birth, nid_number, birth_certificate_no, phone, email, occupation, present_address, permanent_address, photo_path, joining_date, share_count, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_no ?? null,
        member_group ?? null,
        member_role ?? null,
        login_password ?? null,
        name_en ?? null,
        name_bn ?? null,
        father_name ?? null,
        mother_name ?? null,
        spouse_name ?? null,
        gender ?? null,
        date_of_birth ?? null,
        nid_number ?? null,
        birth_certificate_no ?? null,
        phone ?? null,
        email ?? null,
        occupation ?? null,
        present_address ?? null,
        permanent_address ?? null,
        photo_path ?? null,
        joining_date ?? null,
        share_count ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(`SELECT t.*, b.name_en AS branch_name FROM c_members t LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [
      inserted.rows[0].id,
    ]);
    res.status(201).json({
      data: serialize(result.rows[0]),
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

membersCrudRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, 'id is required');

    const {
      society_id,
      branch_id,
      member_no,
      member_group,
      member_role,
      login_password,
      name_en,
      name_bn,
      father_name,
      mother_name,
      spouse_name,
      gender,
      date_of_birth,
      nid_number,
      birth_certificate_no,
      phone,
      email,
      occupation,
      present_address,
      permanent_address,
      photo_path,
      joining_date,
      share_count,
      status,
    } = reqBody;

    const provided = ['society_id', 'branch_id', 'member_no', 'member_group', 'member_role', 'login_password', 'name_en', 'name_bn', 'father_name', 'mother_name', 'spouse_name', 'gender', 'date_of_birth', 'nid_number', 'birth_certificate_no', 'phone', 'email', 'occupation', 'present_address', 'permanent_address', 'photo_path', 'joining_date', 'share_count', 'status'].filter(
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
      `UPDATE c_members
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_no = COALESCE($3, member_no),
              member_group = COALESCE($4, member_group),
              member_role = COALESCE($5, member_role),
              login_password = COALESCE($6, login_password),
              name_en = COALESCE($7, name_en),
              name_bn = COALESCE($8, name_bn),
              father_name = COALESCE($9, father_name),
              mother_name = COALESCE($10, mother_name),
              spouse_name = COALESCE($11, spouse_name),
              gender = COALESCE($12, gender),
              date_of_birth = COALESCE($13, date_of_birth),
              nid_number = COALESCE($14, nid_number),
              birth_certificate_no = COALESCE($15, birth_certificate_no),
              phone = COALESCE($16, phone),
              email = COALESCE($17, email),
              occupation = COALESCE($18, occupation),
              present_address = COALESCE($19, present_address),
              permanent_address = COALESCE($20, permanent_address),
              photo_path = COALESCE($21, photo_path),
              joining_date = COALESCE($22, joining_date),
              share_count = COALESCE($23, share_count),
              status = COALESCE($24, status),
              updated_by = COALESCE($25, updated_by),
              updated_at = now()
        WHERE id = $26
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_no ?? null,
        member_group ?? null,
        member_role ?? null,
        login_password ?? null,
        name_en ?? null,
        name_bn ?? null,
        father_name ?? null,
        mother_name ?? null,
        spouse_name ?? null,
        gender ?? null,
        date_of_birth ?? null,
        nid_number ?? null,
        birth_certificate_no ?? null,
        phone ?? null,
        email ?? null,
        occupation ?? null,
        present_address ?? null,
        permanent_address ?? null,
        photo_path ?? null,
        joining_date ?? null,
        share_count ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Record not found');

    const updated = await query(`SELECT t.*, b.name_en AS branch_name FROM c_members t LEFT JOIN a_branches b ON b.id = t.branch_id WHERE t.id = $1`, [id]);
    res.json({
      data: serialize(updated.rows[0]),
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

membersCrudRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`DELETE FROM c_members WHERE id = $1`, [id]);
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Data deleted successfully', rows: result.rowCount },
    });
  }),
);
