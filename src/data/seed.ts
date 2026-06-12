import { postEntry } from "@/src/engine/posting";
import type { Account, BankTransaction, Bill, Invoice, LedgerState } from "@/src/engine/types";

export const accounts: Account[] = [
  { id: "cash", code: "1000", name: "Operating Cash", type: "asset", normalSide: "debit" },
  { id: "ar", code: "1100", name: "Accounts Receivable", type: "asset", normalSide: "debit" },
  { id: "prepaid", code: "1200", name: "Prepaid Expenses", type: "asset", normalSide: "debit" },
  { id: "equipment", code: "1500", name: "Equipment", type: "asset", normalSide: "debit" },
  { id: "ap", code: "2000", name: "Accounts Payable", type: "liability", normalSide: "credit" },
  { id: "tax", code: "2100", name: "Sales Tax Payable", type: "liability", normalSide: "credit" },
  { id: "payroll-liab", code: "2200", name: "Payroll Liabilities", type: "liability", normalSide: "credit" },
  { id: "loan", code: "2500", name: "Notes Payable", type: "liability", normalSide: "credit" },
  { id: "owner-capital", code: "3000", name: "Owner Capital", type: "equity", normalSide: "credit" },
  { id: "draws", code: "3100", name: "Owner Draws", type: "equity", normalSide: "debit" },
  { id: "consulting", code: "4000", name: "Consulting Revenue", type: "revenue", normalSide: "credit" },
  { id: "support", code: "4100", name: "Support Revenue", type: "revenue", normalSide: "credit" },
  { id: "training", code: "4200", name: "Training Revenue", type: "revenue", normalSide: "credit" },
  { id: "subcontractors", code: "5000", name: "Subcontractors", type: "expense", normalSide: "debit" },
  { id: "payroll", code: "5100", name: "Payroll Expense", type: "expense", normalSide: "debit" },
  { id: "rent", code: "5200", name: "Office Rent", type: "expense", normalSide: "debit" },
  { id: "software", code: "5300", name: "Software", type: "expense", normalSide: "debit" },
  { id: "marketing", code: "5400", name: "Marketing", type: "expense", normalSide: "debit" },
  { id: "travel", code: "5500", name: "Travel", type: "expense", normalSide: "debit" },
  { id: "insurance", code: "5600", name: "Insurance", type: "expense", normalSide: "debit" },
  { id: "meals", code: "5700", name: "Meals", type: "expense", normalSide: "debit" },
  { id: "bank-fees", code: "5800", name: "Bank Fees", type: "expense", normalSide: "debit" },
  { id: "supplies", code: "5900", name: "Office Supplies", type: "expense", normalSide: "debit" },
  { id: "utilities", code: "6000", name: "Utilities", type: "expense", normalSide: "debit" },
  { id: "professional", code: "6100", name: "Professional Fees", type: "expense", normalSide: "debit" },
];

export const invoices: Invoice[] = [
  { id: "inv-1001", customer: "Northstar Labs", invoiceNumber: "INV-1001", issueDate: "2026-04-04", dueDate: "2026-05-04", totalCents: 820000, paidCents: 820000, revenueAccountId: "consulting", status: "paid" },
  { id: "inv-1002", customer: "Brightline Foods", invoiceNumber: "INV-1002", issueDate: "2026-04-22", dueDate: "2026-05-22", totalCents: 520000, paidCents: 260000, revenueAccountId: "support", status: "partial" },
  { id: "inv-1003", customer: "Cedar Health", invoiceNumber: "INV-1003", issueDate: "2026-05-15", dueDate: "2026-06-14", totalCents: 960000, paidCents: 0, revenueAccountId: "consulting", status: "open" },
  { id: "inv-1004", customer: "Atlas Studio", invoiceNumber: "INV-1004", issueDate: "2026-06-03", dueDate: "2026-07-03", totalCents: 410000, paidCents: 0, revenueAccountId: "training", status: "open" },
];

export const bills: Bill[] = [
  { id: "bill-501", vendor: "Acme Contractors", billNumber: "BILL-501", issueDate: "2026-04-10", dueDate: "2026-05-10", totalCents: 240000, paidCents: 240000, expenseAccountId: "subcontractors", status: "paid" },
  { id: "bill-502", vendor: "CloudSuite", billNumber: "BILL-502", issueDate: "2026-05-01", dueDate: "2026-05-31", totalCents: 68000, paidCents: 68000, expenseAccountId: "software", status: "paid" },
  { id: "bill-503", vendor: "Design Legal LLP", billNumber: "BILL-503", issueDate: "2026-05-24", dueDate: "2026-06-23", totalCents: 125000, paidCents: 0, expenseAccountId: "professional", status: "open" },
  { id: "bill-504", vendor: "Metro Office", billNumber: "BILL-504", issueDate: "2026-06-01", dueDate: "2026-06-15", totalCents: 120000, paidCents: 0, expenseAccountId: "rent", status: "open" },
];

