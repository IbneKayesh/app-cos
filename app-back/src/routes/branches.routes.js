import { Router } from "express";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const branchesRoutes = Router();

const REQUIRED = ["society_id", "name_en", "opening_date", "status", "user_id"];

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

branchesRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id } = reqBody;
    const params = [society_id];

    const sql = `SELECT t.*, s.name_en AS society_name
      FROM a_branches t
      LEFT JOIN a_societies s ON s.id = t.society_id
      WHERE society_id = $1
      ORDER BY t.branch_code ASC`;
    const result = await query(sql, params);
    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

branchesRoutes.post(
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
      user_id,
    } = reqBody;

    let new_code;
    if (!branch_code) {
      new_code = await nextNumber(query, {
        table: "a_branches",
        column: "branch_code",
        prefix: "BR",
        pad: 3,
        societyId: society_id,
      });
    }

    const result = await query(
      `INSERT INTO a_branches (society_id, branch_code, name_en, name_bn, manager_id, phone,
          email, address_en, address_bn, opening_date, status, created_by,
          updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11, $12,
          $13)
       RETURNING id`,
      [
        society_id,
        branch_code || new_code,
        name_en,
        name_bn,
        manager_id,
        phone,
        email,
        address_en,
        address_bn,
        opening_date,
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

branchesRoutes.post(
  "/update",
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
      id,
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
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE a_branches
          SET society_id = $1,
              branch_code = $2,
              name_en = $3,
              name_bn = $4,
              manager_id = $5,
              phone = $6,
              email = $7,
              address_en = $8,
              address_bn = $9,
              opening_date = $10,
              status = $11,
              updated_by = $12,
              updated_at = now()
        WHERE id = $13
        RETURNING id`,
      [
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

branchesRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;

    const result = await query(
      `DELETE FROM a_branches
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
