import { Router } from "express";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/http.js";
import { CATEGORY_PREFIX, nextNumber } from "../utils/numbers.js";

export const productsRoutes = Router();

const REQUIRED = ["society_id", "name_en", "product_category", "status"];

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

productsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id } = reqBody;
    const params = [society_id];

    const sql = `SELECT t.*, s.name_en AS society_name
    FROM a_products t
    LEFT JOIN a_societies s ON s.id = t.society_id
    WHERE society_id = $1
    ORDER BY t.product_code ASC`;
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

productsRoutes.post(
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
      society_id,
      product_code,
      name_en,
      name_bn,
      product_category,
      description,
      status,
      user_id,
    } = reqBody;

    let new_code;
    if (!product_code) {
      const prefix = CATEGORY_PREFIX[product_category] ?? "PRD";
      new_code = await nextNumber(query, {
        table: "a_products",
        column: "product_code",
        prefix,
        pad: 3,
        societyId: society_id,
      });
    }

    const result = await query(
      `INSERT INTO a_products (society_id, product_code, name_en, name_bn, product_category, description,
      status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
       $7, $8, $9)
       RETURNING id`,
      [
        society_id,
        product_code || new_code,
        name_en,
        name_bn,
        product_category,
        description,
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

productsRoutes.post(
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
      society_id,
      product_code,
      name_en,
      name_bn,
      product_category,
      description,
      status,
      user_id,
    } = reqBody;

    const categories = ["SAVINGS", "DPS", "FDR", "LOAN"];
    if (
      reqBody.product_category !== undefined &&
      !categories.includes(reqBody.product_category)
    ) {
      return res.json({
        data: {},
        meta: {
          success: false,
          message: `product_category must be one of ${categories.join(", ")}`,
          rows: 0,
        },
      });
    }

    const result = await query(
      `UPDATE a_products
          SET society_id = $1,
              product_code = $2,
              name_en = $3,
              name_bn = $4,
              product_category = $5,
              description = $6,
              status = $7,
              updated_by = $8,
              updated_at = now()
        WHERE id = $9
        RETURNING id`,
      [
        society_id,
        product_code,
        name_en,
        name_bn,
        product_category,
        description,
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

productsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;

    const result = await query(
      `DELETE FROM a_products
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
