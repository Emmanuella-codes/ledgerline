"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { entryTotals } from "@/src/engine/posting";
import { useLedgerStore } from "@/src/store/ledger-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { EmptyState, Money } from "../ui/format";

type DraftLine = { accountId: string; debitCents: number; creditCents: number };

function defaultLines(): DraftLine[] {
  return [
    { accountId: "cash", debitCents: 0, creditCents: 0 },
    { accountId: "consulting", debitCents: 0, creditCents: 0 },
  ];
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function centsFromInput(value: string) {
  return Math.round((Number(value) || 0) * 100);
}

export function JournalEntriesView() {
  const { accounts, entries, postManualEntry } = useLedgerStore();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayIso);
  const [lines, setLines] = useState<DraftLine[]>(defaultLines);
  const totals = entryTotals(lines);
  const balanced = totals.debitCents > 0 && totals.debitCents === totals.creditCents;

  function updateLine(index: number, patch: Partial<DraftLine>) {
    setLines((current) =>
      current.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );
  }

  function resetForm() {
    setDescription("");
    setDate(todayIso());
    setLines(defaultLines());
  }

  function handleOpenChange(value: boolean) {
    if (!value) resetForm();
    setOpen(value);
  }

  function post() {
    postManualEntry({ date, description: description || "Manual journal entry", lines });
    setOpen(false);
    resetForm();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Journal Entries</h1>
          <p className="text-sm text-slate-500">Post balanced manual entries to the in-memory ledger.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-950"
        >
          <Plus className="h-4 w-4" /> New entry
        </button>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New journal entry</DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              {lines.map((line, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_120px_120px_40px]">
                  <select
                    value={line.accountId}
                    onChange={(e) => updateLine(index, { accountId: e.target.value })}
                    className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  >
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.code} {account.name}
                      </option>
                    ))}
                  </select>
                  <input
                    inputMode="decimal"
                    placeholder="Debit"
                    onChange={(e) =>
                      updateLine(index, {
                        debitCents: centsFromInput(e.target.value),
                        creditCents: 0,
                      })
                    }
                    className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-right text-sm dark:border-slate-700"
                  />
                  <input
                    inputMode="decimal"
                    placeholder="Credit"
                    onChange={(e) =>
                      updateLine(index, {
                        creditCents: centsFromInput(e.target.value),
                        debitCents: 0,
                      })
                    }
                    className="rounded-md border border-slate-200 bg-transparent px-3 py-2 text-right text-sm dark:border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
                    className="rounded-md border border-slate-200 p-2 dark:border-slate-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() =>
                  setLines((current) => [
                    ...current,
                    { accountId: "cash", debitCents: 0, creditCents: 0 },
                  ])
                }
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                + Add line
              </button>
              <div className="flex items-center gap-4 text-sm">
                <span className="tabular-nums">
                  Debits <Money cents={totals.debitCents} />
                </span>
                <span className="tabular-nums">
                  Credits <Money cents={totals.creditCents} />
                </span>
                <button
                  type="button"
                  disabled={!balanced}
                  onClick={post}
                  className="rounded-md bg-slate-950 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-slate-950"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {entries.length === 0 ? (
        <EmptyState title="No entries yet" detail="Post a journal entry using the New entry button above." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {entries
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="grid gap-2 p-4 text-sm sm:grid-cols-[100px_90px_1fr_120px]"
                >
                  <span className="text-slate-500">{entry.date}</span>
                  <span>#{entry.entryNumber}</span>
                  <span>{entry.description}</span>
                  <span className="text-right">{entry.lines.length} lines</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
