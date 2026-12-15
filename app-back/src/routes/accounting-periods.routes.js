import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import {
  assertDateWithinRange,
  validateDateRange,
} from "../utils/dates.js";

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

async function validateExtra(body) {
  validateDateRange(body.start_date, body.end_date, { optional: false });

  const yearResult = await query(
    `SELECT society_id, start_date, end_date
       FROM a_financial_years
      WHERE id = $1`,
    [body.financial_year_id],
  );
  const year = yearResult.rows[0];
  if (!year || (body.society_id && year.society_id !== body.society_id)) {
    throw new ApiError(404, "Financial year not found");
  }

  assertDateWithinRange(body.start_date, year.start_date, year.end_date, {
    dateLabel: "start_date",
    rangeLabel: "financial year",
  });
  assertDateWithinRange(body.end_date, year.start_date, year.end_date, {
    dateLabel: "end_date",
    rangeLabel: "financial year",
  });
}

accountingPeriodsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id } = reqBody;
    const params = [society_id];

    const sql = `SELECT t.*, f.year_name AS financial_year_name
      FROM a_accounting_periods t
      LEFT JOIN a_financial_years f ON f.id = t.financial_year_id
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
    await validateExtra(reqBody);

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
      `INSERT INTO a_accounting_periods (society_id, financial_year_id, period_name, start_date, end_date, status, created_by, updated_by)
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

    await validateExtra(reqBody);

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
      `UPDATE a_accounting_periods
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
      `DELETE FROM a_accounting_periods WHERE id = $1`,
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
