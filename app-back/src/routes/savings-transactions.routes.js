import { Router } from "express";
import { withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { insertJournal, toAmount, today } from "../utils/journal.js";
import { assertValidDate } from "../utils/dates.js";
import { createApprovalRequest } from "../utils/approvals.js";
import { createNotification } from "../utils/notifications.js";
import {
  assertSavingsDebit,
  assertWithdrawalLimit,
  loadSavingsAccount,
  loadSavingsAccountByParty,
} from "../utils/savings.js";

export const savingsTransactionsRoutes = Router();

savingsTransactionsRoutes.post(
  "/create",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const {
      society_id,
      branch_id,
      transaction_type,
      party_id_a,
      account_id_a,
      party_id_b,
      account_id_b,
      trn_amount,
      trn_date,
      trn_narration,
      user_id,
    } = reqBody;

    const amount = toAmount(trn_amount, "trn_amount");
    if (!party_id_a || !account_id_a || !party_id_b || !account_id_b) {
      throw new ApiError(400, "Both account and party pairs are required");
    }
    if (!trn_date) throw new ApiError(400, "trn_date is required");

    const isCollection = transaction_type === "Collection";
    const journalType = isCollection ? "Receipt" : "Payment";

    const entry = await withTransaction(async (client) => {
      // const savings = await loadSavingsAccountByParty(client, party_id_a);
      // if (account_id_a !== savings.ledger_account_id) {
      //   throw new ApiError(400, "Savings account ledger does not match the selected account");
      // }
      // if (!isCollection) {
      //   assertWithdrawalLimit(savings, amount);
      //   assertSavingsDebit(savings, amount);
      // }
      // const employee = await client.query(
      //   `SELECT id, chart_of_accounts_id, status FROM c_parties
      //     WHERE id = $1 AND source_type = 'Employees'`,
      //   [party_id_b],
      // );
      // if (!employee.rows[0]) {
      //   throw new ApiError(400, "Select an active employee account");
      // }
      // if (employee.rows[0].status !== "Active") {
      //   throw new ApiError(400, "Selected employee account is not Active");
      // }
      // if (account_id_b !== employee.rows[0].chart_of_accounts_id) {
      //   throw new ApiError(400, "Employee account ledger does not match the selected account");
      // }
      const journal = await insertJournal(client, {
        societyId: society_id,
        branchId: branch_id,
        date: trn_date,
        journalType,
        sourceType: "Savings",
        sourceId: party_id_a,
        narration: trn_narration,
        prefix: "JV",
        userId: user_id,
        lines: [
          {
            account_id: account_id_a,
            party_id: party_id_a,
            description: transaction_type,
            debit: isCollection ? 0 : amount,
            credit: isCollection ? amount : 0,
            line_no: 1,
          },
          {
            account_id: account_id_b,
            party_id: party_id_b,
            description: transaction_type,
            debit: isCollection ? amount : 0,
            credit: isCollection ? 0 : amount,
            line_no: 2,
          },
        ],
      });
      await createNotification(client, {
        societyId: society_id,
        branchId: branch_id,
        userId: user_id,
        title: `Savings ${isCollection ? "deposit" : "withdrawal"}`,
        message: `${isCollection ? "Deposited" : "Withdrew"} ${amount} on savings account.`,
        category: "Savings",
        entityType: "Savings",
        entityId: party_id_a,
        createdBy: user_id,
      });
      return journal;
    });

    res.json({
      data: { id: entry.id, journal_no: entry.journalNo },
      meta: {
        success: true,
        message: "Data insert successfully",
        rows: 1,
      },
    });
  }),
);

