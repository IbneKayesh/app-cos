import { Router } from "express";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/http.js";

export const societiesRoutes = Router();

const REQUIRED = [
  "society_code",
  "name_en",
  "registration_date",
  "logo",
  "email",
  "country",
  "currency_code",
  "timezone",
  "financial_year_start",
  "status",
  "user_id",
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

societiesRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const params = [];

    const sql = `SELECT * FROM a_societies t
    ORDER BY t.name_en ASC`;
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

societiesRoutes.post(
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
      society_code,
      name_en,
      name_bn,
      registration_no,
      registration_date,
      logo,
      email,
      phone,
      address_en,
      address_bn,
      country,
      currency_code,
      timezone,
      financial_year_start,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `INSERT INTO a_societies (society_code, name_en, name_bn, registration_no, registration_date, logo, 
                  email, phone, address_en, address_bn, country, currency_code,
                  timezone, financial_year_start, status, created_by, updated_by, created_at,
                  updated_at)
       VALUES ($1, $2, $3, $4, $5, $6,
                  $7, $8, $9, $10, $11, $12,
                  $13, $14, $15, $16, $16, now(),
                  now())
       RETURNING id`,
      [
        society_code,
        name_en,
        name_bn,
        registration_no,
        registration_date,
        logo,
        email,
        phone,
        address_en,
        address_bn,
        country,
        currency_code,
        timezone,
        financial_year_start,
        status,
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

societiesRoutes.post(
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
      society_code,
      name_en,
      name_bn,
      registration_no,
      registration_date,
      logo,
      email,
      phone,
      address_en,
      address_bn,
      country,
      currency_code,
      timezone,
      financial_year_start,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE a_societies
      SET society_code = $1,
          name_en = $2,
          name_bn = $3,
          registration_no = $4,
          registration_date = $5,
          logo = $6, 
          email = $7,
          phone = $8,
          address_en = $9,
          address_bn = $10,
          country = $11,
          currency_code = $12,
          timezone = $13,
          financial_year_start = $14,
          status = $15,
          updated_by = $16,
          updated_at = now()
      WHERE id = $17
      RETURNING id`,
      [
        society_code,
        name_en,
        name_bn,
        registration_no,
        registration_date,
        logo,
        email,
        phone,
        address_en,
        address_bn,
        country,
        currency_code,
        timezone,
        financial_year_start,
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

societiesRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;

    const result = await query(
      `DELETE FROM a_societies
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