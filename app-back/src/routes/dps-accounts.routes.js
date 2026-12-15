import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";
import { insertJournal, roundMoney } from "../utils/journal.js";
import { assertValidDate, validateDateRange } from "../utils/dates.js";
import {
  ledgerParty,
  loadCashAccount,
  loadLedgerByCode,
  resolveClosureType,
} from "../utils/closing.js";
import { createApprovalRequest } from "../utils/approvals.js";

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

function validateBody(body) {
  const missing = REQUIRED.filter(
    (column) =>
      body[column] === undefined ||
      body[column] === null ||
      body[column] === "",
  );
  if (missing.length) return missing.join(", ");
}

function validateExtra(body) {
  validateDateRange(body.start_date, body.maturity_date, {
    endLabel: "maturity_date",
  });
}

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
    COALESCE((SELECT sum(ds.paid_amount) FROM c_dps_schedules ds WHERE ds.dps_account_id = t.id), 0) AS deposited_amount
      FROM c_dps_accounts t
      LEFT JOIN a_branches b ON b.id = t.branch_id
      LEFT JOIN c_members m ON m.id = t.member_id
      LEFT JOIN a_chart_of_accounts c ON c.id = t.chart_of_accounts_id
      LEFT JOIN a_products p ON p.id = t.product_id
      LEFT JOIN c_savings_accounts s ON t.savings_id = s.id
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

    let new_code;
    if (!dps_account_no) {
      new_code = await nextNumber(query, {
        table: "c_dps_accounts",
        column: "dps_account_no",
        prefix: "DPS",
        pad: 6,
        societyId: society_id,
      });
    }

    const finalCode = dps_account_no || new_code;
    const pendingStatus = "Pending";
    const result = await query(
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

    const result_party = await query(
      `INSERT INTO b_parties (society_id, branch_id, chart_of_accounts_id, account_id, source_type, party_name,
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

    await query(
      `UPDATE c_dps_accounts
          SET sub_ledger_id = $1,
              updated_by = $2,
              updated_at = now()
        WHERE id = $3
        RETURNING id`,
      [result_party.rows[0].id, user_id, result.rows[0].id],
    );

    const approval = await createApprovalRequest({ query }, {
      societyId: society_id,
      branchId: branch_id,
      entityType: "DPS Account",
      action: "Create",
      entityId: result.rows[0].id,
      title: `New DPS account: ${finalCode}`,
      payload: { account_id: result.rows[0].id, dps_account_no: finalCode, member_id },
      userId: user_id,
    });

    res.json({
      data: {
        id: result.rows[0].id,
        approval_id: approval.id,
        request_no: approval.request_no,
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

    validateDateRange(reqBody.start_date, reqBody.maturity_date, {
      endLabel: "maturity_date",
    });

    const result = await query(
      `UPDATE c_dps_accounts
          SET society_id = COALESCE($1, society_id),
              branch_id = COALESCE($2, branch_id),
              member_id = COALESCE($3, member_id),
              product_id = COALESCE($4, product_id),
              chart_of_accounts_id = COALESCE($5, chart_of_accounts_id),
              sub_ledger_id = COALESCE($6, sub_ledger_id),
              savings_id = COALESCE($7, savings_id),
              dps_account_no = COALESCE($8, dps_account_no),
              installment_amount = COALESCE($9, installment_amount),
              frequency = COALESCE($10, frequency),
              start_date = COALESCE($11, start_date),
              maturity_date = COALESCE($12, maturity_date),
              duration = COALESCE($13, duration),
              duration_unit = COALESCE($14, duration_unit),
              total_installments = COALESCE($15, total_installments),
              profit_rate = COALESCE($16, profit_rate),
              calculation_method = COALESCE($17, calculation_method),
              expected_maturity_amount = COALESCE($18, expected_maturity_amount),
              closing_maturity_amount = COALESCE($19, closing_maturity_amount),
              status = COALESCE($20, status),
              updated_by = COALESCE($21, updated_by),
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
        env.systemUserId,
        id,
      ],
    );
    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    const updated = await query(
      `SELECT t.*, t.dps_account_no AS account_no, m.name_en AS member_name,
              b.name_en AS branch_name
         FROM c_dps_accounts t
         LEFT JOIN c_members m ON m.id = t.member_id
         LEFT JOIN a_branches b ON b.id = t.branch_id
        WHERE t.id = $1`,
      [id],
    );
    res.json({
      data: updated.rows[0],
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

    const params = [society_id, branch_id, dps_id];

    // Get existing schedules
    const sql = `
      SELECT t.*
      FROM c_dps_schedules t
      WHERE t.society_id = $1
        AND t.branch_id = $2
        AND t.dps_account_id = $3
      ORDER BY t.installment_no ASC
    `;

    let result = await query(sql, params);

    // Generate schedules if not already generated
    if (result.rows.length === 0) {
      const sql_dps = `
        SELECT *
        FROM c_dps_accounts
        WHERE id = $1
          AND society_id = $2
          AND branch_id = $3
      `;

      const result_dps = await query(sql_dps, [dps_id, society_id, branch_id]);

      const dpsAccount = result_dps.rows[0];

      if (!dpsAccount) {
        return res.status(404).json({
          data: [],
          meta: {
            success: false,
            message: "DPS account not found",
          },
        });
      }

      const totalInstallments = Number(dpsAccount.total_installments);

      for (let i = 1; i <= totalInstallments; i++) {
        const dueDate = new Date(dpsAccount.start_date);
        dueDate.setMonth(dueDate.getMonth() + (i - 1));
        // make sure date format is YYYY-MM-DD
        const dueDateStr = dueDate.toISOString().split("T")[0];
        await query(
          `
          INSERT INTO c_dps_schedules (
            society_id,
            branch_id,
            dps_account_id,
            installment_no,
            due_date,
            due_amount,
            paid_amount,
            paid_date,
            status,
            created_by,
            updated_by
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          `,
          [
            society_id,
            branch_id,
            dps_id,
            i,
            dueDateStr,
            dpsAccount.installment_amount,
            0,
            null,
            "Active",
            user_id,
            user_id,
          ],
        );
      }

      // Fetch newly generated schedules
      result = await query(sql, params);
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
    const { society_id, branch_id, schedule_id, user_id } = reqBody;

    const params = [society_id, branch_id, schedule_id];

    // Get new schedule
    const sql = `SELECT t.*,
        d.sub_ledger_id AS dps_party_id,
        d.chart_of_accounts_id AS dps_ledger_id,
        c.sub_ledger_id AS savings_party_id,
        c.chart_of_accounts_id AS savings_ledger_id
      FROM c_dps_schedules t
      JOIN c_dps_accounts d ON t.dps_account_id = d.id
      LEFT JOIN c_savings_accounts c ON d.savings_id = c.id
      WHERE t.society_id = $1
        AND t.branch_id = $2
        AND t.id = $3
        AND t.paid_amount = 0
    `;

    let result = await query(sql, params);
    const schedule = result.rows[0];
    if (!schedule) {
      return res.status(404).json({
        data: [],
        meta: {
          success: false,
          message: "Schedule not found",
        },
      });
    }

    //TODO :: check any prev installments is pending or not

    //DPS installment new collection
    const trn_date = new Date().toISOString().split("T")[0];
    const sql_installment = `UPDATE c_dps_schedules
      SET paid_amount = $1,
      paid_date = $2,
      updated_by = $3,
      updated_at = now()
      WHERE id = $4`;
    let result_installment = await query(sql_installment, [
      schedule.due_amount,
      trn_date,
      user_id,
      schedule_id,
    ]);

    // Move one installment from the member's savings ledger to the DPS ledger.
    await withTransaction((client) =>
      insertJournal(client, {
        societyId: society_id,
        branchId: branch_id,
        date: trn_date,
        journalType: "Contra",
        sourceType: "DPS Installment",
        sourceId: schedule.dps_account_id,
        narration: "DPS installment transfer",
        prefix: "JV",
        userId: user_id,
        lines: [
          {
            account_id: schedule.savings_ledger_id,
            party_id: schedule.savings_party_id,
            description: "DPS Installment Payment",
            debit: schedule.due_amount,
            credit: 0,
            line_no: 1,
          },
          {
            account_id: schedule.dps_ledger_id,
            party_id: schedule.dps_party_id,
            description: "DPS Installment Receipt",
            debit: 0,
            credit: schedule.due_amount,
            line_no: 2,
          },
        ],
      }),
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
