"use client";

import { useMemo, useState } from "react";
import { useLedgerStore } from "@/src/store/ledger-store";
import { EmptyState, Money } from "../ui/format";

function ZeroOrMoney({ cents }: { cents: number }) {
  if (cents === 0) {
    return <span className="text-slate-300 dark:text-slate-700">—</span>;
  }
  return <Money cents={cents} />;
}

export function GeneralLedgerView() {
  const { accounts, entries } = useLedgerStore();
  const [accountId, setAccountId] = useState("all");
  const [start, setStart] = useState("2026-04-01");
  const [end, setEnd] = useState("2026-06-30");
  const accountMap = new Map(accounts.map((account) => [account.id, account]));

  const lines = useMemo(
    () =>
      entries
        .flatMap((entry) => entry.lines.map((line) => ({ ...line, entry })))
        .filter((line) => accountId === "all" || line.accountId === accountId)
        .filter((line) => line.entry.date >= start && line.entry.date <= end),
    [accountId, entries, start, end],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">General Ledger</h1>
        <p className="text-sm text-slate-500">Every posted debit and credit line.</p>
      </div>
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
        <select
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        >
          <option value="all">All accounts</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.code} {account.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
        <input
          type="date"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />
      </div>

      {lines.length === 0 ? (
        <EmptyState
          title="No matching lines"
          detail="Try adjusting the account filter or date range."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Entry</th>
                <th className="p-3">Account</th>
                <th className="p-3 text-right">Debit</th>
                <th className="p-3 text-right">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {lines.map((line) => (
                <tr key={line.id}>
                  <td className="p-3 text-slate-500">{line.entry.date}</td>
                  <td className="p-3">{line.entry.description}</td>
                  <td className="p-3">
                    {accountMap.get(line.accountId)?.code}{" "}
                    {accountMap.get(line.accountId)?.name}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    <ZeroOrMoney cents={line.debitCents} />
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    <ZeroOrMoney cents={line.creditCents} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
