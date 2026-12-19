import { Router } from "express";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { validateBody, validateBodyId } from "../utils/validateBody.js";

export const banksRoutes = Router();

const REQUIRED = ["bank_name", "status", "user_id"];

banksRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const { user_id } = req.body ?? {};
    const params = [];
    //console.log("bank_name", reqBody);
    const sql = `SELECT t.*
      FROM a_bank t
      ORDER BY t.bank_name ASC`;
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

banksRoutes.post(
  "/get-all-banks",
  asyncHandler(async (req, res) => {
    const { user_id } = req.body ?? {};
    const params = [];
    //console.log("bank_name", reqBody);
    const sql = `SELECT t.*
      FROM a_bank t
      WHERE t.status = 'Active'
      ORDER BY t.bank_name ASC`;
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

banksRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);

    const { bank_name, status, user_id } = reqBody;

    const result = await query(
      `INSERT INTO a_bank (bank_name, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [bank_name, status, user_id, user_id],
    );
    res.json({
      data: { id: result.rows[0].id, bank_name: bank_name },
      meta: {
        success: true,
        message: `${bank_name} created successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

banksRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);
    validateBodyId(reqBody);

    const { id, bank_name, status, user_id } = reqBody;

    const result = await query(
      `UPDATE a_bank
          SET bank_name = $1,
              status = $2,
              updated_by = $3,
              updated_at = now()
        WHERE id = $4
        RETURNING id`,
      [bank_name, status, user_id, id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    res.json({
      data: { id: result.rows[0].id, bank_name: bank_name },
      meta: {
        success: true,
        message: `${bank_name} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

banksRoutes.post(
  "/delete-test",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    validateBodyId(req.body);

    const result = await query(
      `DELETE FROM a_bank
      WHERE id = $1`,
      [id],
    );
    if (!result.rowCount) throw new ApiError(404, "Record not found");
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
