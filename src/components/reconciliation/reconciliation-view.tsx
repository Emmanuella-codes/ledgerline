"use client";

import { useState } from "react";
import { useLedgerStore } from "@/src/store/ledger-store";
import { EmptyState, Money } from "../ui/format";

export function ReconciliationView() {
  const { bankTransactions, entries, accounts, matchReconciliation } = useLedgerStore();
  const [bankId, setBankId] = useState<string>();
  const [entryId, setEntryId] = useState<string>();

  const cashAccountId =
    accounts.find((a) => a.code === "1000")?.id ??
    accounts.find((a) => a.type === "asset" && a.normalSide === "debit")?.id;

  function entryCashAmount(
    entry: ReturnType<typeof useLedgerStore.getState>["entries"][number],
  ) {
    const line = entry.lines.find((item) => item.accountId === cashAccountId);
    return line ? line.debitCents - line.creditCents : 0;
  }

  const bank = bankTransactions.find((item) => item.id === bankId);
  const entry = entries.find((item) => item.id === entryId);
  const unmatchedBank = bankTransactions.filter((item) => !item.matchedEntryId);
  const matchedIds = new Set(
    bankTransactions.map((item) => item.matchedEntryId).filter(Boolean),
  );
  const unmatchedEntries = entries.filter(
    (item) => !matchedIds.has(item.id) && entryCashAmount(item) !== 0,
  );
  const difference =
    unmatchedBank.reduce((sum, item) => sum + item.amountCents, 0) -
    unmatchedEntries.reduce((sum, item) => sum + entryCashAmount(item), 0);
  const canMatch = bank && entry && bank.amountCents === entryCashAmount(entry);

  function match() {
    if (bank && entry) {
      matchReconciliation(bank.id, entry.id);
      setBankId(undefined);
      setEntryId(undefined);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reconciliation</h1>
          <p className="text-sm text-slate-500">Pair bank transactions to equal cash ledger entries.</p>
        </div>
        <div className="rounded-md bg-white px-4 py-2 text-sm shadow-sm dark:bg-slate-900">
          Difference remaining <Money cents={difference} className="ml-2 font-semibold" />
        </div>
      </div>

      {difference === 0 ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          Fully reconciled.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">Bank transactions</h2>
          <div className="mt-3 space-y-2">
            {unmatchedBank.length === 0 && bankTransactions.length > 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">All transactions matched.</p>
            ) : unmatchedBank.length === 0 ? (
              <EmptyState title="No bank transactions" detail="Add bank transactions to reconcile." />
            ) : (
              unmatchedBank.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBankId(item.id === bankId ? undefined : item.id)}
                  className={`grid w-full grid-cols-[1fr_auto] gap-3 rounded-md border p-3 text-left text-sm transition-colors ${
                    bankId === item.id
                      ? "border-slate-950 dark:border-white"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <span>
                    <span className="block font-medium">{item.description}</span>
                    <span className="text-slate-500">{item.date}</span>
                  </span>
                  <Money cents={item.amountCents} />
                </button>
              ))
            )}
            {bankTransactions
              .filter((item) => item.matchedEntryId)
              .map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_auto] gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-left text-sm opacity-50 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span>
                    <span className="block font-medium">{item.description}</span>
                    <span className="text-slate-500">{item.date} · matched</span>
                  </span>
                  <Money cents={item.amountCents} />
                </div>
              ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">Unmatched ledger entries</h2>
          <div className="mt-3 space-y-2">
            {unmatchedEntries.length === 0 ? (
              <EmptyState title="No unmatched entries" detail="All cash ledger entries have been paired." />
            ) : (
              unmatchedEntries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEntryId(item.id === entryId ? undefined : item.id)}
                  className={`grid w-full grid-cols-[1fr_auto] gap-3 rounded-md border p-3 text-left text-sm transition-colors ${
                    entryId === item.id
                      ? "border-slate-950 dark:border-white"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <span>
                    <span className="block font-medium">{item.description}</span>
                    <span className="text-slate-500">
                      {item.date} #{item.entryNumber}
                    </span>
                  </span>
                  <Money cents={entryCashAmount(item)} />
                </button>
              ))
            )}
          </div>
        </section>
      </div>

      <button
        type="button"
        disabled={!canMatch}
        onClick={match}
        className="rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-white dark:text-slate-950"
      >
        Match selected pair
      </button>
    </div>
  );
}