savingsTransactionsRoutes.post(
  "/transfer",
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.from_savings_account_id || !body.to_savings_account_id) {
      throw new ApiError(400, "Both savings accounts are required");
    }
    if (body.from_savings_account_id === body.to_savings_account_id) {
      throw new ApiError(400, "Choose two different savings accounts");
    }

    const amount = toAmount(body.amount, "amount");
    const date = assertValidDate(body.date || today(), "date");

    const result = await withTransaction(async (client) => {
      const from = await loadSavingsAccount(
        client,
        body.from_savings_account_id,
      );
      const to = await loadSavingsAccount(client, body.to_savings_account_id);

      if (from.society_id !== to.society_id) {
        throw new ApiError(
          400,
          "Both savings accounts must belong to the same society",
        );
      }
      if (from.member_id === to.member_id) {
        throw new ApiError(400, "Member transfer needs two different members");
      }
      assertSavingsDebit(from, amount, { label: "Sender savings account" });

      const pendingDuplicate = await client.query(
        `SELECT id FROM f_approval_requests
          WHERE entity_type = 'Member Transfer' AND action = 'Create'
            AND status = 'Pending'
            AND payload->>'from_savings_account_id' = $1
            AND payload->>'to_savings_account_id' = $2
            AND (payload->>'amount')::numeric = $3
          LIMIT 1`,
        [from.id, to.id, amount],
      );
      if (pendingDuplicate.rows[0]) {
        throw new ApiError(
          400,
          "A transfer with the same details is already pending approval",
        );
      }
      const existingDuplicate = await client.query(
        `SELECT id FROM d_journal_entries
          WHERE source_type = 'Member Transfer' AND source_id = $1
            AND journal_date = $2 AND total_debit = $3 AND status = 'Active'
          LIMIT 1`,
        [from.id, date, amount],
      );
      if (existingDuplicate.rows[0]) {
        throw new ApiError(
          400,
          "A transfer with the same details already exists on this date",
        );
      }

      const societyId = from.society_id || env.defaultSocietyId;
      const narration =
        body.narration ||
        `Member transfer — ${from.member_name} to ${to.member_name}`;
      const entryPayload = {
        societyId,
        branchId: from.branch_id,
        date,
        journalType: "Contra",
        sourceType: "Member Transfer",
        sourceId: from.id,
        narration,
        prefix: "MTF",
        lines: [
          {
            account_id: to.ledger_account_id,
            party_id: to.party_id,
            description: `Received from ${from.member_name}`,
            debit: amount,
          },
          {
            account_id: from.ledger_account_id,
            party_id: from.party_id,
            description: `Paid to ${to.member_name}`,
            credit: amount,
          },
        ],
      };

      if (from.branch_id !== to.branch_id) {
        const approval = await createApprovalRequest(client, {
          societyId,
          branchId: from.branch_id,
          entityType: "Member Transfer",
          action: "Create",
          entityId: from.id,
          title: `Member transfer: ${from.member_name} to ${to.member_name}`,
          payload: {
            ...entryPayload,
            from_savings_account_id: from.id,
            to_savings_account_id: to.id,
            from_member_id: from.member_id,
            to_member_id: to.member_id,
            amount,
          },
          userId: body.user_id,
        });
        return { approval };
      }

      const entry = await insertJournal(client, {
        ...entryPayload,
        userId: body.user_id,
      });
      await createNotification(client, {
        societyId,
        branchId: from.branch_id,
        userId: from.member_id,
        title: "Member transfer sent",
        message: `Transferred ${amount} from ${from.savings_account_no} to ${to.savings_account_no}.`,
        category: "Transfer",
        entityType: "Member Transfer",
        entityId: entry.id,
        createdBy: body.user_id,
      });
      await createNotification(client, {
        societyId,
        branchId: to.branch_id,
        userId: to.member_id,
        title: "Member transfer received",
        message: `Received ${amount} from ${from.savings_account_no} into ${to.savings_account_no}.`,
        category: "Transfer",
        entityType: "Member Transfer",
        entityId: entry.id,
        createdBy: body.user_id,
      });
      return { entry };
    });

    if (result.approval) {
      res.json({
        data: {
          id: result.approval.id,
          approval_id: result.approval.id,
          request_no: result.approval.request_no,
          status: "Pending Approval",
        },
        meta: {
          success: true,
          message: "Transfer request submitted for approval",
          rows: 1,
        },
      });
      return;
    }

    res.status(201).json({
      data: { id: result.entry.id, journal_no: result.entry.journalNo },
      meta: { success: true, message: "Data inserted successfully", rows: 1 },
    });
  }),
);
