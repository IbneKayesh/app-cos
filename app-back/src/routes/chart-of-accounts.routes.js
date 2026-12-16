import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { validateBody } from "../utils/validateBody.js";

export const chartOfAccountsRoutes = Router();

const REQUIRED = [
  "account_code",
  "name_en",
  "account_type",
  "normal_balance",
  "is_group",
  "is_system_account",
  "status",
];

chartOfAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const { society_id } = req.body ?? {};
    const params = [society_id];
    const sql = `SELECT t.*, p.name_en AS parent_name 
      FROM a_chart_of_accounts t
      LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id
      WHERE t.society_id = $1
      ORDER BY t.account_code ASC`;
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

//apply branch chart map here
chartOfAccountsRoutes.post(
  "/get-all-chart-of-accounts",
  asyncHandler(async (req, res) => {
    const { society_id } = req.body ?? {};
    const params = [society_id];
    const sql = `SELECT t.*, p.name_en AS parent_name 
      FROM a_chart_of_accounts t
      LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id
      WHERE t.society_id = $1
      AND t.status = 'Active'
      ORDER BY t.account_code ASC`;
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

chartOfAccountsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);

    const {
      society_id,
      parent_id,
      account_code,
      name_en,
      name_bn,
      account_type,
      normal_balance,
      is_group,
      is_system_account,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `INSERT INTO a_chart_of_accounts (society_id, parent_id, account_code, name_en, name_bn, account_type, normal_balance, is_group, is_system_account, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        society_id,
        parent_id,
        account_code,
        name_en,
        name_bn,
        account_type,
        normal_balance,
        is_group,
        is_system_account,
        status,
        user_id,
        user_id,
      ],
    );
    res.json({
      data: { id: result.rows[0].id, account_code: account_code },
      meta: {
        success: true,
        message: `${account_code} created successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

chartOfAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const {
      society_id,
      parent_id,
      account_code,
      name_en,
      name_bn,
      account_type,
      normal_balance,
      is_group,
      is_system_account,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE a_chart_of_accounts
          SET society_id = $1,
              parent_id = $2,
              account_code = $3,
              name_en = $4,
              name_bn = $5,
              account_type = $6,
              normal_balance = $7,
              is_group = $8,
              is_system_account = $9,
              status = $10,
              updated_by = $11,
              updated_at = now()
        WHERE id = $12
        RETURNING id`,
      [
        society_id,
        parent_id,
        account_code,
        name_en,
        name_bn,
        account_type,
        normal_balance,
        is_group,
        is_system_account,
        status,
        user_id,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    res.json({
      data: { id: result.rows[0].id, account_code: account_code },
      meta: {
        success: true,
        message: `${account_code} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

chartOfAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `DELETE FROM a_chart_of_accounts WHERE id = $1`,
      [id],
    );
    if (!result.rowCount) throw new ApiError(404, "Record not found");
    res.json({
      data: { id },
      meta: {
        success: true,
        message: "Data deleted successfully",
        rows: result.rowCount,
      },
    });
  }),
);