const baseState: LedgerState = {
  accounts,
  entries: [],
  invoices,
  bills,
  bankTransactions: [],
  nextEntryNumber: 1001,
};

function seedEntries(state: LedgerState) {
  const drafts = [
    ["2026-04-01", "Owner contribution", "seed", [["cash", 2500000, 0], ["owner-capital", 0, 2500000]]],
    ["2026-04-04", "Invoice INV-1001 issued", "invoice:inv-1001", [["ar", 820000, 0], ["consulting", 0, 820000]]],
    ["2026-04-05", "April rent paid", "expense", [["rent", 120000, 0], ["cash", 0, 120000]]],
    ["2026-04-10", "Acme Contractors bill", "bill:bill-501", [["subcontractors", 240000, 0], ["ap", 0, 240000]]],
    ["2026-04-18", "Payroll run", "payroll", [["payroll", 420000, 0], ["cash", 0, 420000]]],
    ["2026-04-22", "Invoice INV-1002 issued", "invoice:inv-1002", [["ar", 520000, 0], ["support", 0, 520000]]],
    ["2026-04-28", "Payment received INV-1001", "payment:inv-1001", [["cash", 820000, 0], ["ar", 0, 820000]]],
    ["2026-05-01", "CloudSuite bill", "bill:bill-502", [["software", 68000, 0], ["ap", 0, 68000]]],
    ["2026-05-03", "Bill payment BILL-501", "bill-payment:bill-501", [["ap", 240000, 0], ["cash", 0, 240000]]],
    ["2026-05-06", "May rent paid", "expense", [["rent", 120000, 0], ["cash", 0, 120000]]],
    ["2026-05-12", "Partial payment INV-1002", "payment:inv-1002", [["cash", 260000, 0], ["ar", 0, 260000]]],
    ["2026-05-15", "Invoice INV-1003 issued", "invoice:inv-1003", [["ar", 960000, 0], ["consulting", 0, 960000]]],
    ["2026-05-18", "Bill payment BILL-502", "bill-payment:bill-502", [["ap", 68000, 0], ["cash", 0, 68000]]],
    ["2026-05-24", "Design Legal bill", "bill:bill-503", [["professional", 125000, 0], ["ap", 0, 125000]]],
    ["2026-05-29", "May payroll run", "payroll", [["payroll", 450000, 0], ["cash", 0, 450000]]],
    ["2026-06-01", "Metro Office bill", "bill:bill-504", [["rent", 120000, 0], ["ap", 0, 120000]]],
    ["2026-06-03", "Invoice INV-1004 issued", "invoice:inv-1004", [["ar", 410000, 0], ["training", 0, 410000]]],
    ["2026-06-07", "Marketing campaign", "expense", [["marketing", 95000, 0], ["cash", 0, 95000]]],
    ["2026-06-10", "Bank service charge", "bank", [["bank-fees", 3500, 0], ["cash", 0, 3500]]],
  ] as const;

  return drafts.reduce(
    (current, [date, description, source, lines]) =>
      postEntry(current, {
        date,
        description,
        source,
        lines: lines.map(([accountId, debitCents, creditCents]) => ({
          accountId,
          debitCents,
          creditCents,
        })),
      }),
    state,
  );
}

export function createSeedState(): LedgerState {
  const posted = seedEntries(baseState);
  const bankTransactions: BankTransaction[] = [
    { id: "bank-1", date: "2026-04-01", description: "Owner deposit", amountCents: 2500000, matchedEntryId: "je-1001" },
    { id: "bank-2", date: "2026-04-28", description: "Northstar Labs payment", amountCents: 820000, matchedEntryId: "je-1007" },
    { id: "bank-3", date: "2026-05-03", description: "ACH Acme Contractors", amountCents: -240000, matchedEntryId: "je-1009" },
    { id: "bank-4", date: "2026-05-12", description: "Brightline Foods payment", amountCents: 260000, matchedEntryId: "je-1011" },
    { id: "bank-5", date: "2026-05-18", description: "CloudSuite ACH", amountCents: -68000, matchedEntryId: "je-1013" },
    { id: "bank-6", date: "2026-05-29", description: "Payroll batch", amountCents: -450000, matchedEntryId: "je-1015" },
    { id: "bank-7", date: "2026-06-07", description: "Marketing card", amountCents: -95000, matchedEntryId: "je-1018" },
    { id: "bank-8", date: "2026-06-10", description: "Bank service charge", amountCents: -3500, matchedEntryId: "je-1019" },
    { id: "bank-9", date: "2026-06-11", description: "Unmatched client wire", amountCents: 175000 },
    { id: "bank-10", date: "2026-06-12", description: "Unmatched card spend", amountCents: -4210 },
  ];

  return { ...posted, bankTransactions };
}
