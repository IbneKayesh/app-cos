import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { assertDateWithinRange, validateDateRange } from "../utils/dates.js";
import { validateBody } from "../utils/validateBody.js";

export const accountingPeriodsRoutes = Router();

const REQUIRED = [
  "financial_year_id",
  "period_name",
  "start_date",
  "end_date",
  "status",
];

accountingPeriodsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id } = reqBody;
    const params = [society_id];

    const sql = `SELECT t.*, f.year_name AS financial_year_name
      FROM b_accounting_periods t
      LEFT JOIN b_financial_years f ON f.id = t.financial_year_id
      WHERE t.society_id = $1
      ORDER BY t.start_date DESC`;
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

accountingPeriodsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);
    await validateDateRange(reqBody.start_date, reqBody.end_date);

    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
      user_id,
    } = reqBody;

    //validate date range between b_financial_years.start_date and b_financial_years.end_date
    const result = await query(
      `INSERT INTO b_accounting_periods (society_id, financial_year_id, period_name, start_date, end_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        society_id,
        financial_year_id,
        period_name,
        start_date,
        end_date,
        status,
        user_id,
        user_id,
      ],
    );
    res.json({
      data: { id: result.rows[0].id, period_name: period_name },
      meta: {
        success: true,
        message: `${period_name} created successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

accountingPeriodsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);
    await validateDateRange(reqBody.start_date, reqBody.end_date);
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
      user_id,
    } = reqBody;

    //validate date range between b_financial_years.start_date and b_financial_years.end_date
    const result = await query(
      `UPDATE b_accounting_periods
          SET society_id = $1,
              financial_year_id = $2,
              period_name = $3,
              start_date = $4,
              end_date = $5,
              status = $6,
              updated_by = $7,
              updated_at = now()
        WHERE id = $8
        RETURNING id`,
      [
        society_id,
        financial_year_id,
        period_name,
        start_date,
        end_date,
        status,
        user_id,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: `${period_name} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

accountingPeriodsRoutes.post(
  "/close",
  asyncHandler(async (req, res) => {
    const { id, user_id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `UPDATE b_accounting_periods
          SET status = 'Closed', updated_by = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, period_name, status`,
      [user_id || env.systemUserId, id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: result.rows[0],
      meta: {
        success: true,
        message: `${result.rows[0].period_name} closed successfully`,
        rows: 1,
      },
    });
  }),
);

accountingPeriodsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `DELETE FROM b_accounting_periods WHERE id = $1`,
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
