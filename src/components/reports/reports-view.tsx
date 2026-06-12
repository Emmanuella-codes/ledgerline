"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { balanceSheet, cashFlow, profitAndLoss } from "@/src/engine/reports";
import { useMounted } from "@/src/hooks/use-mounted";
import { useLedgerStore } from "@/src/store/ledger-store";
import { Money, Skeleton } from "../ui/format";

type Tab = "balance" | "pnl" | "cash";

function ReportRows({
  rows,
}: {
  rows: Array<{ id: string; code: string; name: string; balanceCents: number }>;
}) {
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {rows.map((row) => (
        <div key={row.id} className="grid grid-cols-[80px_1fr_auto] gap-3 py-2 text-sm">
          <span className="font-mono text-xs text-slate-500">{row.code}</span>
          <span>{row.name}</span>
          <Money cents={row.balanceCents} />
        </div>
      ))}
    </div>
  );
}

function ReportsSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-28" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <Skeleton className="h-10 w-64 rounded-lg" />
      <Skeleton className="h-72 rounded-lg" />
    </div>
  );
}

export function ReportsView() {
  const mounted = useMounted();
  const state = useLedgerStore();
  const [tab, setTab] = useState<Tab>("balance");
  const [start, setStart] = useState("2026-04-01");
  const [end, setEnd] = useState("2026-06-30");

  if (!mounted) return <ReportsSkeleton />;

  const sheet = balanceSheet(state);
  const pnl = profitAndLoss(state, { start, end });
  const cash = cashFlow(state, { start, end });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reports</h1>
          <p className="text-sm text-slate-500">Financial statements rendered from ledger state.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
        {(
          [
            ["balance", "Balance Sheet"],
            ["pnl", "P&L"],
            ["cash", "Cash Flow"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-md px-3 py-2 text-sm font-medium ${
              tab === value
                ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "balance" ? (
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-6 lg:grid-cols-3">
            <div>
              <h2 className="mb-3 text-sm font-semibold">Assets</h2>
              <ReportRows rows={sheet.assets} />
            </div>
            <div>
              <h2 className="mb-3 text-sm font-semibold">Liabilities</h2>
              <ReportRows rows={sheet.liabilities} />
            </div>
            <div>
              <h2 className="mb-3 text-sm font-semibold">Equity</h2>
              <ReportRows rows={sheet.equity} />
              <div className="mt-2 grid grid-cols-[1fr_auto] text-sm">
                <span>Retained earnings</span>
                <Money cents={sheet.retainedEarningsCents} />
              </div>
            </div>
          </div>
          <footer className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <span
              className={`flex items-center gap-2 ${sheet.isBalanced ? "text-emerald-700" : "text-red-600"}`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {sheet.isBalanced ? "Balanced" : "Out of balance"}
            </span>
            <span>
              Assets <Money cents={sheet.totals.assetsCents} /> = Liabilities + Equity{" "}
              <Money cents={sheet.totals.liabilitiesCents + sheet.totals.equityCents} />
            </span>
          </footer>
        </section>
      ) : null}

      {tab === "pnl" ? (
        <section className="grid gap-6 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 text-sm font-semibold">Revenue</h2>
            <ReportRows rows={pnl.revenue} />
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold">Expenses</h2>
            <ReportRows rows={pnl.expenses} />
          </div>
          <div className="border-t border-slate-100 pt-4 text-right text-sm font-semibold dark:border-slate-800 lg:col-span-2">
            Net income <Money cents={pnl.totals.netIncomeCents} />
          </div>
        </section>
      ) : null}

      {tab === "cash" ? (
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {cash.lines.map((line, index) => (
              <div
                key={`${line.date}-${index}`}
                className="grid gap-2 py-3 text-sm sm:grid-cols-[110px_1fr_auto]"
              >
                <span className="text-slate-500">{line.date}</span>
                <span>{line.description}</span>
                <Money cents={line.amountCents} />
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-4 text-right text-sm font-semibold dark:border-slate-800">
            Net cash movement <Money cents={cash.totalCents} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
