import { Router } from "express";
import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { createNotification } from "../utils/notifications.js";
import { insertJournal, roundMoney, today } from "../utils/journal.js";
import { ensureDpsSchedules } from "../services/dpsSchedules.js";
import { assertSavingsDebit, loadSavingsAccount } from "../utils/savings.js";
import {
  executeDpsClose,
  executeFdrClose,
  executeSavingsClose,
} from "../services/accountClosing.js";

export const approvalsRoutes = Router();

const SELECT_COLUMNS = `r.*, b.name_en AS branch_name,
         req.name_en AS requested_by_name,
         rev.name_en AS reviewed_by_name`;
const FROM_REQUEST = `
    FROM f_approval_requests r
    LEFT JOIN a_branches b ON b.id = r.branch_id
    LEFT JOIN b_members req ON req.id = r.requested_by
    LEFT JOIN b_members rev ON rev.id = r.reviewed_by`;
const SELECT_REQUEST = `SELECT ${SELECT_COLUMNS} ${FROM_REQUEST}`;

approvalsRoutes.post(
  "/get-all",
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [params.society_id, params.branch_id];
    const conditions = [];

    if (params.q) {
      values.push(`%${params.q}%`);
      conditions.push(
        `(r.request_no ILIKE $${values.length} OR r.title ILIKE $${values.length} OR r.entity_type ILIKE $${values.length})`,
      );
    }
    if (params.status) {
      values.push(params.status);
      conditions.push(`r.status = $${values.length}`);
    }
    if (params.entity_type) {
      values.push(params.entity_type);
      conditions.push(`r.entity_type = $${values.length}`);
    }

    const where = conditions.length ? `AND ${conditions.join(" AND ")}` : "";
    const result = await query(
      `SELECT ${SELECT_COLUMNS}
       ${FROM_REQUEST}
       WHERE r.society_id = $1
         AND (r.branch_id = $2 OR r.branch_id IS NULL)
         ${where}
       ORDER BY CASE WHEN r.status = 'Pending' THEN 0 ELSE 1 END,
                r.created_at DESC`,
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

/** Applies the approved request to its entity inside the caller transaction. */
async function applyApprovedRequest(client, request, reviewerId) {
  const entityId = request.entity_id;
  const type = request.entity_type;
  const action = request.action;
  const payload = { ...(request.payload || {}), user_id: reviewerId };

  if (
    action === "Create" &&
    ["Member", "Employee", "Cash", "Bank"].includes(type)
  ) {
    //NOTE :: stopped temporary
    // if (type === 'Member') {
    //   const savings = await client.query(
    //     `SELECT id FROM c_savings_accounts
    //       WHERE member_id = $1 AND status IN ('Active', 'Pending')
    //       LIMIT 1`,
    //     [entityId],
    //   );
    //   if (!savings.rows[0]) {
    //     throw new ApiError(
    //       400,
    //       'At least one savings account is required before member approval',
    //     );
    //   }
    // }
    const updated = await client.query(
      `UPDATE b_members
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, name_en, member_group, society_id, branch_id`,
      [reviewerId, entityId],
    );
    if (!updated.rows[0]) throw new ApiError(404, "Member record not found");
    // await client.query(
    //   `UPDATE c_parties
    //       SET status = 'Active', updated_by = $1, updated_at = now()
    //     WHERE account_id = $2 AND source_type IN ('Member', 'Employee')`,
    //   [reviewerId, entityId],
    // );
    const row = updated.rows[0];
    return {
      message: `${type} approved and activated`,
      notification: {
        userId: row.id,
        title: `${type} approved`,
        message: `${row.name_en} is now active.`,
      },
    };
  }

  if (action === "Create" && type === "Savings") {
    const updated = await client.query(
      `UPDATE c_savings_accounts
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, member_id, savings_account_no`,
      [reviewerId, entityId],
    );
    if (!updated.rows[0]) throw new ApiError(404, "Savings account not found");
    await client.query(
      `UPDATE c_parties
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE account_id = $2 AND source_type = 'Savings'`,
      [reviewerId, entityId],
    );
    const row = updated.rows[0];
    return {
      message: "Savings account approved and activated",
      notification: {
        userId: row.member_id,
        title: "Savings account approved",
        message: `Savings account ${row.savings_account_no} is now active.`,
      },
    };
  }

  if (action === "Create" && type === "DPS Account") {
    const updated = await client.query(
      `UPDATE c_dps_accounts
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, society_id, branch_id, member_id, dps_account_no,
                  total_installments, frequency, start_date, installment_amount`,
      [reviewerId, entityId],
    );
    if (!updated.rows[0]) throw new ApiError(404, "DPS account not found");
    await client.query(
      `UPDATE c_parties
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE account_id = $2 AND source_type = 'DPS Account'`,
      [reviewerId, entityId],
    );
    const row = updated.rows[0];
    await ensureDpsSchedules(client, row, reviewerId);
    return {
      message: "DPS account approved and activated",
      notification: {
        userId: row.member_id,
        title: "DPS account approved",
        message: `DPS account ${row.dps_account_no} is now active.`,
      },
    };
  }

  if (action === "Create" && type === "FDR Account") {
    const updated = await client.query(
      `UPDATE c_fdr_accounts
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, society_id, branch_id, member_id, fdr_account_no, savings_id,
                  chart_of_accounts_id, sub_ledger_id, principal_amount, start_date`,
      [reviewerId, entityId],
    );
    if (!updated.rows[0]) throw new ApiError(404, "FDR account not found");
    await client.query(
      `UPDATE c_parties
          SET status = 'Active', updated_by = $1, updated_at = now()
        WHERE account_id = $2 AND source_type = 'FDR Account'`,
      [reviewerId, entityId],
    );
    const row = updated.rows[0];
    const savings = await loadSavingsAccount(client, row.savings_id);
    const principal = roundMoney(row.principal_amount);
    assertSavingsDebit(savings, principal, { label: "Sender savings account" });
    const text = `FDR opening deposit — ${row.fdr_account_no}`;
    await insertJournal(client, {
      societyId: row.society_id,
      branchId: row.branch_id,
      date: row.start_date || today(),
      journalType: "Contra",
      sourceType: "FDR",
      sourceId: row.id,
      narration: text,
      prefix: "FDR",
      userId: reviewerId,
      lines: [
        {
          account_id: savings.ledger_account_id,
          party_id: savings.party_id,
          description: text,
          debit: principal,
        },
        {
          account_id: row.chart_of_accounts_id,
          party_id: row.sub_ledger_id,
          description: text,
          credit: principal,
        },
      ],
    });
    return {
      message: "FDR account approved and activated",
      notification: {
        userId: row.member_id,
        title: "FDR account approved",
        message: `FDR account ${row.fdr_account_no} is now active.`,
      },
    };
  }

  if (type === "Loan" && action === "Approve") {
    const current = await client.query(
      `SELECT id, status, member_id, loan_account_no
         FROM c_loan_accounts WHERE id = $1 FOR UPDATE`,
      [entityId],
    );
    if (!current.rows[0]) throw new ApiError(404, "Loan account not found");
    if (current.rows[0].status !== "Applied") {
      throw new ApiError(400, "Only an Applied loan can be approved");
    }
    await client.query(
      `UPDATE c_loan_accounts
          SET status = 'Approved', approval_date = COALESCE(approval_date, $1::date),
              updated_by = $2, updated_at = now()
        WHERE id = $3`,
      [today(), reviewerId, entityId],
    );
    return {
      message: "Loan approved",
      notification: {
        userId: current.rows[0].member_id,
        title: "Loan approved",
        message: `Loan ${current.rows[0].loan_account_no} is approved.`,
      },
    };
  }

  if (action === "Create" && type === "Member Transfer") {
    const entry = await insertJournal(client, {
      ...payload,
      userId: reviewerId,
    });
    return {
      message: "Member transfer approved",
      data: { id: entry.id, journal_no: entry.journalNo },
      notifications: payload.to_member_id
        ? [
            {
              userId: payload.to_member_id,
              title: "Member transfer received",
              message: `Received ${payload.amount} into your savings account.`,
            },
          ]
        : [],
    };
  }

  if (action === "Close" && type === "Savings Account") {
    const result = await executeSavingsClose(client, payload);
    return {
      message: "Savings account closed",
      data: result,
      notification: {
        userId: result.memberId,
        title: "Savings account closed",
        message: `Savings account ${result.accountNo} is closed. Payout: ${result.payout}.`,
      },
    };
  }

  if (action === "Close" && type === "DPS Account") {
    const result = await executeDpsClose(client, payload);
    return {
      message: "DPS account closed",
      data: result,
      notification: {
        userId: result.memberId,
        title: "DPS account closed",
        message: `DPS account ${result.accountNo} is closed. Payout: ${result.payout}.`,
      },
    };
  }

  if (action === "Close" && type === "FDR Account") {
    const result = await executeFdrClose(client, payload);
    return {
      message: "FDR account closed",
      data: result,
      notification: {
        userId: result.memberId,
        title: "FDR account closed",
        message: `FDR account ${result.accountNo} is closed. Payout: ${result.payout}.`,
      },
    };
  }

  throw new ApiError(400, `Unsupported approval action: ${type} / ${action}`);
}

/** Applies rejection to the staged entity and returns notification target. */
async function rejectEntity(client, request, reviewerId) {
  const entityId = request.entity_id;
  const type = request.entity_type;
  const action = request.action;
  if (action === "Create" && ["Member", "Employee"].includes(type)) {
    const row = await client.query(
      `UPDATE b_members SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2 RETURNING id, name_en`,
      [reviewerId, entityId],
    );
    if (row.rows[0]) {
      await client.query(
        `UPDATE c_parties SET status = 'Rejected', updated_by = $1, updated_at = now()
          WHERE account_id = $2 AND source_type IN ('Member', 'Employee')`,
        [reviewerId, entityId],
      );
      return {
        userId: row.rows[0].id,
        title: `${type} rejected`,
        message: `${row.rows[0].name_en} application was rejected.`,
      };
    }
    return null;
  }

  if (action === "Create" && type === "Savings Account") {
    const row = await client.query(
      `UPDATE c_savings_accounts SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2 RETURNING id, member_id, savings_account_no`,
      [reviewerId, entityId],
    );
    if (row.rows[0]) {
      await client.query(
        `UPDATE c_parties SET status = 'Rejected', updated_by = $1, updated_at = now()
          WHERE account_id = $2 AND source_type = 'Savings Account'`,
        [reviewerId, entityId],
      );
      return {
        userId: row.rows[0].member_id,
        title: "Savings account rejected",
        message: `Savings account ${row.rows[0].savings_account_no} was rejected.`,
      };
    }
    return null;
  }

  if (action === "Create" && type === "DPS Account") {
    const row = await client.query(
      `UPDATE c_dps_accounts SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2 RETURNING id, member_id, dps_account_no`,
      [reviewerId, entityId],
    );
    if (row.rows[0]) {
      await client.query(
        `UPDATE c_parties SET status = 'Rejected', updated_by = $1, updated_at = now()
          WHERE account_id = $2 AND source_type = 'DPS Account'`,
        [reviewerId, entityId],
      );
      return {
        userId: row.rows[0].member_id,
        title: "DPS account rejected",
        message: `DPS account ${row.rows[0].dps_account_no} was rejected.`,
      };
    }
    return null;
  }

  if (action === "Create" && type === "FDR Account") {
    const row = await client.query(
      `UPDATE c_fdr_accounts SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2 RETURNING id, member_id, fdr_account_no`,
      [reviewerId, entityId],
    );
    if (row.rows[0]) {
      await client.query(
        `UPDATE c_parties SET status = 'Rejected', updated_by = $1, updated_at = now()
          WHERE account_id = $2 AND source_type = 'FDR Account'`,
        [reviewerId, entityId],
      );
      return {
        userId: row.rows[0].member_id,
        title: "FDR account rejected",
        message: `FDR account ${row.rows[0].fdr_account_no} was rejected.`,
      };
    }
    return null;
  }

  if (type === "Loan" && action === "Approve") {
    const row = await client.query(
      `UPDATE c_loan_accounts SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2 RETURNING id, member_id, loan_account_no`,
      [reviewerId, entityId],
    );
    if (row.rows[0]) {
      return {
        userId: row.rows[0].member_id,
        title: "Loan rejected",
        message: `Loan ${row.rows[0].loan_account_no} was rejected.`,
      };
    }
  }
  return null;
}

approvalsRoutes.post(
  "/approve",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, "id is required");
    const reviewerId = body.reviewed_by || body.user_id;

    const result = await withTransaction(async (client) => {
      const found = await client.query(
        `SELECT * FROM f_approval_requests WHERE id = $1 FOR UPDATE`,
        [body.id],
      );
      const request = found.rows[0];
      if (!request) throw new ApiError(404, "Approval request not found");
      if (request.status !== "Pending") {
        throw new ApiError(
          400,
          `This request is already ${request.status.toLowerCase()}`,
        );
      }

      const outcome = await applyApprovedRequest(client, request, reviewerId);
      await client.query(
        `UPDATE f_approval_requests
            SET status = 'Approved', reviewed_by = $1, reviewed_at = now(),
                decision_note = $2, updated_by = $1, updated_at = now()
          WHERE id = $3`,
        [reviewerId, body.note || null, body.id],
      );

      if (request.requested_by) {
        await createNotification(client, {
          societyId: request.society_id,
          branchId: request.branch_id,
          userId: request.requested_by,
          title: `Approval approved: ${request.title}`,
          message: `Request ${request.request_no} was approved. ${outcome.message}.`,
          category: "Approval",
          entityType: "Approval",
          entityId: request.id,
          createdBy: reviewerId,
        });
      }
      if (outcome.notification) {
        await createNotification(client, {
          societyId: request.society_id,
          branchId: request.branch_id,
          userId: outcome.notification.userId,
          title: outcome.notification.title,
          message: outcome.notification.message,
          category: "Account",
          entityType: request.entity_type,
          entityId: request.entity_id,
          createdBy: reviewerId,
        });
      }
      for (const item of outcome.notifications ?? []) {
        await createNotification(client, {
          societyId: request.society_id,
          branchId: request.branch_id,
          userId: item.userId,
          title: item.title,
          message: item.message,
          category: "Transfer",
          entityType: request.entity_type,
          entityId: request.entity_id,
          createdBy: reviewerId,
        });
      }
      return outcome;
    });

    res.json({
      data: {
        id: body.id,
        status: "Approved",
        message: result.message,
        result: result.data ?? null,
      },
      meta: { success: true, message: result.message, rows: 1 },
    });
  }),
);

