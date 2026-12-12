import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";

export const partiesRoutes = Router();

const REQUIRED = [
  "account_id",
  "source_type",
  "party_name",
  "party_date",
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

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const page = Math.max(1, Number(reqBody.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
  const values = [];
  const conditions = [];

  if (reqBody.q) {
    values.push(`%${reqBody.q}%`);
    conditions.push(
      `(t.party_name ILIKE $${values.length} OR t.source_type ILIKE $${values.length})`,
    );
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
    reqBody.account_id !== undefined &&
    reqBody.account_id !== null &&
    reqBody.account_id !== ""
  ) {
    values.push(reqBody.account_id);
    conditions.push(`t.account_id = $${values.length}`);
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
    `SELECT t.*, b.name_en AS branch_name, a.account_code, a.name_en AS account_name, count(*) OVER() AS __total
         FROM b_parties t
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id ${where}
        ORDER BY t.party_name ASC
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

partiesRoutes.post("/get-all", getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
partiesRoutes.post("/list", getAllHandler);

partiesRoutes.post(
  "/get",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(
      `SELECT t.*, b.name_en AS branch_name, a.account_code, a.name_en AS account_name FROM b_parties t
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id WHERE t.id = $1`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: result.rows[0],
      meta: { success: true, message: "Data retrieved successfully", rows: 1 },
    });
  }),
);

partiesRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    if (!reqBody.society_id) reqBody.society_id = env.defaultSocietyId;
    const {
      society_id,
      branch_id,
      account_id,
      source_type,
      party_name,
      party_date,
      party_address,
      status,
    } = reqBody;

    const missing = validateBody(reqBody);
    if (missing !== undefined) {
      throw new ApiError(400, missing + " is missing");
    }

    const createdBy = reqBody.created_by || env.systemUserId;

    const inserted = await query(
      `INSERT INTO b_parties (society_id, branch_id, account_id, source_type, party_name, party_date, party_address, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        account_id ?? null,
        source_type ?? null,
        party_name ?? null,
        party_date ?? null,
        party_address ?? null,
        status ?? null,
        createdBy,
        createdBy,
      ],
    );
    const result = await query(
      `SELECT t.*, b.name_en AS branch_name, a.account_code, a.name_en AS account_name FROM b_parties t
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id WHERE t.id = $1`,
      [inserted.rows[0].id],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: "Data inserted successfully", rows: 1 },
    });
  }),
);

partiesRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const {
      society_id,
      branch_id,
      account_id,
      source_type,
      party_name,
      party_date,
      party_address,
      status,
    } = reqBody;

    const provided = [
      "society_id",
      "branch_id",
      "account_id",
      "source_type",
      "party_name",
      "party_date",
      "party_address",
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

    const result = await query(
      `UPDATE b_parties
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              account_id = COALESCE($3, account_id),
              source_type = COALESCE($4, source_type),
              party_name = COALESCE($5, party_name),
              party_date = COALESCE($6, party_date),
              party_address = COALESCE($7, party_address),
              status = COALESCE($8, status),
              updated_by = COALESCE($9, updated_by),
              updated_at = now()
        WHERE id = $10
        RETURNING id`,
      [
        society_id ?? null,
        branch_id ?? null,
        account_id ?? null,
        source_type ?? null,
        party_name ?? null,
        party_date ?? null,
        party_address ?? null,
        status ?? null,
        env.systemUserId,
        id ?? null,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    const updated = await query(
      `SELECT t.*, b.name_en AS branch_name, a.account_code, a.name_en AS account_name FROM b_parties t
              LEFT JOIN a_branches b ON b.id = t.branch_id
              LEFT JOIN b_chart_of_accounts a ON a.id = t.account_id WHERE t.id = $1`,
      [id],
    );
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: "Data updated successfully", rows: 1 },
    });
  }),
);

partiesRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM b_parties WHERE id = $1`, [id]);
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

partiesRoutes.post(
  "/create-member-savings",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    //const isValid = validateBody(reqBody);

    // if (isValid !== undefined) {
    //   return res.json({
    //     data: {},
    //     meta: {
    //       success: false,
    //       message: isValid + " is missing",
    //       rows: 0,
    //     },
    //   });
    // }

    const {
      id,
      society_id,
      branch_id,
      chart_of_accounts_id,
      party_name,
      party_address,
      user_id,
    } = reqBody;

    const sql = `SELECT *
FROM b_parties c
WHERE c.society_id = $1
AND c.branch_id = $2
AND c.account_id = $3
AND c.source_type = 'Savings Account'`;

    const partyResult = await query(sql, [society_id, branch_id, id]);
    //console.log("partyResult", partyResult);
    //console.log("partyResult.rws", partyResult.rows);
    //return;
    if (partyResult.rows[0]) throw new ApiError(404, "Record already exists");

    const result = await query(
      `INSERT INTO b_parties (society_id, branch_id, chart_of_accounts_id, account_id, source_type, party_name,
            party_date, party_address, status, created_by, updated_by)
      VALUES ($1, $2, $3, $4, $5, $6,
        now(), $7, $8, $9, $10)
        RETURNING id`,
      [
        society_id,
        branch_id,
        chart_of_accounts_id,
        id,
        "Savings Account",
        party_name,
        party_address,
        "Active",
        user_id,
        user_id,
      ],
    );

    const accountResult = await query(
      `UPDATE c_savings_accounts
          SET sub_ledger_id = $1,
              updated_by = $2,
              updated_at = now()
        WHERE id = $3
        RETURNING id`,
      [result.rows[0].id, user_id, id],
    );
    console.log("accountResult.rws", accountResult.rows);

    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: "Data created successfully",
        rows: result.rows.length,
      },
    });
  }),
);
