import { Router } from "express";
import { withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError, asyncHandler } from "../utils/http.js";
import { insertJournal, toAmount } from "../utils/journal.js";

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

    const entry = await withTransaction((client) =>
      insertJournal(client, {
        societyId: society_id || env.defaultSocietyId,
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
      }),
    );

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
