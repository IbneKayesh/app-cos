import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";

export const branchLedgersRoutes = Router();

const REQUIRED = ["branch_id", "chart_of_accounts_id", "status"];

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}
//add validation on create/update same branch === chart-of-accounts can't be twice
branchLedgersRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const params = [];
    const sql = `SELECT t.*, a.name_en AS account_name, a.account_code, b.name_en AS branch_name
              FROM b_branches_coa t
              LEFT JOIN b_chart_of_accounts a ON a.id = t.chart_of_accounts_id
              LEFT JOIN a_branches b ON b.id = t.branch_id`;
    const result = await query(sql, params);
    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: "Data retrieved successfully",
        rows: result.rows.length,
      },
    });
  }),
);

branchLedgersRoutes.post(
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

    const { branch_id, chart_of_accounts_id, status, user_id } = reqBody;

    const result = await query(
      `INSERT INTO b_branches_coa (branch_id, chart_of_accounts_id, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [branch_id, chart_of_accounts_id, status, user_id, user_id],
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

branchLedgersRoutes.post(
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

    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const { branch_id, chart_of_accounts_id, status, user_id } = reqBody;

    const result = await query(
      `UPDATE b_branches_coa
          SET branch_id = $1,
              chart_of_accounts_id = $2,
              status = $3,
              updated_by = $4,
              updated_at = now()
        WHERE id = $5
        RETURNING id`,
      [branch_id, chart_of_accounts_id, status, user_id, id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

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

branchLedgersRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM b_branches_coa WHERE id = $1`, [
      id,
    ]);
    if (!result.rowCount) throw new ApiError(404, "Record not found");
    res.json({
      data: { id: id },
      meta: {
        success: true,
        message: "Data deleted successfully",
        rows: result.rowCount,
      },
    });
  }),
);
