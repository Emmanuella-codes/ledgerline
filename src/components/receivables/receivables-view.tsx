"use client";

import { useLedgerStore } from "@/src/store/ledger-store";
import { Money, StatusBadge } from "../ui/format";

function aging(dueDate: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(dueDate).getTime()) / 86400000));
}

export function ReceivablesView() {
  const { invoices, recordInvoicePayment } = useLedgerStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Receivables</h1>
        <p className="text-sm text-slate-500">Invoices with live payment posting to cash and AR.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr><th className="p-3">Invoice</th><th className="p-3">Customer</th><th className="p-3">Due</th><th className="p-3">Status</th><th className="p-3 text-right">Open</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {invoices.map((invoice) => {
              const outstanding = invoice.totalCents - invoice.paidCents;
              return (
                <tr key={invoice.id}>
                  <td className="p-3 font-medium">{invoice.invoiceNumber}</td>
                  <td className="p-3">{invoice.customer}</td>
                  <td className="p-3">{invoice.dueDate} <span className="text-slate-500">({aging(invoice.dueDate)}d)</span></td>
                  <td className="p-3"><StatusBadge status={invoice.status} /></td>
                  <td className="p-3 text-right"><Money cents={outstanding} /></td>
                  <td className="p-3 text-right">
                    <button type="button" disabled={outstanding <= 0} onClick={() => recordInvoicePayment(invoice.id, outstanding)} className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40">
                      Record payment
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
