import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const memberProfileRouter = Router();

const MEMBER_SQL = `
  SELECT m.id, m.society_id, m.branch_id, m.member_no, m.member_group,
         m.member_role, m.name_en, m.name_bn, m.father_name, m.mother_name,
         m.spouse_name, m.gender, m.date_of_birth, m.nid_number,
         m.birth_certificate_no, m.phone, m.email, m.occupation,
         m.present_address, m.permanent_address, m.photo_path,
         m.joining_date, m.share_count, m.status,
         b.name_en AS branch_name, s.name_en AS society_name, s.currency_code
    FROM c_members m
    JOIN a_societies s ON s.id = m.society_id
LEFT JOIN a_branches b ON b.id = m.branch_id
   WHERE m.id = $1
`;

const SAVINGS_SQL = `
  SELECT s.*, ma.account_no, ma.opening_date, p.name_en AS product_name
    FROM c_savings_accounts s
    JOIN c_member_accounts ma ON ma.id = s.member_account_id
 LEFT JOIN c_products p ON p.id = ma.product_id
   WHERE ma.member_id = $1
   ORDER BY ma.account_no
`;

const DPS_SQL = `
  SELECT d.*, ma.account_no, ma.opening_date, p.name_en AS product_name
    FROM c_dps_accounts d
    JOIN c_member_accounts ma ON ma.id = d.member_account_id
 LEFT JOIN c_products p ON p.id = ma.product_id
   WHERE ma.member_id = $1
   ORDER BY ma.account_no
`;

const ACCOUNTS_SQL = `
  SELECT id FROM c_member_accounts WHERE member_id = $1
`;

/**
 * Journals are linked to a member either through the source record
 * (savings/DPS/member account id stored in source_id) or through a party
 * carrying the member's name.
 */
const JOURNALS_SQL = `
  SELECT DISTINCT j.id, j.journal_no, j.journal_date, j.journal_type,
         j.source_type, j.narration, j.total_debit, j.total_credit, j.status,
         b.name_en AS branch_name
    FROM b_journal_entries j
 LEFT JOIN b_journal_lines l ON l.journal_entry_id = j.id
 LEFT JOIN b_parties p ON p.id = l.party_id
 LEFT JOIN a_branches b ON b.id = j.branch_id
   WHERE j.society_id = $2
     AND (
       j.source_id = ANY($1::uuid[])
       OR (p.source_type = 'Member Accounts' AND p.party_name = $3)
     )
   ORDER BY j.journal_date DESC, j.journal_no DESC
`;

memberProfileRouter.post(
  '/profile',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');

    const memberResult = await query(MEMBER_SQL, [id]);
    const member = memberResult.rows[0];
    if (!member) throw new ApiError(404, 'Member not found');

    const [savings, dps, accounts] = await Promise.all([
      query(SAVINGS_SQL, [id]),
      query(DPS_SQL, [id]),
      query(ACCOUNTS_SQL, [id]),
    ]);

    const sourceIds = [
      ...accounts.rows.map((row) => row.id),
      ...savings.rows.map((row) => row.id),
      ...dps.rows.map((row) => row.id),
    ];

    const journals = await query(JOURNALS_SQL, [
      sourceIds,
      member.society_id,
      member.name_en,
    ]);

    res.json({
      data: {
        member,
        savings: savings.rows,
        dps: dps.rows,
        journals: journals.rows,
      },
    });
  }),
);
