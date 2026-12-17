import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";
import { insertJournal, roundMoney } from "../utils/journal.js";
import { assertValidDate, validateDateRange, validateExtra } from "../utils/dates.js";
import { validateBody } from "../utils/validateBody.js";
import {
  ledgerParty,
  loadCashAccount,
  loadLedgerByCode,
  resolveClosureType,
} from "../utils/closing.js";
import { createApprovalRequest } from "../utils/approvals.js";
import { createNotification } from "../utils/notifications.js";
import { ensureDpsSchedules } from "../services/dpsSchedules.js";
import { assertSavingsDebit, loadSavingsAccount } from "../utils/savings.js";

export const dpsAccountsRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_id",
  "product_id",
  "chart_of_accounts_id",
  "savings_id",
  "installment_amount",
  "frequency",
  "start_date",
  "maturity_date",
  "duration",
  "duration_unit",
  "total_installments",
  "profit_rate",
  "calculation_method",
  "expected_maturity_amount",
  "closing_maturity_amount",
  "status",
];

// const getAllHandler = asyncHandler(async (req, res) => {
//   const reqBody = req.body ?? {};

//   const page = Math.max(1, Number(reqBody.page) || 1);
//   const limit = Math.min(200, Math.max(1, Number(reqBody.limit) || 20));
//   const values = [];
//   const conditions = [];

//   if (
//     reqBody.society_id !== undefined &&
//     reqBody.society_id !== null &&
//     reqBody.society_id !== ""
//   ) {
//     values.push(reqBody.society_id);
//     conditions.push(`t.society_id = $${values.length}`);
//   }
//   if (
//     reqBody.branch_id !== undefined &&
//     reqBody.branch_id !== null &&
//     reqBody.branch_id !== ""
//   ) {
//     values.push(reqBody.branch_id);
//     conditions.push(`t.branch_id = $${values.length}`);
//   }
//   if (
//     reqBody.status !== undefined &&
//     reqBody.status !== null &&
//     reqBody.status !== ""
//   ) {
//     values.push(reqBody.status);
//     conditions.push(`t.status = $${values.length}`);
//   }
//   if (
//     reqBody.frequency !== undefined &&
//     reqBody.frequency !== null &&
//     reqBody.frequency !== ""
//   ) {
//     values.push(reqBody.frequency);
//     conditions.push(`t.frequency = $${values.length}`);
//   }

//   const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
//   const result = await query(
//     `SELECT t.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name, count(*) OVER() AS __total
//          FROM c_dps_accounts t
//               LEFT JOIN a_branches b ON b.id = t.branch_id ${where}
//         ORDER BY t.created_at DESC
//         LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
//     [...values, limit, (page - 1) * limit],
//   );
//   const total = Number(result.rows[0]?.__total ?? 0);
//   const rows = result.rows.map((row) => {
//     const clean = { ...row };
//     delete clean.__total;
//     return clean;
//   });

//   res.json({
//     data: rows,
//     meta: {
//       success: true,
//       message: "Data retrieved successfully",
//       rows: rows.length,
//       page,
//       limit,
//       total,
//       pages: Math.ceil(total / limit) || 1,
//     },
//   });
// });

dpsAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, b.name_en AS branch_name, m.name_en AS member_name, c.name_en AS chart_of_accounts_name,
    p.name_en AS product_name, s.savings_account_no,
    COALESCE(ds.deposited_amount, 0) AS deposited_amount
      FROM c_dps_accounts t
      LEFT JOIN a_branches b ON b.id = t.branch_id
      LEFT JOIN b_members m ON m.id = t.member_id
      LEFT JOIN b_chart_of_accounts c ON c.id = t.chart_of_accounts_id
      LEFT JOIN b_products p ON p.id = t.product_id
      LEFT JOIN c_savings_accounts s ON t.savings_id = s.id
      LEFT JOIN (
        SELECT dps_account_id, sum(paid_amount) AS deposited_amount
          FROM e_dps_schedules
         GROUP BY dps_account_id
      ) ds ON ds.dps_account_id = t.id
     WHERE t.society_id = $1
     AND t.branch_id = $2
    ORDER BY t.dps_account_no ASC`;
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

dpsAccountsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);

    validateExtra(reqBody);

    const {
      society_id,
      branch_id,
      member_id,
      product_id,
      chart_of_accounts_id,
      sub_ledger_id,
      savings_id,
      dps_account_no,
      installment_amount,
      frequency,
      start_date,
      maturity_date,
      duration,
      duration_unit,
      total_installments,
      profit_rate,
      calculation_method,
      expected_maturity_amount,
      closing_maturity_amount,
      status,
      user_id,
    } = reqBody;

    const numbers = [
      "installment_amount",
      "total_installments",
      "duration",
      "profit_rate",
      "expected_maturity_amount",
      "closing_maturity_amount",
    ];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    if (Number(reqBody.installment_amount) <= 0) {
      throw new ApiError(400, "installment_amount must be greater than zero");
    }
    if (
      Number(reqBody.total_installments) <= 0 ||
      Number(reqBody.duration) <= 0
    ) {
      throw new ApiError(
        400,
        "duration and total_installments must be greater than zero",
      );
    }

    const pendingStatus = "Pending";
    const created = await withTransaction(async (client) => {
      let new_code;
      if (!dps_account_no) {
        new_code = await nextNumber(client, {
          table: "c_dps_accounts",
          column: "dps_account_no",
          prefix: "DPS",
          pad: 6,
          societyId: society_id,
        });
      }

      const finalCode = dps_account_no || new_code;
      const result = await client.query(
        `INSERT INTO c_dps_accounts (society_id, branch_id, member_id, product_id, chart_of_accounts_id, sub_ledger_id,
              savings_id, dps_account_no, installment_amount, frequency, start_date, maturity_date,
              duration, duration_unit, total_installments, profit_rate, calculation_method, expected_maturity_amount,
              closing_maturity_amount, status, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12,
            $13, $14, $15, $16, $17, $18,
            $19, $20, $21, $22)
         RETURNING id`,
        [
          society_id,
          branch_id,
          member_id,
          product_id,
          chart_of_accounts_id,
          sub_ledger_id ?? null,
          savings_id,
          finalCode,
          installment_amount,
          frequency,
          start_date,
          maturity_date,
          duration,
          duration_unit,
          total_installments,
          profit_rate,
          calculation_method,
          expected_maturity_amount,
          closing_maturity_amount,
          pendingStatus,
          user_id,
          user_id,
        ],
      );

      const result_party = await client.query(
        `INSERT INTO c_parties (society_id, branch_id, chart_of_accounts_id, account_id, source_type, party_name,
              party_date, party_address, status, created_by, updated_by)
        VALUES ($1, $2, $3, $4, $5, $6,
          now(), $7, $8, $9, $10)
          RETURNING id`,
        [
          society_id,
          branch_id,
          chart_of_accounts_id,
          result.rows[0].id,
          "DPS Account",
          finalCode,
          finalCode + " - " + "DPS Account",
          pendingStatus,
          user_id,
          user_id,
        ],
      );

      await client.query(
        `UPDATE c_dps_accounts
            SET sub_ledger_id = $1,
                updated_by = $2,
                updated_at = now()
          WHERE id = $3
          RETURNING id`,
        [result_party.rows[0].id, user_id, result.rows[0].id],
      );

      const approval = await createApprovalRequest(client, {
        societyId: society_id,
        branchId: branch_id,
        entityType: "DPS Account",
        action: "Create",
        entityId: result.rows[0].id,
        title: `New DPS account: ${finalCode}`,
        payload: { account_id: result.rows[0].id, dps_account_no: finalCode, member_id },
        userId: user_id,
      });

      return { id: result.rows[0].id, approval };
    });

    res.json({
      data: {
        id: created.id,
        approval_id: created.approval.id,
        request_no: created.approval.request_no,
        status: pendingStatus,
      },
      meta: {
        success: true,
        message: "Submitted for approval",
        rows: 1,
      },
    });
  }),
);

dpsAccountsRoutes.post(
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
      "sub_ledger_id",
      "savings_id",
      "dps_account_no",
      "installment_amount",
      "frequency",
      "start_date",
      "maturity_date",
      "duration",
      "duration_unit",
      "total_installments",
      "profit_rate",
      "calculation_method",
      "expected_maturity_amount",
      "closing_maturity_amount",
      "status",
    ];
    const provided = editable.filter((column) => reqBody[column] !== undefined);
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
    if (
      reqBody.installment_amount !== undefined &&
      Number(reqBody.installment_amount) <= 0
    ) {
      throw new ApiError(400, "installment_amount must be greater than zero");
    }

    validateExtra(reqBody);

    const updated = await withTransaction(async (client) => {
      const result = await client.query(
        `UPDATE c_dps_accounts
            SET society_id = $1,
                branch_id = $2,
                member_id = $3,
                product_id = $4,
                chart_of_accounts_id = $5,
                sub_ledger_id = $6,
                savings_id = $7,
                dps_account_no = $8,
                installment_amount = $9,
                frequency = $10,
                start_date = $11,
                maturity_date = $12,
                duration = $13,
                duration_unit = $14,
                total_installments = $15,
                profit_rate = $16,
                calculation_method = $17,
                expected_maturity_amount = $18,
                closing_maturity_amount = $19,
                status = $20,
                updated_by = $21,
                updated_at = now()
          WHERE id = $22
          RETURNING id`,
        [
          reqBody.society_id ?? null,
          reqBody.branch_id ?? null,
          reqBody.member_id ?? null,
          reqBody.product_id ?? null,
          reqBody.chart_of_accounts_id ?? null,
          reqBody.sub_ledger_id ?? null,
          reqBody.savings_id ?? null,
          reqBody.dps_account_no ?? null,
          reqBody.installment_amount ?? null,
          reqBody.frequency ?? null,
          reqBody.start_date ?? null,
          reqBody.maturity_date ?? null,
          reqBody.duration ?? null,
          reqBody.duration_unit ?? null,
          reqBody.total_installments ?? null,
          reqBody.profit_rate ?? null,
          reqBody.calculation_method ?? null,
          reqBody.expected_maturity_amount ?? null,
          reqBody.closing_maturity_amount ?? null,
          reqBody.status ?? null,
          reqBody.user_id ?? null,
          id,
        ],
      );
      if (!result.rows[0]) throw new ApiError(404, "Record not found");

      return result.rows[0];
    });
    res.json({
      data: { id: updated.id },
      meta: { success: true, message: "Data updated successfully", rows: 1 },
    });
  }),
);

dpsAccountsRoutes.post(
  "/close",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const { id } = body;
    if (!id) throw new ApiError(400, "id is required");
    const closingDate = assertValidDate(
      body.closing_date || new Date().toISOString().slice(0, 10),
      "closing_date",
    );
    const found = await query(`SELECT * FROM c_dps_accounts WHERE id = $1`, [id]);
    const account = found.rows[0];
    if (!account) throw new ApiError(404, "DPS account not found");
    if (!["Active", "Pending", "Inactive"].includes(account.status)) {
      throw new ApiError(400, `A ${String(account.status).toLowerCase()} DPS account cannot be closed`);
    }

    const approval = await withTransaction((client) =>
      createApprovalRequest(client, {
        societyId: account.society_id,
        branchId: account.branch_id,
        entityType: "DPS Account",
        action: "Close",
        entityId: id,
        title: `Close DPS account: ${account.dps_account_no}`,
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

dpsAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    const result = await query(`DELETE FROM c_dps_accounts WHERE id = $1`, [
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

// schedules

dpsAccountsRoutes.post(
  "/get-schedules",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, dps_id, user_id } = reqBody;
    if (!dps_id) throw new ApiError(400, "dps_id is required");

    await withTransaction(async (client) => {
      const dpsResult = await client.query(
        `SELECT * FROM c_dps_accounts WHERE id = $1`,
        [dps_id],
      );
      const dpsAccount = dpsResult.rows[0];
      if (!dpsAccount) return;
      await ensureDpsSchedules(client, dpsAccount, user_id);
      await client.query(
        `UPDATE e_dps_schedules
            SET status = CASE
                  WHEN paid_amount >= due_amount - 0.0001 THEN 'Paid'
                  WHEN paid_amount > 0 THEN 'Partial'
                  WHEN due_date < CURRENT_DATE THEN 'Overdue'
                  ELSE 'Pending'
                END,
                updated_at = now()
          WHERE dps_account_id = $1 AND status <> 'Paid'`,
        [dps_id],
      );
    });

    const params = [];
    const conditions = ["t.dps_account_id = $1"];
    params.push(dps_id);
    if (society_id) {
      params.push(society_id);
      conditions.push(`t.society_id = $${params.length}`);
    }
    if (branch_id) {
      params.push(branch_id);
      conditions.push(`t.branch_id = $${params.length}`);
    }
    const result = await query(
      `SELECT t.* FROM e_dps_schedules t
        WHERE ${conditions.join(" AND ")}
        ORDER BY t.installment_no ASC`,
      params,
    );
    if (!result.rows.length) {
      return res.status(404).json({
        data: [],
        meta: { success: false, message: "DPS account not found" },
      });
    }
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

dpsAccountsRoutes.post(
  "/new-collections",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { schedule_id, user_id } = reqBody;
    if (!schedule_id) throw new ApiError(400, "schedule_id is required");
    const trn_date = reqBody.date || new Date().toISOString().split("T")[0];

    const updated = await withTransaction(async (client) => {
      const scheduleResult = await client.query(
        `SELECT t.*, d.savings_id, d.member_id, d.dps_account_no,
                d.sub_ledger_id AS dps_party_id,
                d.chart_of_accounts_id AS dps_ledger_id,
                d.society_id AS dps_society_id, d.branch_id AS dps_branch_id,
                d.status AS dps_status
           FROM e_dps_schedules t
           JOIN c_dps_accounts d ON t.dps_account_id = d.id
          WHERE t.id = $1
          FOR UPDATE`,
        [schedule_id],
      );
      const schedule = scheduleResult.rows[0];
      if (!schedule) throw new ApiError(404, "Schedule not found");
      if (!["Active", "Pending"].includes(schedule.dps_status)) {
        throw new ApiError(400, "This DPS account is not Active");
      }
      const remaining = roundMoney(
        Number(schedule.due_amount) - Number(schedule.paid_amount || 0),
      );
      if (remaining <= 0) throw new ApiError(400, "This installment is already paid");

      const previous = await client.query(
        `SELECT installment_no FROM e_dps_schedules
          WHERE dps_account_id = $1 AND installment_no < $2
            AND paid_amount < due_amount - 0.0001
          ORDER BY installment_no LIMIT 1`,
        [schedule.dps_account_id, schedule.installment_no],
      );
      if (previous.rows[0]) {
        throw new ApiError(
          400,
          `Pay installment ${previous.rows[0].installment_no} first`,
        );
      }

      const savings = await loadSavingsAccount(client, schedule.savings_id);
      assertSavingsDebit(savings, remaining);

      await client.query(
        `UPDATE e_dps_schedules
            SET paid_amount = due_amount, paid_date = $1, status = 'Paid',
                updated_by = $2, updated_at = now()
          WHERE id = $3`,
        [trn_date, user_id, schedule_id],
      );

      await insertJournal(client, {
        societyId: schedule.dps_society_id,
        branchId: schedule.dps_branch_id,
        date: trn_date,
        journalType: "Contra",
        sourceType: "DPS Installment",
        sourceId: schedule.dps_account_id,
        narration: `DPS installment ${schedule.installment_no} — ${schedule.dps_account_no}`,
        prefix: "JV",
        userId: user_id,
        lines: [
          {
            account_id: savings.ledger_account_id,
            party_id: savings.party_id,
            description: "DPS Installment Payment",
            debit: remaining,
            credit: 0,
            line_no: 1,
          },
          {
            account_id: schedule.dps_ledger_id,
            party_id: schedule.dps_party_id,
            description: "DPS Installment Receipt",
            debit: 0,
            credit: remaining,
            line_no: 2,
          },
        ],
      });

      await createNotification(client, {
        societyId: schedule.dps_society_id,
        branchId: schedule.dps_branch_id,
        userId: schedule.member_id,
        title: "DPS installment paid",
        message: `Installment ${schedule.installment_no} of ${schedule.dps_account_no} was collected from savings ${savings.savings_account_no}.`,
        category: "DPS",
        entityType: "DPS Account",
        entityId: schedule.dps_account_id,
        createdBy: user_id,
      });

      const fresh = await client.query(`SELECT * FROM e_dps_schedules WHERE id = $1`, [
        schedule_id,
      ]);
      return fresh.rows[0];
    });

    res.json({
      data: updated,
      meta: { success: true, message: "DPS installment collected", rows: 1 },
    });
  }),
);
