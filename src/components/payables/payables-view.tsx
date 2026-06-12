"use client";

import { useLedgerStore } from "@/src/store/ledger-store";
import { Money, StatusBadge } from "../ui/format";

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

export function PayablesView() {
  const { bills, recordBillPayment } = useLedgerStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Payables</h1>
        <p className="text-sm text-slate-500">Vendor bills with payments posted through AP and cash.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr><th className="p-3">Bill</th><th className="p-3">Vendor</th><th className="p-3">Due</th><th className="p-3">Status</th><th className="p-3 text-right">Open</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {bills.map((bill) => {
              const outstanding = bill.totalCents - bill.paidCents;
              return (
                <tr key={bill.id}>
                  <td className="p-3 font-medium">{bill.billNumber}</td>
                  <td className="p-3">{bill.vendor}</td>
                  <td className="p-3">{bill.dueDate} <span className="text-slate-500">({daysUntil(bill.dueDate)}d)</span></td>
                  <td className="p-3"><StatusBadge status={bill.status} /></td>
                  <td className="p-3 text-right"><Money cents={outstanding} /></td>
                  <td className="p-3 text-right">
                    <button type="button" disabled={outstanding <= 0} onClick={() => recordBillPayment(bill.id, outstanding)} className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40">
                      Pay bill
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
