import { Router } from "express";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";

export const partiesRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "chart_of_accounts_id",
  "account_id",
  "source_type",
  "party_name",
  "party_address",
  "current_balance",
  "minimum_balance",
  "maximum_balance",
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

partiesRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, c.name_en AS chart_of_accounts_name,
    b.name_en AS branch_name
      FROM b_parties t
      LEFT JOIN a_chart_of_accounts c ON c.id = t.chart_of_accounts_id
      LEFT JOIN a_branches b ON b.id = t.branch_id
      WHERE t.society_id = $1
      AND t.branch_id = $2
      ORDER BY t.source_type ASC`;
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

partiesRoutes.post(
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
      chart_of_accounts_id,
      account_id,
      source_type,
      party_name,
      party_date,
      party_address,
      current_balance,
      minimum_balance,
      maximum_balance,
      status,
      user_id,
    } = reqBody;

    const sql = `SELECT *
    FROM b_parties c
    WHERE c.society_id = $1
    AND c.branch_id = $2
    AND c.account_id = $3
    AND c.source_type = $4`;

    const partyResult = await query(sql, [
      society_id,
      branch_id,
      account_id,
      source_type,
    ]);
    //console.log("partyResult", partyResult);
    //console.log("partyResult.rws", partyResult.rows);
    //return;
    if (partyResult.rows[0]) throw new ApiError(404, "Record already exists");

    const result = await query(
      `INSERT INTO b_parties (society_id, branch_id, chart_of_accounts_id, account_id, source_type, party_name,
            party_date, party_address, current_balance, minimum_balance, maximum_balance, status,
            created_by, updated_by)
      VALUES ($1, $2, $3, $4, $5, $6,
        now(), $7, $8, $9, $10, $11, $12,
        $13)
        RETURNING id`,
      [
        society_id,
        branch_id,
        chart_of_accounts_id,
        account_id,
        source_type,
        party_name,
        party_address,
        current_balance,
        minimum_balance,
        maximum_balance,
        "Active",
        user_id,
        user_id,
      ],
    );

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
    //console.log("accountResult.rws", accountResult.rows);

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

partiesRoutes.post(
  "/get-cash-bank",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, t.id AS sub_ledger_id, m.name_en AS member_name,
    c.name_en AS chart_of_accounts_name
    FROM b_parties t
    LEFT JOIN c_members m on t.account_id = m.id
    LEFT JOIN a_chart_of_accounts c on t.chart_of_accounts_id = c.id
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.source_type IN ('Bank','Cash')
    AND t.status = 'Active'
    ORDER BY t.party_name ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

partiesRoutes.post(
  "/get-employees",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, t.id AS sub_ledger_id, m.name_en AS member_name,
    c.name_en AS chart_of_accounts_name
    FROM b_parties t
    LEFT JOIN c_members m on t.account_id = m.id
    LEFT JOIN a_chart_of_accounts c on t.chart_of_accounts_id = c.id
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.source_type IN ('Employees')
    AND t.status = 'Active'
    ORDER BY t.party_name ASC`;
    const result = await query(sql, params);

    const rows = result.rows.map((row) => {
      const clean = { ...row };
      delete clean.login_password;
      return clean;
    });

    res.json({
      data: rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);

partiesRoutes.post(
  "/get-savings-account",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, t.id AS sub_ledger_id, m.name_en AS member_name,
    c.name_en AS chart_of_accounts_name
    FROM b_parties t
    LEFT JOIN c_savings_accounts s on t.account_id = s.id
    LEFT JOIN c_members m on s.member_id = m.id
    LEFT JOIN a_chart_of_accounts c on t.chart_of_accounts_id = c.id
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.source_type IN ('Savings Account')
    AND t.status = 'Active'
    ORDER BY t.party_name ASC`;
    const result = await query(sql, params);

    // const rows = result.rows.map((row) => {
    //   const clean = { ...row };
    //   delete clean.login_password;
    //   return clean;
    // });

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
