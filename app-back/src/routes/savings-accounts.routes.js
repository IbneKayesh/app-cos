import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const savingsAccountsRoutes = Router();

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

savingsAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, b.name_en AS branch_name, m.name_en AS member_name, c.name_en AS chart_of_accounts_name
      FROM c_savings_accounts t
      LEFT JOIN a_branches b ON b.id = t.branch_id
      LEFT JOIN c_members m ON m.id = t.member_id
      LEFT JOIN b_chart_of_accounts c ON c.id = t.chart_of_accounts_id
     WHERE t.society_id = $1
     AND t.branch_id = $2
    ORDER BY t.savings_account_no ASC`;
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


savingsAccountsRoutes.post(
  "/get-all-savings-trn",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.chart_of_accounts_id, t.sub_ledger_id, t.savings_account_no, m.name_en AS member_name
      FROM c_savings_accounts t
      LEFT JOIN c_members m ON m.id = t.member_id
     WHERE t.society_id = $1
     AND t.branch_id = $2
    ORDER BY t.savings_account_no ASC`;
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

savingsAccountsRoutes.post(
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
      branch_id,
      member_id,
      product_id,
      chart_of_accounts_id,
      sub_ledger_id,
      savings_account_no,
      opening_date,
      closing_date,
      minimum_balance,
      opening_deposit,
      withdrawal_limit,
      profit_rate,
      profit_calculation_method,
      last_profit_calculation_date,
      status,
      user_id,
    } = reqBody;

    const numbers = [
      "minimum_balance",
      "opening_deposit",
      "profit_rate",
      "withdrawal_limit",
    ];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    const sql = `SELECT *
        FROM c_savings_accounts c
        WHERE c.society_id = $1
        AND c.branch_id = $2
        AND c.member_id = $3`;

    const isExists = await query(sql, [society_id, branch_id, member_id]);
    if (isExists.rows[0])
      throw new ApiError(404, "Saving Accounts is already exists");

    let new_code;
    if (!savings_account_no) {
      new_code = await nextNumber(query, {
        table: "c_savings_accounts",
        column: "savings_account_no",
        prefix: "SAV",
        pad: 6,
        societyId: society_id,
      });
    }

    const result = await query(
      `INSERT INTO c_savings_accounts (society_id, branch_id, member_id, product_id, chart_of_accounts_id, sub_ledger_id,
            savings_account_no, opening_date, closing_date, minimum_balance, opening_deposit, withdrawal_limit,
            profit_rate, profit_calculation_method, last_profit_calculation_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12,
            $13, $14, $15, $16, $17, $18)
       RETURNING id`,
      [
        society_id,
        branch_id,
        member_id,
        product_id,
        chart_of_accounts_id,
        sub_ledger_id,
        savings_account_no || new_code,
        opening_date,
        closing_date,
        minimum_balance,
        opening_deposit,
        withdrawal_limit,
        profit_rate,
        profit_calculation_method,
        last_profit_calculation_date,
        status,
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
        "Savings Account",
        new_code,
        new_code + " - " + "Savings Account",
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
      [result_party.rows[0].id, user_id, result.rows[0].id],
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

savingsAccountsRoutes.post(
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
      branch_id,
      member_id,
      product_id,
      chart_of_accounts_id,
      sub_ledger_id,
      savings_account_no,
      opening_date,
      closing_date,
      minimum_balance,
      opening_deposit,
      withdrawal_limit,
      profit_rate,
      profit_calculation_method,
      last_profit_calculation_date,
      status,
      user_id,
    } = reqBody;

    const numbers = [
      "minimum_balance",
      "opening_deposit",
      "profit_rate",
      "withdrawal_limit",
    ];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    const result = await query(
      `UPDATE c_savings_accounts
          SET opening_date = $1,
              closing_date = $2,
              minimum_balance = $3,
              opening_deposit = $4,
              withdrawal_limit = $5,
              profit_rate = $6,
              profit_calculation_method = $7,
              last_profit_calculation_date = $8,
              status = $9,
              updated_by = $10,
              updated_at = now()
        WHERE id = $11
        RETURNING id`,
      [
        opening_date,
        closing_date,
        minimum_balance,
        opening_deposit,
        withdrawal_limit,
        profit_rate,
        profit_calculation_method,
        last_profit_calculation_date,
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

savingsAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const result = await query(
      `DELETE FROM c_savings_accounts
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
