import type { Tag, BillStatus } from "@prisma/client";

export { type BillStatus } from "@prisma/client";
import type { ParsedBillData } from "@/lib/nbs-qr-parser";

export type PaymentType = "PR" | "PT" | "PK" | "EK";


export type QrScanResult =
  | { success: true; data: ParsedBillData }
  | {
      success: false;
      error: {
        code:
          | "INVALID_FORMAT"
          | "MISSING_FIELD"
          | "VALIDATION_ERROR"
          | "SCAN_ERROR";
        message: string;
        field?: string;
      };
    };

export interface ScannerOptions {
  facingMode?: "user" | "environment";
  width?: number;
  height?: number;
  fps?: number;
  qrbox?:
    | {
        width: number;
        height: number;
      }
    | number;
}

export interface PendingBill {
  id: string;
  paymentType: PaymentType;
  recipientAccount: string;
  recipientName: string;
  amount: number;
  currency: string;
  payerInfo: string | null;
  paymentCode: string | null;
  purpose: string | null;
  referenceNumber: string | null;
  referenceModel: string | null;
  createdAt?: Date;
  scannedAt: Date | null;
  dueDate: Date | null;
  status: BillStatus;
  notes: string | null;
  tags: Tag[];
  isManualEntry: boolean;
  rawQrData: string | null;
}

export interface TaggableBillData {
  recipientName: string;
  paymentType: PaymentType;
  amount: number;
}
