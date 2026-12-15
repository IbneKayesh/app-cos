import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { insertJournal } from "../utils/journal.js";

export const journalsRoutes = Router();

async function loadEntry(client, id) {
  const entry = await client.query(
    `SELECT j.*, b.name_en AS branch_name, p.period_name, f.year_name AS financial_year_name,
            (SELECT count(*) FROM b_journal_lines l WHERE l.journal_entry_id = j.id)::int AS line_count
       FROM b_journal_entries j
       LEFT JOIN a_branches b ON b.id = j.branch_id
       LEFT JOIN a_accounting_periods p ON p.id = j.accounting_period_id
       LEFT JOIN a_financial_years f ON f.id = j.financial_year_id
      WHERE j.id = $1`,
    [id],
  );
  if (!entry.rows[0]) throw new ApiError(404, "Journal entry not found");

  const lines = await client.query(
    `SELECT l.*, a.account_code, a.name_en AS account_name, pt.party_name
       FROM b_journal_lines l
       JOIN a_chart_of_accounts a ON a.id = l.account_id
       JOIN b_parties pt ON pt.id = l.party_id
      WHERE l.journal_entry_id = $1
      ORDER BY l.line_no`,
    [id],
  );

  return { ...entry.rows[0], lines: lines.rows };
}

const getAllHandler = asyncHandler(async (req, res) => {
  const params = req.body ?? {};
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(params.limit) || 20));
  const offset = (page - 1) * limit;

  const values = [];
  const conditions = [];

  if (params.q) {
    values.push(`%${params.q}%`);
    conditions.push(
      `(j.journal_no ILIKE $${values.length} OR j.narration ILIKE $${values.length})`,
    );
  }
  if (params.branch_id) {
    values.push(params.branch_id);
    conditions.push(`j.branch_id = $${values.length}`);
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

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await query(
    `SELECT j.*, b.name_en AS branch_name, p.period_name, f.year_name AS financial_year_name,
              (SELECT count(*) FROM b_journal_lines l WHERE l.journal_entry_id = j.id)::int AS line_count,
              count(*) OVER() AS __total
         FROM b_journal_entries j
         LEFT JOIN a_branches b ON b.id = j.branch_id
         LEFT JOIN a_accounting_periods p ON p.id = j.accounting_period_id
         LEFT JOIN a_financial_years f ON f.id = j.financial_year_id
         ${where}
        ORDER BY j.journal_date DESC, j.journal_no DESC
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );

  const total = Number(result.rows[0]?.__total ?? 0);
  const data = result.rows.map((row) => {
    const clean = { ...row };
    delete clean.__total;
    return clean;
  });

  res.json({
    data,
    meta: {
      success: true,
      message: "Data retrieved successfully",
      rows: data.length,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

journalsRoutes.post("/get-all", getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
journalsRoutes.post("/list", getAllHandler);

journalsRoutes.post(
  "/get",
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, "id is required");
    res.json({
      data: await loadEntry({ query }, id),
      meta: { success: true, message: "Data retrieved successfully", rows: 1 },
    });
  }),
);

journalsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const lines = Array.isArray(body.lines) ? body.lines : [];

    const required = [
      "branch_id",
      "financial_year_id",
      "accounting_period_id",
      "journal_date",
      "journal_type",
      "source_type",
      "narration",
    ];
    const missing = required.filter((field) => !body[field]);
    if (missing.length) {
      throw new ApiError(400, `Missing required fields: ${missing.join(", ")}`);
    }
    if (lines.length < 2) {
      throw new ApiError(400, "A journal entry needs at least two lines");
    }

    const societyId = body.society_id || env.defaultSocietyId;
    const userId = body.created_by || env.systemUserId;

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
    const { society_id, branch_id, source_type } = reqBody;
    const params = [society_id, branch_id, source_type];

    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name
    FROM b_journal_entries t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    WHERE s.id = $1
    AND b.id = $2
    AND t.source_type = $3
    ORDER BY t.journal_no ASC`;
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

journalsRoutes.post(
  "/get-all-lines",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id, journal_entry_id } = reqBody;
    const params = [society_id, branch_id, journal_entry_id];

    const sql = `SELECT t.*, s.name_en AS society_name, b.name_en AS branch_name,
    p.party_name, c.name_en AS chart_of_accounts_name
    FROM b_journal_lines t
    LEFT JOIN a_societies s ON s.id = t.society_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    LEFT JOIN b_parties p on p.id = t.party_id
    LEFT JOIN a_chart_of_accounts c on c.id = t.account_id
    WHERE s.id = $1
    AND b.id = $2
    AND t.journal_entry_id = $3
    ORDER BY t.line_no ASC`;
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
