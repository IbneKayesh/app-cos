import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";
import { assertValidDate, validateDateRange } from "../utils/dates.js";
import { createApprovalRequest } from "../utils/approvals.js";
import { validateBody, validateBodyId } from "../utils/validateBody.js";

export const savingsAccountsRoutes = Router();

const REQUIRED = [
  "bank_id",
  "member_id",
  "chart_account_id",
  "account_no",
  "account_name",
  "opening_date",
  "minimum_balance",
  "status",
];

savingsAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { user_id } = reqBody;
    const params = [];
    const sql = `SELECT t.*, b.bank_name, m.member_no, m.member_name, c.chart_account_no, c.chart_account_name
      FROM b_savings_account t
      LEFT JOIN a_bank b ON b.id = t.bank_id
      LEFT JOIN a_member m ON m.id = t.member_id
      LEFT JOIN a_chart_account c ON c.id = t.chart_account_id
    ORDER BY t.account_no ASC`;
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
  "/get-all-savings-account",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, member_id } = reqBody;
    const params = [society_id, branch_id, member_id];
    const sql = `SELECT t.*
      FROM c_savings_accounts t
     WHERE t.society_id = $1
     AND t.branch_id = $2
     AND t.member_id = $3
     AND t.status = 'Active'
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

//TODO :: check same member can not have multiple one more
//ACTION :: checking before CREATE AND UPDATE

savingsAccountsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);
    const {
      bank_id,
      member_id,
      chart_account_id,
      party_ledger_id,
      account_no,
      account_name,
      opening_date,
      closing_date,
      minimum_balance,
      status,
      user_id,
    } = reqBody;

    validateDateRange(opening_date, closing_date, {
      startLabel: "opening_date",
      endLabel: "closing_date",
    });

    const numbers = ["minimum_balance"];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    //ACTION :: allow 1 savings account per member
    const sql = `SELECT *
        FROM b_savings_account c
        WHERE c.bank_id = $1
        AND c.member_id = $2`;

    const isExists = await query(sql, [bank_id, member_id]);
    if (isExists.rows[0])
      throw new ApiError(404, "Saving Accounts is already exists");

    const result = await query(
      `INSERT INTO b_savings_account (bank_id, member_id, chart_account_id, party_ledger_id, account_no, account_name,
            opening_date, closing_date, minimum_balance, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        bank_id,
        member_id,
        chart_account_id,
        party_ledger_id,
        account_no,
        account_name,
        opening_date,
        closing_date,
        minimum_balance,
        "Active",
        user_id,
        user_id,
      ],
    );

    const result_party = await query(
      `INSERT INTO b_party_ledger (chart_account_id, account_id, source_type, party_name, party_date, party_address,
            status, created_by, updated_by)
      VALUES ($1, $2, $3, $4, now(), $5,
          $6, $7, $8)
        RETURNING id`,
      [
        chart_account_id,
        result.rows[0].id,
        "Savings",
        account_name,
        account_no + " - " + account_name,
        "Active",
        user_id,
        user_id,
      ],
    );

    await query(
      `UPDATE b_savings_account
          SET party_ledger_id = $1,
              updated_by = $2,
              updated_at = now()
        WHERE id = $3
        RETURNING id`,
      [result_party.rows[0].id, user_id, result.rows[0].id],
    );

    res.json({
      data: {
        id: result.rows[0].id,
      },
      meta: {
        success: true,
        message: `${account_no} savings account created`,
        rows: 1,
      },
    });
  }),
);

savingsAccountsRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    validateBody(REQUIRED, reqBody);
    validateBodyId(reqBody);

    const {
      id,
      bank_id,
      member_id,
      chart_account_id,
      party_ledger_id,
      account_no,
      account_name,
      opening_date,
      closing_date,
      minimum_balance,
      status,
      user_id,
    } = reqBody;

    validateDateRange(opening_date, closing_date, {
      startLabel: "opening_date",
      endLabel: "closing_date",
    });

    const numbers = ["minimum_balance"];
    for (const column of numbers) {
      if (Number(reqBody[column]) < 0)
        throw new ApiError(400, `${column} cannot be negative`);
    }

    const result = await query(
      `UPDATE b_savings_account
          SET account_no = $1,
              account_name = $2,
              opening_date = $3,
              closing_date = $4,
              minimum_balance = $5,
              status = $6,
              updated_by = $7,
              updated_at = now()
        WHERE id = $8
        RETURNING id`,
      [
        account_no,
        account_name,
        opening_date,
        closing_date,
        minimum_balance,
        status,
        user_id,
        id,
      ],
    );

    const result_party = await query(
      `UPDATE b_party_ledger
          SET party_name = $1,
              party_date = $2,
              party_address = $3,
              status = $4,
              updated_by = $5,              
              updated_at = now()
        WHERE account_id = $6
        RETURNING id`,
      [
        account_name,
        opening_date,
        account_no + " - " + account_name,
        status,
        user_id,
        id,
      ],
    );

    if (!result.rows[0]) throw new ApiError(404, "Record not found");
    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: `${account_no} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

savingsAccountsRoutes.post(
  "/close",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    validateBodyId(req.body);
    const closingDate = assertValidDate(
      body.closing_date || new Date().toISOString().slice(0, 10),
      "closing_date",
    );
    const found = await query(
      `SELECT * FROM c_savings_accounts WHERE id = $1`,
      [id],
    );
    const account = found.rows[0];
    if (!account) throw new ApiError(404, "Savings account not found");
    if (!["Active", "Inactive"].includes(account.status)) {
      throw new ApiError(
        400,
        `A ${String(account.status).toLowerCase()} savings account cannot be closed`,
      );
    }

    const approval = await withTransaction((client) =>
      createApprovalRequest(client, {
        societyId: account.society_id,
        branchId: account.branch_id,
        entityType: "Savings Account",
        action: "Close",
        entityId: id,
        title: `Close savings account: ${account.savings_account_no}`,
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
      meta: {
        success: true,
        message: "Closing request submitted for approval",
        rows: 1,
      },
    });
  }),
);

savingsAccountsRoutes.post(
  "/delete-test",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    validateBodyId(req.body);

    const result = await query(
      `DELETE FROM c_savings_accounts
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
