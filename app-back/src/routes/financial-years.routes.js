import { Router } from "express";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";

export const financialYearsRoutes = Router();

const REQUIRED = [
  "year_name",
  "start_date",
  "end_date",
  "is_current",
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

financialYearsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id } = reqBody;
    const params = [society_id];

    const sql = `SELECT t.*
      FROM b_financial_years t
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

financialYearsRoutes.post(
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
      year_name,
      start_date,
      end_date,
      is_current,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `INSERT INTO b_financial_years (society_id, year_name, start_date, end_date, is_current, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        society_id,
        year_name,
        start_date,
        end_date,
        is_current,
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

financialYearsRoutes.post(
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

    validateExtra(reqBody);

    const {
      society_id,
      year_name,
      start_date,
      end_date,
      is_current,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE b_financial_years
          SET society_id = $1,
              year_name = $2,
              start_date = $3,
              end_date = $4,
              is_current = $5,
              status = $6,
              updated_by = $7,
              updated_at = now()
        WHERE id = $8
        RETURNING id`,
      [
        society_id,
        year_name,
        start_date,
        end_date,
        is_current,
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

financialYearsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM b_financial_years WHERE id = $1`, [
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
