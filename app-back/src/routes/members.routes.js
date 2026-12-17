import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { validateBody } from "../utils/validateBody.js";
import { nextNumber } from "../utils/numbers.js";
import { createApprovalRequest } from "../utils/approvals.js";

export const membersRoutes = Router();

const REQUIRED = [
  "society_id",
  "branch_id",
  "member_group",
  "member_role",
  "login_password",
  "name_en",
  "gender",
  "joining_date",
  "status",
];

membersRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name
    FROM b_members t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    WHERE s.id = $1
    AND b.id = $2
    ORDER BY t.member_no ASC`;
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

membersRoutes.post(
  "/get-members-group",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, group_id } = reqBody;
    const params = [society_id, branch_id, group_id];

    const sql = `SELECT t.*
    FROM b_members t
    WHERE t.society_id = $1
    AND t.branch_id = $2
    AND t.member_group = $3
    AND t.status = 'Active'
    ORDER BY t.member_no ASC`;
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

membersRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);

    const {
      society_id,
      branch_id,
      member_no,
      member_group,
      member_role,
      login_password,
      name_en,
      name_bn,
      father_name,
      mother_name,
      spouse_name,
      gender,
      date_of_birth,
      nid_number,
      birth_certificate_no,
      phone,
      email,
      occupation,
      present_address,
      permanent_address,
      photo_path,
      joining_date,
      share_count,
      status,
      user_id,
    } = reqBody;

    let new_code;
    if (!member_no) {
      new_code = await nextNumber(query, {
        table: "b_members",
        column: "member_no",
        prefix: member_group.substring(0, 3).toUpperCase(),
        pad: 5,
        societyId: society_id,
      });
    }

    const pendingStatus = "Pending";
    const finalMemberNo = member_no || new_code;

    const newData = await withTransaction(async (client) => {
      const inserted = await client.query(
        `INSERT INTO b_members (society_id, branch_id, member_no, member_group, member_role, login_password,
            name_en, name_bn, father_name, mother_name, spouse_name, gender,
            date_of_birth, nid_number, birth_certificate_no, phone, email, occupation,
            present_address, permanent_address, photo_path, joining_date, share_count, status,
            created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18,
          $19, $20, $21, $22, $23, $24,
          $25, $26)
         RETURNING id`,
        [
          society_id,
          branch_id,
          finalMemberNo,
          member_group,
          member_role,
          login_password,
          name_en,
          name_bn,
          father_name,
          mother_name,
          spouse_name,
          gender,
          date_of_birth,
          nid_number,
          birth_certificate_no,
          phone,
          email,
          occupation,
          present_address,
          permanent_address,
          photo_path,
          joining_date,
          share_count || 0,
          pendingStatus,
          user_id,
          user_id,
        ],
      );
      const memberId = inserted.rows[0].id;
      const address = String(present_address || finalMemberNo || "").slice(
        0,
        30,
      );

      await client.query(
        `INSERT INTO c_parties
       (society_id, branch_id, chart_of_accounts_id, account_id, source_type,
        party_name, party_date, party_address, status, created_by, updated_by)
     VALUES ($1,$2,NULL,$3,$4,$5,$6,$7,$8,$9,$9)`,
        [
          society_id,
          branch_id,
          memberId,
          member_group,
          String(name_en).slice(0, 50),
          joining_date,
          address || null,
          pendingStatus,
          user_id,
        ],
      );

      const approval = await createApprovalRequest(client, {
        societyId: society_id,
        branchId: branch_id,
        entityType: member_group,
        action: "Create",
        entityId: memberId,
        title: `New ${member_group}: ${name_en}`,
        payload: {
          member_id: memberId,
          member_no: finalMemberNo,
          name_en,
          member_group,
        },
        userId: user_id,
      });

      return { memberId, approval };
    });

    res.json({
      data: {
        id: newData.memberId,
        approval_id: newData.approval.id,
        request_no: newData.approval.request_no,
        status: "Pending",
      },
      meta: {
        success: true,
        message: "",

        message: `${finalMemberNo} Submitted for approval`,
        rows: 1,
      },
    });
  }),
);

membersRoutes.post(
  "/update",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const isValid = validateBody(REQUIRED, reqBody);

    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const {
      society_id,
      branch_id,
      member_no,
      member_group,
      member_role,
      login_password,
      name_en,
      name_bn,
      father_name,
      mother_name,
      spouse_name,
      gender,
      date_of_birth,
      nid_number,
      birth_certificate_no,
      phone,
      email,
      occupation,
      present_address,
      permanent_address,
      photo_path,
      joining_date,
      share_count,
      status,
      user_id,
    } = reqBody;

    const result = await query(
      `UPDATE b_members
          SET member_role = $1,
              name_en = $2,
              name_bn = $3,
              father_name = $4,
              mother_name = $5,
              spouse_name = $6,
              gender = $7,
              date_of_birth = $8,
              nid_number = $9,
              birth_certificate_no = $10,
              phone = $11,
              email = $12,
              occupation = $13,
              present_address = $14,
              permanent_address = $15,
              photo_path = $16,
              joining_date = $17,
              share_count = $18,
              status = $19,
              updated_by = $20,
              updated_at = now()
        WHERE id = $21
        RETURNING id`,
      [
        member_role,
        name_en,
        name_bn,
        father_name,
        mother_name,
        spouse_name,
        gender,
        date_of_birth,
        nid_number,
        birth_certificate_no,
        phone,
        email,
        occupation,
        present_address,
        permanent_address,
        photo_path,
        joining_date,
        share_count,
        status,
        user_id,
        id,
      ],
    );

    if (!result.rows[0]) throw new ApiError(404, "Record not found");

    await query(
      `UPDATE c_parties
          SET party_name = $1,
              status = $2,
              updated_by = $3,
              updated_at = now()
        WHERE account_id = $4
          AND source_type IN ('Member', 'Employees')`,
      [String(name_en).slice(0, 50), status, user_id, id],
    );

    res.json({
      data: { id: result.rows[0].id },
      meta: {
        success: true,
        message: `${member_no} updated successfully`,
        rows: result.rows.length,
      },
    });
  }),
);

membersRoutes.post(
  "/delete",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { id } = reqBody;
    if (!id) throw new ApiError(400, "id is required");

    const result = await query(
      `DELETE FROM b_members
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

