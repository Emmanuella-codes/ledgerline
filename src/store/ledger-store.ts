"use client";

import { create } from "zustand";
import { createSeedState } from "@/src/data/seed";
import { postEntry } from "@/src/engine/posting";
import type { JournalLine, LedgerState } from "@/src/engine/types";

type DraftLine = Omit<JournalLine, "id">;

type LedgerStore = LedgerState & {
  postManualEntry: (entry: { date: string; description: string; lines: DraftLine[] }) => void;
  recordInvoicePayment: (invoiceId: string, amountCents: number) => void;
  recordBillPayment: (billId: string, amountCents: number) => void;
  matchReconciliation: (bankTransactionId: string, entryId: string) => void;
};

function invoiceStatus(totalCents: number, paidCents: number) {
  if (paidCents >= totalCents) {
    return "paid" as const;
  }
  return paidCents > 0 ? ("partial" as const) : ("open" as const);
}

export const useLedgerStore = create<LedgerStore>((set) => ({
  ...createSeedState(),
  postManualEntry: (entry) =>
    set((state) => postEntry(state, { ...entry, source: "manual" })),
  recordInvoicePayment: (invoiceId, amountCents) =>
    set((state) => {
      const invoice = state.invoices.find((item) => item.id === invoiceId);
      if (!invoice) {
        return state;
      }

      const next = postEntry(state, {
        date: new Date().toISOString().slice(0, 10),
        description: `Payment received ${invoice.invoiceNumber}`,
        source: `payment:${invoiceId}`,
        lines: [
          { accountId: "cash", debitCents: amountCents, creditCents: 0 },
          { accountId: "ar", debitCents: 0, creditCents: amountCents },
        ],
      });
      const paidCents = Math.min(invoice.totalCents, invoice.paidCents + amountCents);

      return {
        ...next,
        invoices: next.invoices.map((item) =>
          item.id === invoiceId
            ? { ...item, paidCents, status: invoiceStatus(item.totalCents, paidCents) }
            : item,
        ),
      };
    }),
  recordBillPayment: (billId, amountCents) =>
    set((state) => {
      const bill = state.bills.find((item) => item.id === billId);
      if (!bill) {
        return state;
      }

      const next = postEntry(state, {
        date: new Date().toISOString().slice(0, 10),
        description: `Bill payment ${bill.billNumber}`,
        source: `bill-payment:${billId}`,
        lines: [
          { accountId: "ap", debitCents: amountCents, creditCents: 0 },
          { accountId: "cash", debitCents: 0, creditCents: amountCents },
        ],
      });
      const paidCents = Math.min(bill.totalCents, bill.paidCents + amountCents);

      return {
        ...next,
        bills: next.bills.map((item) =>
          item.id === billId
            ? { ...item, paidCents, status: invoiceStatus(item.totalCents, paidCents) }
            : item,
        ),
      };
    }),
  matchReconciliation: (bankTransactionId, entryId) =>
    set((state) => ({
      ...state,
      bankTransactions: state.bankTransactions.map((item) =>
        item.id === bankTransactionId ? { ...item, matchedEntryId: entryId } : item,
      ),
    })),
}));
