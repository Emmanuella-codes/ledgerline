import type { Account, JournalEntry } from "./types";

export type AccountBalance = Account & {
  debitCents: number;
  creditCents: number;
  balanceCents: number;
};

export function trialBalance(accounts: Account[], entries: JournalEntry[]): AccountBalance[] {
  return accounts.map((account) => {
    const totals = entries.flatMap((entry) => entry.lines).reduce(
      (sum, line) => {
        if (line.accountId !== account.id) {
          return sum;
        }

        return {
          debitCents: sum.debitCents + line.debitCents,
          creditCents: sum.creditCents + line.creditCents,
        };
      },
      { debitCents: 0, creditCents: 0 },
    );

    const rawBalance = totals.debitCents - totals.creditCents;
    const balanceCents = account.normalSide === "debit" ? rawBalance : -rawBalance;

    return {
      ...account,
      ...totals,
      balanceCents,
    };
  });
}
