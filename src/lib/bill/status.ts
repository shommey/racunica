import { CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { type BillStatus } from "@/types/nbs-qr";

export function getDisplayStatus(bill: {
  status: BillStatus;
  dueDate?: Date | null;
}): BillStatus | "OVERDUE" {
  if (bill.status === "PAID" || bill.status === "ARCHIVED") {
    return bill.status;
  }

  if (bill.status === "PENDING" && bill.dueDate) {
    const today = new Date();
    const dueDate = new Date(bill.dueDate);
    if (dueDate < today) {
      return "OVERDUE";
    }
  }

  return bill.status;
}

export function getStatusColor(status: BillStatus | "OVERDUE"): string {
  switch (status) {
    case "PAID":
      return "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800";
    case "PENDING":
      return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800";
    case "OVERDUE":
      return "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
    case "ARCHIVED":
      return "bg-zinc-200 text-zinc-800 border-zinc-400 dark:bg-zinc-800/40 dark:text-zinc-400 dark:border-zinc-700";
    default:
      return "bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800/40 dark:text-zinc-400 dark:border-zinc-700";
  }
}

export function getStatusIcon(status: BillStatus | "OVERDUE") {
  switch (status) {
    case "PAID":
      return CheckCircle;
    case "PENDING":
      return Clock;
    case "OVERDUE":
      return AlertTriangle;
    case "ARCHIVED":
      return Clock;
    default:
      return Clock;
  }
}

export function getStatusText(status: BillStatus | "OVERDUE"): string {
  switch (status) {
    case "PAID":
      return "Plaćeno";
    case "PENDING":
      return "Neplaćeno";
    case "OVERDUE":
      return "Prekoračeno";
    case "ARCHIVED":
      return "Arhivirano";
    default:
      return "Nepoznato";
  }
}
