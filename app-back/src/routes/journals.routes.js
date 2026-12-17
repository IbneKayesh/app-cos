import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { insertJournal } from "../utils/journal.js";
import { validateBody } from "../utils/validateBody.js";
import { validateDateRange } from "../utils/dates.js";

export const journalsRoutes = Router();

async function loadEntry(client, id) {
  const entry = await client.query(
    `SELECT j.*, b.name_en AS branch_name, p.period_name, f.year_name AS financial_year_name,
            coalesce(l.line_count, 0)::int AS line_count
       FROM d_journal_entries j
       LEFT JOIN a_branches b ON b.id = j.branch_id
       LEFT JOIN b_accounting_periods p ON p.id = j.accounting_period_id
       LEFT JOIN b_financial_years f ON f.id = j.financial_year_id
       LEFT JOIN (
         SELECT journal_entry_id, count(*) AS line_count
           FROM d_journal_lines
          GROUP BY journal_entry_id
       ) l ON l.journal_entry_id = j.id
      WHERE j.id = $1`,
    [id],
  );
  if (!entry.rows[0]) throw new ApiError(404, "Journal entry not found");

  const lines = await client.query(
    `SELECT l.*, a.account_code, a.name_en AS account_name, pt.party_name
       FROM d_journal_lines l
       JOIN b_chart_of_accounts a ON a.id = l.account_id
       JOIN c_parties pt ON pt.id = l.party_id
      WHERE l.journal_entry_id = $1
      ORDER BY l.line_no`,
    [id],
  );

  return { ...entry.rows[0], lines: lines.rows };
}

journalsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};

    validateDateRange(params.from, params.to, { startLabel: "from", endLabel: "to" });

    const values = [params.society_id, params.branch_id];
    const conditions = [];

    if (params.q) {
      values.push(`%${params.q}%`);
      conditions.push(
        `(j.journal_no ILIKE $${values.length} OR j.narration ILIKE $${values.length})`,
      );
    }
    if (params.accounting_period_id) {
      values.push(params.accounting_period_id);
      conditions.push(`j.accounting_period_id = $${values.length}`);
    }
    if (params.journal_type) {
      values.push(params.journal_type);
      conditions.push(`j.journal_type = $${values.length}`);
    }
    if (params.source_type) {
      values.push(params.source_type);
      conditions.push(`j.source_type = $${values.length}`);
    }
    if (params.status) {
      values.push(params.status);
      conditions.push(`j.status = $${values.length}`);
    }
    if (params.from) {
      values.push(params.from);
      conditions.push(`j.journal_date >= $${values.length}`);
    }
    if (params.to) {
      values.push(params.to);
      conditions.push(`j.journal_date <= $${values.length}`);
    }

    const where = conditions.length ? `AND ${conditions.join(" AND ")}` : "";

    const result = await query(
      `SELECT j.*, b.name_en AS branch_name, p.period_name, f.year_name AS financial_year_name,
                coalesce(l.line_count, 0)::int AS line_count
           FROM d_journal_entries j
           LEFT JOIN a_branches b ON b.id = j.branch_id
           LEFT JOIN b_accounting_periods p ON p.id = j.accounting_period_id
           LEFT JOIN b_financial_years f ON f.id = j.financial_year_id
           LEFT JOIN (
             SELECT journal_entry_id, count(*) AS line_count
               FROM d_journal_lines
              GROUP BY journal_entry_id
           ) l ON l.journal_entry_id = j.id
          WHERE j.society_id = $1 AND j.branch_id = $2 ${where}
          ORDER BY j.journal_date DESC, j.journal_no DESC`,
      values,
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

journalsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const lines = Array.isArray(body.lines) ? body.lines : [];

    validateBody([
      "branch_id",
      "financial_year_id",
      "accounting_period_id",
      "journal_date",
      "journal_type",
      "source_type",
      "narration",
    ], body);
    if (lines.length < 2) {
      throw new ApiError(400, "A journal entry needs at least two lines");
    }

    const societyId = body.society_id || env.defaultSocietyId;
    const userId = body.created_by || body.user_id;

    const entryId = await withTransaction(async (client) => {
      const entry = await insertJournal(client, {
        societyId,
        branchId: body.branch_id,
        date: body.journal_date,
        journalType: body.journal_type,
        sourceType: body.source_type,
        sourceId: body.source_id ?? null,
        narration: body.narration,
        prefix: "JV",
        lines: lines.map((line, index) => ({
          ...line,
          line_no: line.line_no ?? index + 1,
        })),
        userId,
        status: body.status || "Active",
        financialYearId: body.financial_year_id,
        periodId: body.accounting_period_id,
        journalNo: body.journal_no || null,
        approvedBy: body.approved_by || userId,
      });
      return entry.id;
    });

    res.status(201).json({
      data: await loadEntry({ query }, entryId),
      meta: { success: true, message: "Data inserted successfully", rows: 1 },
    });
  }),
);

