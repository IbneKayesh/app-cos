import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const fdrAccountsRoutes = Router();

const REQUIRED = [
  "member_account_id",
  "party_id",
  "ledger_account_id",
  "fdr_no",
  "principal_amount",
  "profit_rate",
  "start_date",
  "maturity_date",
  "duration",
  "duration_unit",
  "profit_payment_frequency",
  "expected_maturity_amount",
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
    body.maturity_date &&
    new Date(body.maturity_date) < new Date(body.start_date)
  ) {
    throw new ApiError(400, "maturity_date must be on or after start_date");
  }
}

function validateExtra(body) {
  validateDates(body);
}

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const page = Math.max(1, Number(reqBody.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
  const values = [];
  const conditions = [];

  if (reqBody.q) {
    values.push(`%${reqBody.q}%`);
    conditions.push(`t.fdr_no ILIKE $${values.length}`);
  }
  if (
    reqBody.society_id !== undefined &&
    reqBody.society_id !== null &&
    reqBody.society_id !== ""
  ) {
    values.push(reqBody.society_id);
    conditions.push(`t.society_id = $${values.length}`);
  }
  if (
    reqBody.branch_id !== undefined &&
    reqBody.branch_id !== null &&
    reqBody.branch_id !== ""
  ) {
    values.push(reqBody.branch_id);
    conditions.push(`t.branch_id = $${values.length}`);
  }
  if (
    reqBody.status !== undefined &&
    reqBody.status !== null &&
    reqBody.status !== ""
  ) {
    values.push(reqBody.status);
    conditions.push(`t.status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query(
    `SELECT t.*, ma.account_no, m.name_en AS member_name,
                b.name_en AS branch_name, p.party_name, count(*) OVER() AS __total
         FROM c_fdr_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_parties p ON p.id = t.party_id ${where}
        ORDER BY t.maturity_date DESC
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  const total = Number(result.rows[0]?.__total ?? 0);
  const rows = result.rows.map((row) => {
    const clean = { ...row };
    delete clean.__total;
    return clean;
  });

  res.json({
    data: rows,
    meta: {
      success: true,
      message: "Data retrieved successfully",
      rows: rows.length,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

fdrAccountsRoutes.post("/get-all", getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
fdrAccountsRoutes.post("/list", getAllHandler);

fdrAccountsRoutes.post(
  "/get",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `SELECT t.*, ma.account_no, m.name_en AS member_name,
                b.name_en AS branch_name, p.party_name FROM c_fdr_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: result.rows[0],
      meta: { success: true, message: "Data retrieved successfully", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    let {
      society_id,
      branch_id,
      member_account_id,
      party_id,
      ledger_account_id,
      fdr_no,
      principal_amount,
      profit_rate,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      profit_payment_frequency,
      expected_maturity_amount,
      status,
    } = reqBody;
    if (!society_id) society_id = env.defaultSocietyId;
    if (!fdr_no) {
      const year = String(start_date || new Date().toISOString()).slice(0, 4);
      fdr_no = await nextNumber(query, {
        table: "c_fdr_accounts",
        column: "fdr_no",
        prefix: `FDR-${year}`,
        pad: 4,
        societyId: society_id,
      });
    }

    reqBody.fdr_no = fdr_no;
    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + " is missing");
    }
    validateExtra(reqBody);

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO c_fdr_accounts (society_id, branch_id, member_account_id, party_id, ledger_account_id, fdr_no, principal_amount, profit_rate, start_date, maturity_date, duration, duration_unit, profit_payment_frequency, expected_maturity_amount, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        fdr_no ?? null,
        principal_amount ?? null,
        profit_rate ?? null,
        start_date ?? null,
        maturity_date ?? null,
        duration ?? null,
        duration_unit ?? null,
        profit_payment_frequency ?? null,
        expected_maturity_amount ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(
      `SELECT t.*, ma.account_no, m.name_en AS member_name,
                b.name_en AS branch_name, p.party_name FROM c_fdr_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`,
      [inserted.rows[0].id],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: "Data inserted successfully", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const {
      society_id,
      branch_id,
      member_account_id,
      party_id,
      ledger_account_id,
      fdr_no,
      principal_amount,
      profit_rate,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      profit_payment_frequency,
      expected_maturity_amount,
      status,
    } = reqBody;

    const provided = [
      "society_id",
      "branch_id",
      "member_account_id",
      "party_id",
      "ledger_account_id",
      "fdr_no",
      "principal_amount",
      "profit_rate",
      "start_date",
      "maturity_date",
      "duration",
      "duration_unit",
      "profit_payment_frequency",
      "expected_maturity_amount",
      "status",
    ].filter((column) => reqBody[column] !== undefined);
    if (!provided.length)
      throw new ApiError(400, "No updatable fields provided");

    const emptyProvided = REQUIRED.filter(
      (column) =>
        reqBody[column] !== undefined &&
        (reqBody[column] === null || reqBody[column] === ""),
    );
    if (emptyProvided.length) {
      throw new ApiError(400, emptyProvided.join(", ") + " is missing");
    }
    validateExtra(reqBody);

    const result = await query(
      `UPDATE c_fdr_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_account_id = COALESCE($3, member_account_id),
              party_id = COALESCE($4, party_id),
              ledger_account_id = COALESCE($5, ledger_account_id),
              fdr_no = COALESCE($6, fdr_no),
              principal_amount = COALESCE($7, principal_amount),
              profit_rate = COALESCE($8, profit_rate),
              start_date = COALESCE($9, start_date),
              maturity_date = COALESCE($10, maturity_date),
              duration = COALESCE($11, duration),
              duration_unit = COALESCE($12, duration_unit),
              profit_payment_frequency = COALESCE($13, profit_payment_frequency),
              expected_maturity_amount = COALESCE($14, expected_maturity_amount),
              status = COALESCE($15, status),
              updated_by = COALESCE($16, updated_by),
              updated_at = now()
        WHERE id = $17
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        member_account_id ?? null,
        party_id ?? null,
        ledger_account_id ?? null,
        fdr_no ?? null,
        principal_amount ?? null,
        profit_rate ?? null,
        start_date ?? null,
        maturity_date ?? null,
        duration ?? null,
        duration_unit ?? null,
        profit_payment_frequency ?? null,
        expected_maturity_amount ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    const updated = await query(
      `SELECT t.*, ma.account_no, m.name_en AS member_name,
                b.name_en AS branch_name, p.party_name FROM c_fdr_accounts t
              LEFT JOIN c_member_accounts ma ON ma.id = t.member_account_id
              LEFT JOIN c_members m ON m.id = ma.member_id
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_parties p ON p.id = t.party_id WHERE t.id = $1`,
      [id],
    );
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: "Data updated successfully", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM c_fdr_accounts WHERE id = $1`, [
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
