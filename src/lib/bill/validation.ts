import { type ParsedBillData } from "@/lib/nbs-qr-parser";

export function isDuplicateCandidate(
  newBill: ParsedBillData,
  existingBills: Array<{
    referenceNumber?: string;
    amount: number;
    recipientAccount: string;
  }>,
): boolean {
  if (!newBill.referenceNumber) return false;

  return existingBills.some(
    (bill) =>
      bill.referenceNumber === newBill.referenceNumber &&
      Math.abs(bill.amount - newBill.amount) < 0.01 &&
      bill.recipientAccount === newBill.recipientAccount,
  );
}
