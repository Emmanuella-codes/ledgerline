import type { JournalEntry, JournalLine, LedgerState } from "./types";

type DraftEntry = Omit<JournalEntry, "id" | "entryNumber" | "lines"> & {
  id?: string;
  lines: Array<Omit<JournalLine, "id"> & { id?: string }>;
};

function lineId(entryNumber: number, index: number): string {
  return `je-${entryNumber}-line-${index + 1}`;
}

export function entryTotals(lines: Pick<JournalLine, "debitCents" | "creditCents">[]) {
  return lines.reduce(
    (totals, line) => ({
      debitCents: totals.debitCents + line.debitCents,
      creditCents: totals.creditCents + line.creditCents,
    }),
    { debitCents: 0, creditCents: 0 },
  );
}

export function postEntry(state: LedgerState, draft: DraftEntry): LedgerState {
  const totals = entryTotals(draft.lines);

  if (draft.lines.length < 2) {
    throw new Error("A journal entry requires at least two lines.");
  }

  if (totals.debitCents !== totals.creditCents) {
    throw new Error("Journal entry is unbalanced.");
  }

  if (totals.debitCents <= 0) {
    throw new Error("Journal entry must include a non-zero amount.");
  }

  const entryNumber = state.nextEntryNumber;
  const entry: JournalEntry = {
    ...draft,
    id: draft.id ?? `je-${entryNumber}`,
    entryNumber,
    lines: draft.lines.map((line, index) => ({
      ...line,
      id: line.id ?? lineId(entryNumber, index),
    })),
  };

  return {
    ...state,
    entries: [...state.entries, entry],
    nextEntryNumber: entryNumber + 1,
  };
}

export function reverseEntry(
  state: LedgerState,
  entryId: string,
  date: string,
  description?: string,
): LedgerState {
  const entry = state.entries.find((item) => item.id === entryId);

  if (!entry) {
    throw new Error("Entry not found.");
  }

  return postEntry(state, {
    date,
    description: description ?? `Reverse ${entry.description}`,
    source: "reversal",
    reversedEntryId: entry.id,
    lines: entry.lines.map((line) => ({
      accountId: line.accountId,
      debitCents: line.creditCents,
      creditCents: line.debitCents,
      memo: `Reverse ${entry.entryNumber}`,
    })),
  });
}
