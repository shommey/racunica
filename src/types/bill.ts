import type { RouterOutputs } from "@/trpc/react";
import type { PendingBill } from "@/types/nbs-qr";

export type BillListItem = RouterOutputs["utilityBill"]["getAll"]["bills"][number];

export type BillDetail = RouterOutputs["utilityBill"]["getById"];

export type DisplayableBill = BillDetail | PendingBill;
