import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";
import { assertValidDate, validateDateRange } from "../utils/dates.js";
import { insertJournal, roundMoney } from "../utils/journal.js";
import {
  ledgerParty,
  loadCashAccount,
  loadLedgerByCode,
  resolveClosureType,
} from "../utils/closing.js";
import { createApprovalRequest } from "../utils/approvals.js";

export const fdrAccountsRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_id",
  "product_id",
  "chart_of_accounts_id",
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

const SELECT_FDR = `
  SELECT t.*, m.name_en AS member_name, m.member_no,
         b.name_en AS branch_name, p.party_name,
         c.name_en AS chart_of_accounts_name,
         pr.name_en AS product_name
    FROM c_fdr_accounts t
    LEFT JOIN c_members m ON m.id = t.member_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    LEFT JOIN b_parties p ON p.id = t.sub_ledger_id
    LEFT JOIN a_chart_of_accounts c ON c.id = t.chart_of_accounts_id
    LEFT JOIN a_products pr ON pr.id = t.product_id`;

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const page = Math.max(1, Number(reqBody.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
  const values = [];
  const conditions = [];

  if (reqBody.q) {
    values.push(`%${reqBody.q}%`);
    conditions.push(`t.fdr_account_no ILIKE $${values.length}`);
  }
  if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== "") {
    values.push(reqBody.society_id);
    conditions.push(`t.society_id = $${values.length}`);
  }
  if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== "") {
    values.push(reqBody.branch_id);
    conditions.push(`t.branch_id = $${values.length}`);
  }
  if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== "") {
    values.push(reqBody.status);
    conditions.push(`t.status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query(
    `${SELECT_FDR} ${where}
      ORDER BY t.maturity_date DESC
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  const countResult = await query(
    `SELECT count(*)::int AS total FROM c_fdr_accounts t ${where}`,
    values,
  );
  const total = countResult.rows[0].total;

  res.json({
    data: result.rows,
    meta: {
      success: true,
      message: "Data retrieved successfully",
      rows: result.rows.length,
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
    const result = await query(`${SELECT_FDR} WHERE t.id = $1`, [id]);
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
      member_id,
      product_id,
      chart_of_accounts_id,
      savings_id = null,
      fdr_account_no,
      principal_amount,
      profit_rate,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      profit_payment_frequency,
      expected_maturity_amount,
      closing_maturity_amount,
      status,
      user_id,
    } = reqBody;

    if (!society_id) society_id = env.defaultSocietyId;
    const createdBy = user_id || env.systemUserId;

    if (!fdr_account_no) {
      fdr_account_no = await nextNumber(query, {
        table: "c_fdr_accounts",
        column: "fdr_account_no",
        prefix: "FDR",
        pad: 4,
        societyId: society_id,
      });
    }

    const missing = validateBody({ ...reqBody, society_id, fdr_account_no });
    if (missing !== undefined) {
      throw new ApiError(400, missing + " is missing");
    }
    validateDateRange(start_date, maturity_date, {
      endLabel: "maturity_date",
    });

    const pendingStatus = "Pending";
    const newData = await withTransaction(async (client) => {
      const inserted = await client.query(
        `INSERT INTO c_fdr_accounts
           (society_id, branch_id, member_id, product_id, chart_of_accounts_id,
            savings_id, fdr_account_no, principal_amount, profit_rate, start_date,
            maturity_date, duration, duration_unit, profit_payment_frequency,
            expected_maturity_amount, closing_maturity_amount, status,
            created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         RETURNING id`,
        [
          society_id,
          branch_id,
          member_id,
          product_id,
          chart_of_accounts_id,
          savings_id,
          fdr_account_no,
          principal_amount,
          profit_rate,
          start_date,
          maturity_date,
          duration,
          duration_unit,
          profit_payment_frequency,
          expected_maturity_amount,
          closing_maturity_amount ?? expected_maturity_amount,
          pendingStatus,
          createdBy,
          createdBy,
        ],
      );
      const fdrId = inserted.rows[0].id;

      // Each FDR account posts through its own sub-ledger party.
      const party = await client.query(
        `INSERT INTO b_parties
           (society_id, branch_id, chart_of_accounts_id, account_id, source_type,
            party_name, party_date, party_address, status, created_by, updated_by)
         VALUES ($1,$2,$3,$4,'FDR Account',$5,$6,$7,$8,$9,$9)
         RETURNING id`,
        [
          society_id,
          branch_id,
          chart_of_accounts_id,
          fdrId,
          fdr_account_no,
          start_date,
          `${fdr_account_no} - FDR Account`,
          pendingStatus,
          createdBy,
        ],
      );

      await client.query(
        `UPDATE c_fdr_accounts
            SET sub_ledger_id = $1, updated_by = $2, updated_at = now()
          WHERE id = $3`,
        [party.rows[0].id, createdBy, fdrId],
      );
      const approval = await createApprovalRequest(client, {
        societyId: society_id,
        branchId: branch_id,
        entityType: "FDR Account",
        action: "Create",
        entityId: fdrId,
        title: `New FDR account: ${fdr_account_no}`,
        payload: { account_id: fdrId, fdr_account_no, member_id },
        userId: createdBy,
      });
      return { fdrId, approval };
    });

    const result = await query(`${SELECT_FDR} WHERE t.id = $1`, [newData.fdrId]);
    res.status(201).json({
      data: {
        ...result.rows[0],
        approval_id: newData.approval.id,
        request_no: newData.approval.request_no,
        status: pendingStatus,
      },
      meta: { success: true, message: "Submitted for approval", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const editable = [
      "society_id",
      "branch_id",
      "member_id",
      "product_id",
      "chart_of_accounts_id",
      "savings_id",
      "fdr_account_no",
      "principal_amount",
      "profit_rate",
      "start_date",
      "maturity_date",
      "duration",
      "duration_unit",
      "profit_payment_frequency",
      "expected_maturity_amount",
      "closing_maturity_amount",
      "status",
    ];
    const provided = editable.filter((column) => reqBody[column] !== undefined);
    if (!provided.length) {
      throw new ApiError(400, "No updatable fields provided");
    }

    validateDateRange(reqBody.start_date, reqBody.maturity_date, {
      endLabel: "maturity_date",
    });

    const result = await query(
      `UPDATE c_fdr_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_id = COALESCE($3, member_id),
              product_id = COALESCE($4, product_id),
              chart_of_accounts_id = COALESCE($5, chart_of_accounts_id),
              savings_id = COALESCE($6, savings_id),
              fdr_account_no = COALESCE($7, fdr_account_no),
              principal_amount = COALESCE($8, principal_amount),
              profit_rate = COALESCE($9, profit_rate),
              start_date = COALESCE($10, start_date),
              maturity_date = COALESCE($11, maturity_date),
              duration = COALESCE($12, duration),
              duration_unit = COALESCE($13, duration_unit),
              profit_payment_frequency = COALESCE($14, profit_payment_frequency),
              expected_maturity_amount = COALESCE($15, expected_maturity_amount),
              closing_maturity_amount = COALESCE($16, closing_maturity_amount),
              status = COALESCE($17, status),
              updated_by = COALESCE($18, updated_by),
              updated_at = now()
        WHERE id = $19
        RETURNING id`,
      [
        reqBody.society_id ?? null,
        reqBody.branch_id ?? null,
        reqBody.member_id ?? null,
        reqBody.product_id ?? null,
        reqBody.chart_of_accounts_id ?? null,
        reqBody.savings_id ?? null,
        reqBody.fdr_account_no ?? null,
        reqBody.principal_amount ?? null,
        reqBody.profit_rate ?? null,
        reqBody.start_date ?? null,
        reqBody.maturity_date ?? null,
        reqBody.duration ?? null,
        reqBody.duration_unit ?? null,
        reqBody.profit_payment_frequency ?? null,
        reqBody.expected_maturity_amount ?? null,
        reqBody.closing_maturity_amount ?? null,
        reqBody.status ?? null,
        reqBody.user_id || env.systemUserId,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    const updated = await query(`${SELECT_FDR} WHERE t.id = $1`, [id]);
    res.json({
      data: updated.rows[0],
      meta: { success: true, message: "Data updated successfully", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/close",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const { id } = body;
    if (!id) throw new ApiError(400, "id is required");
    const closingDate = assertValidDate(
      body.closing_date || new Date().toISOString().slice(0, 10),
      "closing_date",
    );
    const found = await query(`SELECT * FROM c_fdr_accounts WHERE id = $1`, [id]);
    const account = found.rows[0];
    if (!account) throw new ApiError(404, "FDR account not found");
    if (!["Active", "Pending", "Inactive"].includes(account.status)) {
      throw new ApiError(400, `A ${String(account.status).toLowerCase()} FDR account cannot be closed`);
    }

    const approval = await withTransaction((client) =>
      createApprovalRequest(client, {
        societyId: account.society_id,
        branchId: account.branch_id,
        entityType: "FDR Account",
        action: "Close",
        entityId: id,
        title: `Close FDR account: ${account.fdr_account_no}`,
        payload: { ...body, id, closing_date: closingDate },
        userId: body.user_id,
      }),
    );

    res.json({
      data: {
        id,
        status: "Pending Approval",
        approval_id: approval.id,
        request_no: approval.request_no,
      },
      meta: { success: true, message: "Closing request submitted for approval", rows: 1 },
    });
  }),
);

fdrAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM c_fdr_accounts WHERE id = $1`, [id]);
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
