import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const membersRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_group",
  "member_role",
  "login_password",
  "name_en",
  "gender",
  "joining_date",
  "status",
];

const REQUIRED_UPDATE = [
  "member_group",
  "member_role",
  "name_en",
  "gender",
  "joining_date",
  "status",
];

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

function validateBodyUpdate(body) {
  const missing = REQUIRED_UPDATE.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

membersRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name
    FROM c_members t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    WHERE s.id = $1
    AND b.id = $2
    ORDER BY t.member_no ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/get-members-group",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, group_id } = reqBody;
    const params = [society_id, branch_id, group_id];

    const sql = `SELECT t.*
    FROM c_members t
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.member_group = $3
    AND t.status = 'Active'
    ORDER BY t.member_no ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);


membersRoutes.post(
  "/get-all-member-members",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*
    FROM c_members t
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.member_group = 'Members'
    AND t.status = 'Active'
    ORDER BY t.member_no ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/get-all-member-employee",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*
    FROM c_members t
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.member_group = 'Employees'
    AND t.status = 'Active'
    ORDER BY t.member_no ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(reqBody);
    if (isValid !== undefined) {
      return res.json({
        data: {},
        meta: {
          success: false,
          message: isValid + " is missing",
          rows: 0,
        },
      });
    }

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
      user_id,
    } = reqBody;

    let new_code;
    if (!member_no) {
      new_code = await nextNumber(query, {
        table: "c_members",
        column: "member_no",
        prefix: member_group.substring(0, 3).toUpperCase(),
        pad: 5,
        societyId: society_id,
      });
    }

    //console.log("Result",new_code);

    const result = await query(
      `INSERT INTO c_members (society_id, branch_id, member_no, member_group, member_role, login_password,
          name_en, name_bn, father_name, mother_name, spouse_name, gender,
          date_of_birth, nid_number, birth_certificate_no, phone, email, occupation,
          present_address, permanent_address, photo_path, joining_date, share_count, status,
          created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17, $18,
        $19, $20, $21, $22, $23, $24,
        $25, $26)
       RETURNING id`,
      [
        society_id,
        branch_id,
        member_no || new_code,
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
        share_count || 0,
        status,
        user_id,
        user_id,
      ],
    );
    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: "Data insert successfully",
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBodyUpdate(reqBody);

    if (isValid !== undefined) {
      return res.json({
        data: {},
        meta: {
          success: false,
          message: isValid + " is missing",
          rows: 0,
        },
      });
    }

    const {
      id,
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
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE c_members
          SET member_role = $1,
              name_en = $2,
              name_bn = $3,
              father_name = $4,
              mother_name = $5,
              spouse_name = $6,
              gender = $7,
              date_of_birth = $8,
              nid_number = $9,
              birth_certificate_no = $10,
              phone = $11,
              email = $12,
              occupation = $13,
              present_address = $14,
              permanent_address = $15,
              photo_path = $16,
              joining_date = $17,
              share_count = $18,
              status = $19,
              updated_by = $20,
              updated_at = now()
        WHERE id = $21
        RETURNING id`,
      [
        member_role,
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
        user_id,
        id,
      ],
    );

    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: "Data updated successfully",
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;

    const result = await query(
      `DELETE FROM c_members
      WHERE id = $1`,
      [id],
    );
    res.json({
      data: { id: id },
      meta: {
        success: true,
        message: "Data deleted successfully",
        rows: result.rows.length,
      },
    });
  }),
);