journalsRoutes.post(
  "/get-all-source",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const values = [];
    const conditions = [];
    if (reqBody.society_id) {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.branch_id) {
      values.push(reqBody.branch_id);
      conditions.push(`t.branch_id = $${values.length}`);
    }
    if (reqBody.source_type) {
      values.push(reqBody.source_type);
      conditions.push(`t.source_type = $${values.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name
    FROM d_journal_entries t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    ${where}
    ORDER BY t.journal_no ASC`;
    const result = await query(sql, values);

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

journalsRoutes.post(
  "/reverse",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const entryId = body.id || body.journal_entry_id;
    if (!entryId) throw new ApiError(400, "id is required");
    const date = body.date || new Date().toISOString().slice(0, 10);

    const reversed = await withTransaction(async (client) => {
      const originalResult = await client.query(
        `SELECT * FROM d_journal_entries WHERE id = $1 FOR UPDATE`,
        [entryId],
      );
      const original = originalResult.rows[0];
      if (!original) throw new ApiError(404, "Journal entry not found");
      if (original.status !== "Active") {
        throw new ApiError(400, "Only an Active journal entry can be reversed");
      }
      const linesResult = await client.query(
        `SELECT * FROM d_journal_lines WHERE journal_entry_id = $1 ORDER BY line_no`,
        [entryId],
      );
      if (!linesResult.rows.length) {
        throw new ApiError(400, "Journal entry has no lines to reverse");
      }
      const entry = await insertJournal(client, {
        societyId: original.society_id,
        branchId: original.branch_id,
        date,
        journalType: original.journal_type,
        sourceType: "Reversal",
        sourceId: original.id,
        narration: body.narration || `Reversal of ${original.journal_no}`,
        prefix: "REV",
        userId: body.user_id,
        lines: linesResult.rows.map((line) => ({
          account_id: line.account_id,
          party_id: line.party_id,
          description: `Reversal: ${line.description}`,
          debit: line.credit,
          credit: line.debit,
          line_no: line.line_no,
        })),
      });
      await client.query(
        `UPDATE d_journal_entries
            SET status = 'Inactive', updated_by = $1, updated_at = now()
          WHERE id = $2`,
        [body.user_id || env.systemUserId, entryId],
      );
      return entry;
    });

    res.status(201).json({
      data: await loadEntry({ query }, reversed.id),
      meta: {
        success: true,
        message: "Journal entry reversed successfully",
        rows: 1,
      },
    });
  }),
);

journalsRoutes.post(
  "/get-all-lines",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const values = [];
    const conditions = [];
    if (reqBody.society_id) {
      values.push(reqBody.society_id);
      conditions.push(`t.society_id = $${values.length}`);
    }
    if (reqBody.branch_id) {
      values.push(reqBody.branch_id);
      conditions.push(`t.branch_id = $${values.length}`);
    }
    if (reqBody.journal_entry_id) {
      values.push(reqBody.journal_entry_id);
      conditions.push(`t.journal_entry_id = $${values.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name,
    p.party_name, c.name_en AS chart_of_accounts_name
    FROM d_journal_lines t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    LEFT JOIN c_parties p on p.id = t.party_id
    LEFT JOIN b_chart_of_accounts c on c.id = t.account_id
    ${where}
    ORDER BY t.line_no ASC`;
    const result = await query(sql, values);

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
