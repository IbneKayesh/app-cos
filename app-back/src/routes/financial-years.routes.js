import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { validateDateRange } from "../utils/dates.js";
import { validateBody } from "../utils/validateBody.js";

export const financialYearsRoutes = Router();

const REQUIRED = [
  "year_name",
  "start_date",
  "end_date",
  "is_current",
  "status",
];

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
    const isValid = validateBody(REQUIRED, reqBody);
    await validateDateRange(reqBody.start_date, reqBody.end_date);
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
      data: { id: result.rows[0].id, year_name: year_name },
      meta: {
        success: true,
        message: `${year_name} created successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

financialYearsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);
    await validateDateRange(reqBody.start_date, reqBody.end_date);
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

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
        message: `${year_name} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

financialYearsRoutes.post(
  "/close",
  asyncHandler(async (req, res) => {
    const { id, user_id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const closed = await withTransaction(async (client) => {
      const year = await client.query(
        `UPDATE b_financial_years
            SET status = 'Closed', is_current = false,
                updated_by = $1, updated_at = now()
          WHERE id = $2
          RETURNING id, year_name, status`,
        [user_id || env.systemUserId, id],
      );
      if (!year.rows[0]) throw new ApiError(404, "Record not found");
      await client.query(
        `UPDATE b_accounting_periods
            SET status = 'Closed', updated_by = $1, updated_at = now()
          WHERE financial_year_id = $2`,
        [user_id || env.systemUserId, id],
      );
      return year.rows[0];
    });
    res.json({
      data: closed,
      meta: {
        success: true,
        message: `${closed.year_name} closed successfully`,
        rows: 1,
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