approvalsRoutes.post(
  "/reject",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, "id is required");
    const reviewerId = body.reviewed_by || body.user_id;

    await withTransaction(async (client) => {
      const found = await client.query(
        `SELECT * FROM f_approval_requests WHERE id = $1 FOR UPDATE`,
        [body.id],
      );
      const request = found.rows[0];
      if (!request) throw new ApiError(404, "Approval request not found");
      if (request.status !== "Pending") {
        throw new ApiError(
          400,
          `This request is already ${request.status.toLowerCase()}`,
        );
      }

      const notification = await rejectEntity(client, request, reviewerId);
      await client.query(
        `UPDATE f_approval_requests
            SET status = 'Rejected', reviewed_by = $1, reviewed_at = now(),
                decision_note = $2, updated_by = $1, updated_at = now()
          WHERE id = $3`,
        [reviewerId, body.note || null, body.id],
      );
      if (request.requested_by) {
        await createNotification(client, {
          societyId: request.society_id,
          branchId: request.branch_id,
          userId: request.requested_by,
          title: `Approval rejected: ${request.title}`,
          message: `Request ${request.request_no} was rejected.${body.note ? ` Note: ${body.note}` : ""}`,
          category: "Approval",
          entityType: "Approval",
          entityId: request.id,
          createdBy: reviewerId,
        });
      }
      if (notification) {
        await createNotification(client, {
          societyId: request.society_id,
          branchId: request.branch_id,
          userId: notification.userId,
          title: notification.title,
          message: notification.message,
          category: "Approval",
          entityType: request.entity_type,
          entityId: request.entity_id,
          createdBy: reviewerId,
        });
      }
    });

    res.json({
      data: { id: body.id, status: "Rejected" },
      meta: { success: true, message: "Approval request rejected", rows: 1 },
    });
  }),
);
