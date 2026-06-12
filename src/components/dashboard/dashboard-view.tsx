"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { balanceSheet, cashFlow, profitAndLoss } from "@/src/engine/reports";
import { formatCents } from "@/src/engine/money";
import { useMounted } from "@/src/hooks/use-mounted";
import { useLedgerStore } from "@/src/store/ledger-store";
import { Money, Skeleton } from "../ui/format";

function daysPastDue(dueDate: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(dueDate).getTime()) / 86400000));
}

function metricCards(state: ReturnType<typeof useLedgerStore.getState>) {
  const sheet = balanceSheet(state);
  const pnl = profitAndLoss(state, { start: "2026-06-01", end: "2026-06-30" });
  const ar = state.invoices.reduce((sum, invoice) => sum + invoice.totalCents - invoice.paidCents, 0);
  const ap30 = state.bills
    .filter((bill) => bill.status !== "paid" && daysPastDue(bill.dueDate) <= 30)
    .reduce((sum, bill) => sum + bill.totalCents - bill.paidCents, 0);

  return [
    { label: "Cash position", value: sheet.assets.find((item) => item.id === "cash")?.balanceCents ?? 0 },
    { label: "Net income MTD", value: pnl.totals.netIncomeCents },
    { label: "AR outstanding", value: ar },
    { label: "AP due 30d", value: ap30 },
  ];
}

function agingBuckets(state: ReturnType<typeof useLedgerStore.getState>) {
  const buckets = [
    { label: "Current", value: 0 },
    { label: "1-30", value: 0 },
    { label: "31-60", value: 0 },
    { label: "60+", value: 0 },
  ];

  state.invoices.forEach((invoice) => {
    const outstanding = invoice.totalCents - invoice.paidCents;
    const age = daysPastDue(invoice.dueDate);
    if (outstanding <= 0) return;
    const index = age === 0 ? 0 : age <= 30 ? 1 : age <= 60 ? 2 : 3;
    buckets[index].value += outstanding;
  });

  return buckets;
}

function cashChart(state: ReturnType<typeof useLedgerStore.getState>) {
  let running = 0;
  return cashFlow(state, { start: "2026-04-01", end: "2026-06-30" }).lines.map((line) => {
    running += line.amountCents;
    return { date: line.date.slice(5), cash: running / 100 };
  });
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-36" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-80 rounded-lg" />
        <Skeleton className="h-80 rounded-lg" />
      </section>
      <Skeleton className="h-48 rounded-lg" />
    </div>
  );
}

export function DashboardView() {
  const mounted = useMounted();
  const state = useLedgerStore();

  if (!mounted) return <DashboardSkeleton />;

  const buckets = agingBuckets(state);
  const maxBucket = Math.max(...buckets.map((b) => b.value), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-slate-500">Live accounting summary from posted journal entries.</p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards(state).map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              <Money cents={card.value} />
            </p>
          </div>
        ))}
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">Cash over time</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashChart(state)}>
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis
                  tickFormatter={(v) => `$${Number(v / 1000).toFixed(0)}k`}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip formatter={(v) => formatCents(Number(v) * 100)} />
                <Line type="monotone" dataKey="cash" stroke="#0f172a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">AR aging</h2>
          <div className="mt-5 space-y-4">
            {buckets.map((bucket) => (
              <div key={bucket.label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{bucket.label}</span>
                  <Money cents={bucket.value} />
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-slate-900 dark:bg-white"
                    style={{ width: `${(bucket.value / maxBucket) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold">Recent journal entries</h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {state.entries
            .slice(-5)
            .reverse()
            .map((entry) => (
              <div
                key={entry.id}
                className="grid gap-2 py-3 text-sm sm:grid-cols-[100px_1fr_120px]"
              >
                <span className="text-slate-500">{entry.date}</span>
                <span>{entry.description}</span>
                <span className="text-right tabular-nums">#{entry.entryNumber}</span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