membersRoutes.post(
  "/profile",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");

    const memberResult = await query(
      `SELECT m.*, b.name_en AS branch_name, s.name_en AS society_name, s.currency_code
    FROM b_members m
    JOIN a_societies s ON s.id = m.society_id
    LEFT JOIN a_branches b ON b.id = m.branch_id
   WHERE m.id = $1`,
      [id],
    );
    const member = memberResult.rows[0];
    if (!member) throw new ApiError(404, "Member not found");

    const [savings, dps, fdr, loans, accounts, groups] = await Promise.all([
      query(
        `SELECT s.*, p.name_en AS product_name
    FROM c_savings_accounts s
 LEFT JOIN b_products p ON p.id = s.product_id
   WHERE s.member_id = $1
   ORDER BY s.savings_account_no`,
        [id],
      ),
      query(
        `SELECT d.*, d.dps_account_no, d.start_date, p.name_en AS product_name
    FROM c_dps_accounts d
    JOIN b_members ma ON ma.id = d.member_id
 LEFT JOIN b_products p ON p.id = d.product_id
   WHERE d.member_id = $1
   ORDER BY d.dps_account_no`,
        [id],
      ),
      query(
        `SELECT f.*, f.fdr_account_no, f.start_date, p.name_en AS product_name
    FROM c_fdr_accounts f
    JOIN b_members ma ON ma.id = f.member_id
 LEFT JOIN b_products p ON p.id = f.product_id
   WHERE f.member_id = $1
   ORDER BY f.fdr_account_no`,
        [id],
      ),
      query(
        `SELECT l.*, l.loan_account_no, p.name_en AS product_name
    FROM c_loan_accounts l
 LEFT JOIN b_products p ON p.id = l.product_id
   WHERE l.member_id = $1
   ORDER BY l.loan_account_no`,
        [id],
      ),
      query(`SELECT id FROM b_members WHERE id = $1`, [id]),
      query(
        `SELECT gm.id AS membership_id, gm.group_id, gm.joined_date,
         gm.status AS membership_status,
         g.group_no, g.group_name, g.share_value, g.member_limit,
         g.start_date, g.status AS group_status,
         coalesce(mc.member_count, 0)::int AS member_count,
         coalesce(cd.collected_months, 0)::int AS collected_months,
         coalesce(md.total_deposited, 0) AS total_deposited,
         CASE WHEN p.cycle_month IS NULL THEN NULL
              ELSE 'M' || p.cycle_month END AS won_month
    FROM h_member_group_members gm
    JOIN h_member_groups g ON g.id = gm.group_id
 LEFT JOIN h_member_group_payouts p
         ON p.group_id = gm.group_id AND p.winner_member_id = gm.member_id
 LEFT JOIN (
   SELECT group_id, count(*) AS member_count
     FROM h_member_group_members
    WHERE status = 'Active'
    GROUP BY group_id
 ) mc ON mc.group_id = g.id
 LEFT JOIN (
   SELECT group_id, count(DISTINCT cycle_month) AS collected_months
     FROM h_member_group_deposits
    GROUP BY group_id
 ) cd ON cd.group_id = g.id
 LEFT JOIN (
   SELECT group_id, member_id, sum(amount) AS total_deposited
     FROM h_member_group_deposits
    GROUP BY group_id, member_id
 ) md ON md.group_id = g.id AND md.member_id = gm.member_id
   WHERE gm.member_id = $1
   ORDER BY g.group_no`,
        [id],
      ),
    ]);

    const sourceIds = [
      ...accounts.rows.map((row) => row.id),
      ...savings.rows.map((row) => row.id),
      ...dps.rows.map((row) => row.id),
      ...fdr.rows.map((row) => row.id),
      ...loans.rows.map((row) => row.id),
    ];

    // Journals are linked to a member either through the source record
    // (savings/DPS/member account id stored in source_id) or through a party
    // carrying the member's name.
    const journals = await query(
      `
      SELECT DISTINCT j.id, j.journal_no, j.journal_date, j.journal_type,
             j.source_type, j.narration, j.total_debit, j.total_credit, j.status,
             b.name_en AS branch_name
        FROM d_journal_entries j
     LEFT JOIN d_journal_lines l ON l.journal_entry_id = j.id
     LEFT JOIN c_parties p ON p.id = l.party_id
     LEFT JOIN a_branches b ON b.id = j.branch_id
       WHERE j.society_id = $2
         AND (
           j.source_id = ANY($1::uuid[])
           OR (p.source_type = 'Member Accounts' AND p.party_name = $3)
         )
       ORDER BY j.journal_date DESC, j.journal_no DESC
    `,
      [sourceIds, member.society_id, member.name_en],
    );

    res.json({
      data: {
        member,
        savings: savings.rows,
        dps: dps.rows,
        fdr: fdr.rows,
        loans: loans.rows,
        groups: groups.rows,
        //journals: [],
        journals: journals.rows,
      },
      meta: { success: true, message: "Data retrieved successfully", rows: 1 },
    });
  }),
);
