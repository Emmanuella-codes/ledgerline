# LedgerDemo

Frontend-only accounting platform demo built with Next.js, TypeScript, Tailwind CSS, Zustand, and a pure double-entry accounting engine.

The app is static-friendly and uses seeded in-memory data. There is no backend, auth, or API layer.

## Features

- Dashboard with cash position, net income MTD, AR/AP metrics, AR aging, cash chart, and recent entries
- General ledger with account and date filters
- Chart of accounts grouped by account type with computed balances
- Journal entries with balanced-entry validation before posting
- Receivables and payables workflows that post payments through the ledger
- Bank reconciliation demo with matched and unmatched transactions
- Reports for Balance Sheet, P&L, and Cash Flow
- Responsive desktop sidebar and mobile navigation
- Light/dark mode toggle

## Architecture

The accounting engine lives in `src/engine` and has no React imports.

| File | Purpose |
| --- | --- |
| `types.ts` | Domain types for accounts, journal entries, invoices, bills, bank transactions, and ledger state |
| `posting.ts` | Posts immutable journal entries, validates debits equal credits, assigns entry numbers, and supports reversals |
| `trial-balance.ts` | Computes account balances from journal lines using each account's normal balance side |
| `reports.ts` | Computes Balance Sheet, P&L, and Cash Flow from ledger state |
| `money.ts` | Formats and handles integer-cent money values |

All money values are stored as integer cents. Entries are seeded and posted through `postEntry()`, so the ledger stays balanced by construction.

## App Structure

- `app/*/page.tsx` files are thin route wrappers.
- `src/components/*` is organized by feature area.
- `src/store/ledger-store.ts` owns the in-memory Zustand state and mutations.
- `src/data/seed.ts` contains the chart of accounts, invoices, bills, journal entries, and bank transactions.
- `src/types` re-exports shared domain types.
- `src/config/nav.ts` is the single navigation config used by desktop and mobile layouts.

## Routes

- `/` Dashboard
- `/general-ledger`
- `/chart-of-accounts`
- `/journal-entries`
- `/receivables`
- `/payables`
- `/reconciliation`
- `/reports`

## Run Locally

```bash
yarn install
yarn dev
```

Open `http://localhost:3000`.

## Validate

```bash
yarn test
yarn lint
yarn build
```

The engine tests cover:

- rejecting unbalanced entries
- trial balance behavior across account types
- seeded balance sheet equality
- P&L totals against hand-calculated fixtures

## Stack

- Next.js 16 App Router
- React 19
- TypeScript strict mode
- Tailwind CSS v4
- Zustand
- Recharts
- Lucide icons
- Radix/shadcn-style UI primitives
- Vitest
