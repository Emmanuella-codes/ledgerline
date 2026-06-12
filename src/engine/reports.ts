import { trialBalance } from "./trial-balance";
import type { AccountBalance } from "./trial-balance";
import type { AccountType, LedgerState, Period } from "./types";

function entriesForPeriod(state: LedgerState, period?: Period) {
  if (!period) {
    return state.entries;
  }

  return state.entries.filter((entry) => entry.date >= period.start && entry.date <= period.end);
}

function balancesByType(state: LedgerState, types: AccountType[], period?: Period): AccountBalance[] {
  return trialBalance(state.accounts, entriesForPeriod(state, period)).filter((account) =>
    types.includes(account.type),
  );
}

function total(accounts: AccountBalance[]) {
  return accounts.reduce((sum, account) => sum + account.balanceCents, 0);
}

export function balanceSheet(state: LedgerState) {
  const assets = balancesByType(state, ["asset"]);
  const liabilities = balancesByType(state, ["liability"]);
  const equity = balancesByType(state, ["equity"]);
  const revenue = balancesByType(state, ["revenue"]);
  const expenses = balancesByType(state, ["expense"]);
  const retainedEarningsCents = total(revenue) - total(expenses);
  const assetTotalCents = total(assets);
  const liabilityTotalCents = total(liabilities);
  const equityTotalCents = total(equity) + retainedEarningsCents;

  return {
    assets,
    liabilities,
    equity,
    retainedEarningsCents,
    totals: {
      assetsCents: assetTotalCents,
      liabilitiesCents: liabilityTotalCents,
      equityCents: equityTotalCents,
    },
    isBalanced: assetTotalCents === liabilityTotalCents + equityTotalCents,
  };
}

export function profitAndLoss(state: LedgerState, period: Period) {
  const revenue = balancesByType(state, ["revenue"], period);
  const expenses = balancesByType(state, ["expense"], period);
  const revenueCents = total(revenue);
  const expenseCents = total(expenses);

  return {
    revenue,
    expenses,
    totals: {
      revenueCents,
      expenseCents,
      netIncomeCents: revenueCents - expenseCents,
    },
  };
}

export function cashFlow(state: LedgerState, period: Period) {
  const cashAccount =
    state.accounts.find((account) => account.code === "1000") ??
    state.accounts.find((account) => account.type === "asset" && account.normalSide === "debit");
  const cashLines = entriesForPeriod(state, period).flatMap((entry) =>
    entry.lines
      .filter((line) => line.accountId === cashAccount?.id)
      .map((line) => ({
        date: entry.date,
        description: entry.description,
        amountCents: line.debitCents - line.creditCents,
      })),
  );

  return {
    lines: cashLines,
    totalCents: cashLines.reduce((sum, line) => sum + line.amountCents, 0),
  };
}
