import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/http.js';

export const dashboardRoutes = Router();

dashboardRoutes.post(
  '/summary',
  asyncHandler(async (req, res) => {
    const { society_id, branch_id } = req.body ?? {};
    const params = [society_id, branch_id];

    const [members, branches, products, savings, dps, schedules, fdr, expenses, journals, recentMembers, recentJournals] =
      await Promise.all([
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (WHERE status = 'Active')::int AS active
            FROM b_members
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`SELECT count(*)::int AS total FROM a_branches WHERE society_id = $1`, [society_id]),
        query(`
          SELECT coalesce(product_category, 'OTHER') AS category, count(*)::int AS total
            FROM b_products
           WHERE society_id = $1
           GROUP BY 1
           ORDER BY 1`, [society_id]),
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (WHERE status = 'Active')::int AS active,
                 coalesce(sum(opening_deposit), 0) AS opening_deposits
            FROM c_savings_accounts
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (WHERE status = 'Active')::int AS active,
                 coalesce(sum(expected_maturity_amount), 0) AS expected_maturity
            FROM c_dps_accounts
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT coalesce(sum(paid_amount), 0) AS collected,
                 coalesce(sum(due_amount), 0) AS expected,
                 count(*) FILTER (
                   WHERE due_date < CURRENT_DATE AND status IN ('Pending', 'Partial')
                 )::int AS overdue
            FROM e_dps_schedules
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (WHERE status = 'Active')::int AS active,
                 coalesce(sum(principal_amount), 0) AS principal
            FROM c_fdr_accounts
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (
                   WHERE date_trunc('month', journal_date) = date_trunc('month', CURRENT_DATE)
                 )::int AS this_month,
                 coalesce(sum(total_debit), 0) AS total_amount,
                 coalesce(sum(total_debit) FILTER (
                   WHERE date_trunc('month', journal_date) = date_trunc('month', CURRENT_DATE)
                 ), 0) AS this_month_amount
            FROM d_journal_entries
           WHERE source_type = 'Expense' AND society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT count(*)::int AS total,
                 count(*) FILTER (
                   WHERE date_trunc('month', journal_date) = date_trunc('month', CURRENT_DATE)
                 )::int AS this_month
            FROM d_journal_entries
           WHERE society_id = $1 AND branch_id = $2`, params),
        query(`
          SELECT m.id, m.member_no, m.name_en, m.status, m.joining_date,
                 b.name_en AS branch_name
            FROM b_members m
            LEFT JOIN a_branches b ON b.id = m.branch_id
           WHERE m.society_id = $1 AND m.branch_id = $2
           ORDER BY m.created_at DESC`, params),
        query(`
          SELECT j.id, j.journal_no, j.journal_date, j.journal_type, j.narration,
                 j.total_debit, b.name_en AS branch_name
            FROM d_journal_entries j
            LEFT JOIN a_branches b ON b.id = j.branch_id
           WHERE j.society_id = $1 AND j.branch_id = $2
           ORDER BY j.journal_date DESC, j.journal_no DESC`, params),
      ]);

    res.json({
      data: {
        members: members.rows[0],
        branches: branches.rows[0],
        products: products.rows,
        savings: savings.rows[0],
        dps: dps.rows[0],
        schedules: schedules.rows[0],
        fdr: fdr.rows[0],
        expenses: expenses.rows[0],
        journals: journals.rows[0],
        recentMembers: recentMembers.rows,
        recentJournals: recentJournals.rows,
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);
