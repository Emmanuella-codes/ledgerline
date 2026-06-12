import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  FileText,
  Landmark,
  ReceiptText,
  Scale,
} from "lucide-react";

export const navItems = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/general-ledger", label: "General Ledger", icon: BookOpen },
  { href: "/chart-of-accounts", label: "Chart of Accounts", icon: Building2 },
  { href: "/journal-entries", label: "Journal Entries", icon: ClipboardList },
  { href: "/receivables", label: "Receivables", icon: ReceiptText },
  { href: "/payables", label: "Payables", icon: FileText },
  { href: "/reconciliation", label: "Reconciliation", icon: Landmark },
  { href: "/reports", label: "Reports", icon: Scale },
];
