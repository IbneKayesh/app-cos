import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";

export const accountingPeriodsRoutes = Router();

const REQUIRED = [
  "financial_year_id",
  "period_name",
  "start_date",
  "end_date",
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

function validateDates(body) {
  if (
    body.start_date &&
    body.end_date &&
    new Date(body.end_date) < new Date(body.start_date)
  ) {
    throw new ApiError(400, "end_date must be on or after start_date");
  }
}

function validateExtra(body) {
  validateDates(body);
}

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
    validateExtra(reqBody);

    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
      user_id,
    } = reqBody;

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
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: "Data insert successfully",
        rows: result.rows.length,
      },
    });
  }),
);

accountingPeriodsRoutes.post(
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

    const {
      society_id,
      financial_year_id,
      period_name,
      start_date,
      end_date,
      status,
      user_id,
    } = reqBody;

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
        message: "Data updated successfully",
        rows: result.rows.length,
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
