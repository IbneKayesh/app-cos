import { Router } from "express";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { validateBody, validateBodyId } from "../utils/validateBody.js";

export const chartAccountsRoutes = Router();

const REQUIRED = [
  "chart_account_no",
  "chart_account_name",
  "account_type",
  "normal_balance",
  "status",
];

chartAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const { user_id } = req.body ?? {};
    const params = [];
    const sql = `SELECT t.*
      FROM a_chart_account t
      ORDER BY t.chart_account_no ASC`;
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

chartAccountsRoutes.post(
  "/get-all-chart-accounts",
  asyncHandler(async (req, res) => {
    const { user_id } = req.body ?? {};
    const params = [];
    const sql = `SELECT t.*
      FROM a_chart_account t
      WHERE t.status = 'Active'
      ORDER BY t.chart_account_no ASC`;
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

//TODO :: check account_code, can have only one in a society only
//ACTION :: checking before CREATE AND UPDATE

chartAccountsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);

    const {
      chart_account_no,
      chart_account_name,
      account_type,
      normal_balance,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `INSERT INTO a_chart_account (chart_account_no, chart_account_name, account_type, normal_balance, status, created_by,
            updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
          $7)
       RETURNING id`,
      [
        chart_account_no,
        chart_account_name,
        account_type,
        normal_balance,
        status,
        user_id,
        user_id,
      ],
    );
    res.json({
      data: { id: result.rows[0].id, chart_account_no: chart_account_no },
      meta: {
        success: true,
        message: `${chart_account_no} created successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

chartAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);
    validateBodyId(reqBody);

    const {
      id,
      chart_account_no,
      chart_account_name,
      account_type,
      normal_balance,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE a_chart_account
          SET chart_account_no = $1,
              chart_account_name = $2,
              account_type = $3,
              normal_balance = $4,
              status = $5,
              updated_by = $6,
              updated_at = now()
        WHERE id = $7
        RETURNING id`,
      [
        chart_account_no,
        chart_account_name,
        account_type,
        normal_balance,
        status,
        user_id,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    res.json({
      data: { id: result.rows[0].id, chart_account_no: chart_account_no },
      meta: {
        success: true,
        message: `${chart_account_no} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

chartAccountsRoutes.post(
  "/delete-test",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    validateBodyId(req.body);
    const result = await query(`DELETE FROM a_chart_account WHERE id = $1`, [
      id,
    ]);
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
