export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";
export type BalanceSide = "debit" | "credit";

export type Account = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  normalSide: BalanceSide;
};

export type JournalLine = {
  id: string;
  accountId: string;
  debitCents: number;
  creditCents: number;
  memo?: string;
};

export type JournalEntry = {
  id: string;
  entryNumber: number;
  date: string;
  description: string;
  source?: string;
  reversedEntryId?: string;
  lines: JournalLine[];
};

export type InvoiceStatus = "open" | "partial" | "paid";
export type BillStatus = "open" | "partial" | "paid";

export type Invoice = {
  id: string;
  customer: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  totalCents: number;
  paidCents: number;
  revenueAccountId: string;
  status: InvoiceStatus;
};

export type Bill = {
  id: string;
  vendor: string;
  billNumber: string;
  issueDate: string;
  dueDate: string;
  totalCents: number;
  paidCents: number;
  expenseAccountId: string;
  status: BillStatus;
};

export type BankTransaction = {
  id: string;
  date: string;
  description: string;
  amountCents: number;
  matchedEntryId?: string;
};

export type LedgerState = {
  accounts: Account[];
  entries: JournalEntry[];
  invoices: Invoice[];
  bills: Bill[];
  bankTransactions: BankTransaction[];
  nextEntryNumber: number;
};

export type Period = {
  start: string;
  end: string;
};
