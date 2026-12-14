import { Router } from "express";
import { query } from "../config/db.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { nextNumber } from "../utils/numbers.js";

export const employeeAccountsRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_id",
  "product_id",
  "chart_of_accounts_id",
  "opening_date",
  "status",
  "user_id",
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

employeeAccountsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name,
    m.name_en AS member_name, p.name_en AS product_name, c.name_en AS chart_of_accounts_name
      FROM c_employee_accounts t
      LEFT JOIN a_societies s ON s.id = t.society_id
      LEFT JOIN a_branches b ON b.id = t.branch_id
      LEFT JOIN c_members m ON m.id = t.member_id
      LEFT JOIN a_products p ON p.id = t.product_id
      LEFT JOIN b_chart_of_accounts c ON c.id = t.chart_of_accounts_id
      WHERE t.society_id = $1
      AND t.branch_id = $2
      ORDER BY t.employee_account_no ASC`;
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

employeeAccountsRoutes.post(
  "/get-all-employee-counter",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, user_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.chart_of_accounts_id, t.sub_ledger_id, t.employee_account_no, m.name_en AS member_name
      FROM c_employee_accounts t
      LEFT JOIN c_members m ON m.id = t.member_id
      WHERE t.society_id = $1
      AND t.branch_id = $2
      ORDER BY t.employee_account_no ASC`;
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


employeeAccountsRoutes.post(
  "/get-my-employee-counter",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, user_id } = reqBody;
    const params = [society_id, branch_id, user_id];

    const sql = `SELECT t.chart_of_accounts_id, t.sub_ledger_id, t.employee_account_no, m.name_en AS member_name
      FROM c_employee_accounts t
      LEFT JOIN c_members m ON m.id = t.member_id
      WHERE t.society_id = $1
      AND t.branch_id = $2
      AND t.member_id = $3
      ORDER BY t.employee_account_no ASC`;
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

employeeAccountsRoutes.post(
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
      employee_account_no,
      opening_date,
      closing_date,
      status,
      user_id,
    } = reqBody;

    let new_code;
    if (!employee_account_no) {
      new_code = await nextNumber(query, {
        table: "c_employee_accounts",
        column: "employee_account_no",
        prefix: "ECN",
        pad: 3,
        societyId: society_id,
      });
    }

    const result = await query(
      `INSERT INTO c_employee_accounts (society_id, branch_id, member_id, product_id, chart_of_accounts_id, sub_ledger_id,
          employee_account_no, opening_date, closing_date, status, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        society_id,
        branch_id,
        member_id,
        product_id,
        chart_of_accounts_id,
        sub_ledger_id,
        employee_account_no || new_code,
        opening_date,
        closing_date,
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
        "Employee Account",
        new_code,
        new_code + " - " + "Employee Account",
        "Active",
        user_id,
        user_id,
      ],
    );

    const accountResult = await query(
      `UPDATE c_employee_accounts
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

employeeAccountsRoutes.post(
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
      branch_code,
      name_en,
      name_bn,
      manager_id,
      phone,
      email,
      address_en,
      address_bn,
      opening_date,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE a_branches
          SET society_id = $1,
              branch_code = $2,
              name_en = $3,
              name_bn = $4,
              manager_id = $5,
              phone = $6,
              email = $7,
              address_en = $8,
              address_bn = $9,
              opening_date = $10,
              status = $11,
              updated_by = $12,
              updated_at = now()
        WHERE id = $13
        RETURNING id`,
      [
        society_id,
        branch_code,
        name_en,
        name_bn,
        manager_id,
        phone,
        email,
        address_en,
        address_bn,
        opening_date,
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

employeeAccountsRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;

    const result = await query(
      `DELETE FROM c_employee_accounts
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
