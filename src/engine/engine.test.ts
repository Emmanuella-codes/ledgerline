import { describe, expect, it } from "vitest";
import { createSeedState } from "@/src/data/seed";
import { postEntry } from "./posting";
import { balanceSheet, profitAndLoss } from "./reports";
import { trialBalance } from "./trial-balance";
import type { LedgerState } from "./types";

const emptyState: LedgerState = {
  accounts: [
    { id: "cash", code: "1000", name: "Cash", type: "asset", normalSide: "debit" },
    { id: "ap", code: "2000", name: "AP", type: "liability", normalSide: "credit" },
    { id: "equity", code: "3000", name: "Equity", type: "equity", normalSide: "credit" },
    { id: "revenue", code: "4000", name: "Revenue", type: "revenue", normalSide: "credit" },
    { id: "expense", code: "5000", name: "Expense", type: "expense", normalSide: "debit" },
  ],
  entries: [],
  invoices: [],
  bills: [],
  bankTransactions: [],
  nextEntryNumber: 1,
};

describe("posting", () => {
  it("rejects unbalanced entries", () => {
    expect(() =>
      postEntry(emptyState, {
        date: "2026-01-01",
        description: "Bad entry",
        lines: [
          { accountId: "cash", debitCents: 10000, creditCents: 0 },
          { accountId: "revenue", debitCents: 0, creditCents: 9000 },
        ],
      }),
    ).toThrow("unbalanced");
  });
});

describe("trial balance", () => {
  it("nets balances according to normal side", () => {
    const withEntries = postEntry(emptyState, {
      date: "2026-01-01",
      description: "Fixture entry",
      lines: [
        { accountId: "cash", debitCents: 100000, creditCents: 0 },
        { accountId: "expense", debitCents: 20000, creditCents: 0 },
        { accountId: "ap", debitCents: 0, creditCents: 30000 },
        { accountId: "equity", debitCents: 0, creditCents: 50000 },
        { accountId: "revenue", debitCents: 0, creditCents: 40000 },
      ],
    });
    const balances = trialBalance(withEntries.accounts, withEntries.entries);
    const byId = new Map(balances.map((balance) => [balance.id, balance.balanceCents]));

    expect(byId.get("cash")).toBe(100000);
    expect(byId.get("expense")).toBe(20000);
    expect(byId.get("ap")).toBe(30000);
    expect(byId.get("equity")).toBe(50000);
    expect(byId.get("revenue")).toBe(40000);
  });
});

describe("reports", () => {
  it("keeps the seeded balance sheet balanced", () => {
    expect(balanceSheet(createSeedState()).isBalanced).toBe(true);
  });

  it("computes P&L revenue and expense math from fixtures", () => {
    const pnl = profitAndLoss(createSeedState(), { start: "2026-04-01", end: "2026-06-30" });

    expect(pnl.totals.revenueCents).toBe(2710000);
    expect(pnl.totals.expenseCents).toBe(1761500);
    expect(pnl.totals.netIncomeCents).toBe(948500);
  });
});
