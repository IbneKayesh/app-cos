import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";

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

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const result = await query(
    `SELECT t.*, p.name_en AS parent_name FROM a_chart_of_accounts t LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id
        ORDER BY t.account_code ASC`,
  );

  res.json({
    data: result.rows,
    meta: {
      success: true,
      message: "Data retrieved successfully",
      rows: result.rows.length,
    },
  });
});

chartOfAccountsRoutes.post("/get-all", getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
chartOfAccountsRoutes.post("/list", getAllHandler);

chartOfAccountsRoutes.post(
  "/get",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `SELECT t.*, p.name_en AS parent_name FROM a_chart_of_accounts t LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id WHERE t.id = $1`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: result.rows[0],
      meta: { success: true, message: "Data retrieved successfully", rows: 1 },
    });
  }),
);

chartOfAccountsRoutes.post(
  "/get-all-chart-of-accounts",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};    
    const params = [];
    const sql = `SELECT t.*, p.name_en AS parent_name 
      FROM a_chart_of_accounts t
      LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id
      `;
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
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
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
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + " is missing");
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO a_chart_of_accounts (society_id, parent_id, account_code, name_en, name_bn, account_type, normal_balance, is_group, is_system_account, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        society_id ?? null,
        parent_id ?? null,
        account_code ?? null,
        name_en ?? null,
        name_bn ?? null,
        account_type ?? null,
        normal_balance ?? null,
        is_group ?? null,
        is_system_account ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(
      `SELECT t.*, p.name_en AS parent_name FROM a_chart_of_accounts t LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id WHERE t.id = $1`,
      [inserted.rows[0].id],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: "Data inserted successfully", rows: 1 },
    });
  }),
);

chartOfAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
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
    } = reqBody;

    const provided = [
      "society_id",
      "parent_id",
      "account_code",
      "name_en",
      "name_bn",
      "account_type",
      "normal_balance",
      "is_group",
      "is_system_account",
      "status",
    ].filter((column) => reqBody[column] !== undefined);
    if (!provided.length)
      throw new ApiError(400, "No updatable fields provided");

    const emptyProvided = REQUIRED.filter(
      (column) =>
        reqBody[column] !== undefined &&
        (reqBody[column] === null || reqBody[column] === ""),
    );
    if (emptyProvided.length) {
      throw new ApiError(400, emptyProvided.join(", ") + " is missing");
    }

    const result = await query(
      `UPDATE a_chart_of_accounts
          SET society_id = COALESCE($1, society_id),
              parent_id = COALESCE($2, parent_id),
              account_code = COALESCE($3, account_code),
              name_en = COALESCE($4, name_en),
              name_bn = COALESCE($5, name_bn),
              account_type = COALESCE($6, account_type),
              normal_balance = COALESCE($7, normal_balance),
              is_group = COALESCE($8, is_group),
              is_system_account = COALESCE($9, is_system_account),
              status = COALESCE($10, status),
              updated_by = COALESCE($11, updated_by),
              updated_at = now()
        WHERE id = $12
        RETURNING id`,
      [
        society_id ?? null,
        parent_id ?? null,
        account_code ?? null,
        name_en ?? null,
        name_bn ?? null,
        account_type ?? null,
        normal_balance ?? null,
        is_group ?? null,
        is_system_account ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    const updated = await query(
      `SELECT t.*, p.name_en AS parent_name FROM a_chart_of_accounts t LEFT JOIN a_chart_of_accounts p ON p.id = t.parent_id WHERE t.id = $1`,
      [id],
    );
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: "Data updated successfully", rows: 1 },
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
