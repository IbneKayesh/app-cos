import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";
import { assertValidDate, validateDateRange } from "../utils/dates.js";
import { validateBody } from "../utils/validateBody.js";
import { insertJournal, roundMoney, toAmount } from "../utils/journal.js";
import { createNotification } from "../utils/notifications.js";
import { loadSavingsAccount } from "../utils/savings.js";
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

const SELECT_FDR = `
  SELECT t.*, m.name_en AS member_name, m.member_no,
         b.name_en AS branch_name, p.party_name,
         c.name_en AS chart_of_accounts_name,
         pr.name_en AS product_name, s.savings_account_no
    FROM c_fdr_accounts t
    LEFT JOIN b_members m ON m.id = t.member_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    LEFT JOIN c_parties p ON p.id = t.sub_ledger_id
    LEFT JOIN b_chart_of_accounts c ON c.id = t.chart_of_accounts_id
    LEFT JOIN b_products pr ON pr.id = t.product_id
    LEFT JOIN c_savings_accounts s ON s.id = t.savings_id`;

fdrAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};

    const values = [];
    const conditions = [];

    if (reqBody.q) {
      values.push(`%${reqBody.q}%`);
      conditions.push(`t.fdr_account_no ILIKE $${values.length}`);
    }
    values.push(reqBody.society_id);
    conditions.push(`t.society_id = $${values.length}`);
    values.push(reqBody.branch_id);
    conditions.push(`t.branch_id = $${values.length}`);
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== "") {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await query(
      `${SELECT_FDR} ${where}
        ORDER BY t.maturity_date DESC`,
      values,
    );

    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: "Data retrieved successfully",
        rows: result.rows.length,
      },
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
    const createdBy = user_id;

    if (!fdr_account_no) {
      fdr_account_no = await nextNumber(query, {
        table: "c_fdr_accounts",
        column: "fdr_account_no",
        prefix: "FDR",
        pad: 4,
        societyId: society_id,
      });
    }

    validateBody(REQUIRED, { ...reqBody, society_id, fdr_account_no });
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
        `INSERT INTO c_parties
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
          SET society_id = $1,
              branch_id = $2,
              member_id = $3,
              product_id = $4,
              chart_of_accounts_id = $5,
              savings_id = $6,
              fdr_account_no = $7,
              principal_amount = $8,
              profit_rate = $9,
              start_date = $10,
              maturity_date = $11,
              duration = $12,
              duration_unit = $13,
              profit_payment_frequency = $14,
              expected_maturity_amount = $15,
              closing_maturity_amount = $16,
              status = $17,
              updated_by = $18,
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
        reqBody.user_id,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    res.json({
      data: { id: result.rows[0].id },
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
  "/profit",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, "id is required");
    const amount = toAmount(body.amount, "amount");
    const date = assertValidDate(
      body.date || new Date().toISOString().slice(0, 10),
      "date",
    );

    const entry = await withTransaction(async (client) => {
      const fdrResult = await client.query(
        `SELECT * FROM c_fdr_accounts WHERE id = $1 FOR UPDATE`,
        [body.id],
      );
      const fdr = fdrResult.rows[0];
      if (!fdr) throw new ApiError(404, "FDR account not found");
      if (fdr.status !== "Active") {
        throw new ApiError(400, "Only an Active FDR account can distribute profit");
      }
      if (!fdr.savings_id) {
        throw new ApiError(400, "FDR account has no linked savings account");
      }
      const duplicate = await client.query(
        `SELECT id FROM d_journal_entries
          WHERE source_type = 'FDR Profit' AND source_id = $1
            AND journal_date = $2 AND status = 'Active'`,
        [fdr.id, date],
      );
      if (duplicate.rows[0]) {
        throw new ApiError(400, "Profit for this FDR is already distributed on this date");
      }

      const savings = await loadSavingsAccount(client, fdr.savings_id);
      const income = await loadLedgerByCode(
        client,
        fdr.society_id,
        "4030",
        "FDR Profit Income",
      );
      const incomePartyId = await ledgerParty(client, income, {
        branchId: fdr.branch_id,
        societyId: fdr.society_id,
        date,
      });
      const text = body.narration || `FDR profit distribution — ${fdr.fdr_account_no}`;
      const journal = await insertJournal(client, {
        societyId: fdr.society_id,
        branchId: fdr.branch_id,
        date,
        journalType: "Contra",
        sourceType: "FDR Profit",
        sourceId: fdr.id,
        narration: text,
        prefix: "FDP",
        userId: body.user_id,
        lines: [
          {
            account_id: income.id,
            party_id: incomePartyId,
            description: text,
            debit: amount,
          },
          {
            account_id: savings.ledger_account_id,
            party_id: savings.party_id,
            description: text,
            credit: amount,
          },
        ],
      });
      await createNotification(client, {
        societyId: fdr.society_id,
        branchId: fdr.branch_id,
        userId: fdr.member_id,
        title: "FDR profit received",
        message: `${amount} profit was credited to savings account ${savings.savings_account_no} for FDR ${fdr.fdr_account_no}.`,
        category: "FDR",
        entityType: "FDR Account",
        entityId: fdr.id,
        createdBy: body.user_id,
      });
      return journal;
    });

    res.status(201).json({
      data: { id: entry.id, journal_no: entry.journalNo },
      meta: { success: true, message: "FDR profit distributed", rows: 1 },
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
