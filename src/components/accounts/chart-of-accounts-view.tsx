"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { trialBalance } from "@/src/engine/trial-balance";
import type { AccountType } from "@/src/engine/types";
import { useLedgerStore } from "@/src/store/ledger-store";
import { Money } from "../ui/format";

const groups: AccountType[] = ["asset", "liability", "equity", "revenue", "expense"];

export function ChartOfAccountsView() {
  const state = useLedgerStore();
  const [closed, setClosed] = useState<AccountType[]>([]);
  const balances = trialBalance(state.accounts, state.entries);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Chart of Accounts</h1>
        <p className="text-sm text-slate-500">Grouped account balances computed from the ledger.</p>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {groups.map((group) => {
          const rows = balances.filter((account) => account.type === group);
          const collapsed = closed.includes(group);

          return (
            <section key={group} className="border-b border-slate-100 last:border-b-0 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setClosed((current) => current.includes(group) ? current.filter((item) => item !== group) : [...current, group])}
                className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left text-sm font-semibold capitalize dark:bg-slate-800"
              >
                <span className="flex items-center gap-2">
                  {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  {group}
                </span>
                <Money cents={rows.reduce((sum, row) => sum + row.balanceCents, 0)} />
              </button>
              {!collapsed ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rows.map((account) => (
                        <tr key={account.id}>
                          <td className="p-3 font-mono text-xs text-slate-500">{account.code}</td>
                          <td className="p-3">{account.name}</td>
                          <td className="p-3 text-slate-500">{account.normalSide}</td>
                          <td className="p-3 text-right"><Money cents={account.balanceCents} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
