import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const savingsTransactionsRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_id",
  "product_id",
  "opening_date",
  "minimum_balance",
  "opening_deposit",
  "withdrawal_limit",
  "profit_rate",
  "profit_calculation_method",
  "last_profit_calculation_date",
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

/** Finds the financial year and accounting period that cover a date. */
export async function findPeriodForDate(client, date) {
  const year = await client(
    `SELECT id FROM b_financial_years
      WHERE $1 BETWEEN start_date AND end_date
      ORDER BY start_date DESC LIMIT 1`,
    [date],
  );
  const period = await client(
    `SELECT id FROM b_accounting_periods
      WHERE $1 BETWEEN start_date AND end_date
      ORDER BY start_date DESC LIMIT 1`,
    [date],
  );

  if (!year.rows[0] || !period.rows[0]) {
    throw new ApiError(
      400,
      `No financial year and accounting period cover ${date}. Create them first.`,
    );
  }
  return { financialYearId: year.rows[0].id, periodId: period.rows[0].id };
}

savingsTransactionsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    // console.log("reqBody", reqBody);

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
      society_id,
      branch_id,
      transaction_type,
      party_id_a,
      account_id_a,
      party_id_b,
      account_id_b,
      trn_amount,
      trn_date,
      trn_narration,
      user_id,
    } = reqBody;

    const numbers = ["trn_amount"];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    const { financialYearId, periodId } = await findPeriodForDate(
      query,
      trn_date,
    );
    const journalNo = await nextNumber(query, {
      table: "b_journal_entries",
      column: "journal_no",
      prefix: "JV",
      pad: 4,
      society_id,
      date: trn_date,
      filterColumn: "journal_date",
      filterValue: trn_date,
      includeDate: true,
    });
    const journalType =
      transaction_type === "Collection" ? "Receipt" : "Payment";
    const entry_header = await query(
      `INSERT INTO b_journal_entries
       (society_id, branch_id, financial_year_id, accounting_period_id, journal_no, journal_date,
        journal_type, source_type, source_id, narration, total_debit, total_credit,
        status, created_by, updated_by, approved_by)
     VALUES ($1,$2,$3,$4,$5,$6,
      $7,$8,$9,$10,$11,$12,
      $13,$14,$14,$14)
     RETURNING id`,
      [
        society_id,
        branch_id,
        financialYearId,
        periodId,
        journalNo,
        trn_date,
        journalType,
        "Savings",
        party_id_a,
        trn_narration,
        trn_amount,
        trn_amount,
        "Active",
        user_id,
      ],
    );
    const journal_entry_id = entry_header.rows[0].id;

    await query(
      `INSERT INTO b_journal_lines
         (society_id, branch_id, journal_entry_id, account_id, party_id,
          description, debit, credit, line_no, status, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11)`,
      [
        society_id,
        branch_id,
        journal_entry_id,
        account_id_a,
        party_id_a,
        transaction_type === "Collection" ? "Collection" : "Withdrawal",
        transaction_type === "Collection" ? 0 : trn_amount,
        transaction_type === "Collection" ? trn_amount : 0,
        1,
        "Active",
        user_id,
      ],
    );

    await query(
      `INSERT INTO b_journal_lines
         (society_id, branch_id, journal_entry_id, account_id, party_id,
          description, debit, credit, line_no, status, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11)`,
      [
        society_id,
        branch_id,
        journal_entry_id,
        account_id_b,
        party_id_b,
        transaction_type === "Collection" ? "Collection" : "Withdrawal",
        transaction_type === "Collection" ? trn_amount : 0,
        transaction_type === "Collection" ? 0 : trn_amount,
        2,
        "Active",
        user_id,
      ],
    );

    res.json({
      data: { id: journal_entry_id },
      meta: {
        success: true,
        message: "Data insert successfully",
        rows: entry_header.rows.length,
      },
    });
  }),
);
