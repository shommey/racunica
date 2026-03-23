"use client";

import React, {
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import { formatDate } from "@/lib/utils";
import { Calendar, Hash } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BillPaymentData } from "@/components/bills/bill-payment-data";
import { BillMetaData } from "@/components/bills/bill-meta-data";
import { type DisplayableBill } from "@/types/bill";
import { type PaymentType } from "@/types/nbs-qr";
import {
  formatAmount,
  getDisplayStatus,
  generateUtilityBillTags,
  getStatusColor,
  getStatusIcon,
  getStatusText,
  truncateText,
} from "@/lib/bill";
import {
  validateManualBillForm,
  validateField,
  type ManualBillFormData,
} from "@/lib/schemas/manual-bill-validation";
import { useBillMutations } from "@/hooks/use-bill-mutations";
import { NbsIpsQrRenderer } from "./nbs-ips-qr-renderer";
import { UtilityIcon } from "./utility-icon";
import { useTagsStore } from "@/stores/use-tags-store";

export interface BillDetailedContentProps {
  bill?: DisplayableBill | null;
  isNewBill?: boolean;
  onBillSaved?: () => void;
  onStateChange?: (state: {
    canSave: boolean;
    hasChanges: boolean;
    isLoading: boolean;
  }) => void;
}

export interface BillDetailedContentRef {
  save: () => Promise<void>;
}

export const BillDetailedContent = forwardRef<
  BillDetailedContentRef,
  BillDetailedContentProps
>(({ bill, isNewBill = false, onBillSaved, onStateChange }, ref) => {
  const [editedBill, setEditedBill] = useState<Partial<DisplayableBill>>({});
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const canEditPaymentData = bill?.isManualEntry && isNewBill;
  const canEditAmount = bill && Number(bill.amount) <= 0 ? true : false;

  const { create, update, isCreating, isUpdating } = useBillMutations();

  const validationResult = useMemo(() => {
    if (!(canEditPaymentData || canEditAmount) || !bill)
      return { isValid: true, errors: {} };

    const currentBillData = { ...bill, ...editedBill };
    const formData: ManualBillFormData = {
      recipientName: currentBillData.recipientName,
      recipientAccount: currentBillData.recipientAccount,
      amount: Number(currentBillData.amount),
      payerInfo: currentBillData.payerInfo ?? undefined,
      paymentCode: currentBillData.paymentCode ?? undefined,
      purpose: currentBillData.purpose ?? undefined,
      referenceNumber: currentBillData.referenceNumber ?? undefined,
      referenceModel: currentBillData.referenceModel ?? undefined,
    };

    return validateManualBillForm(formData);
  }, [canEditPaymentData, canEditAmount, bill, editedBill]);

  const hasChanges = Object.keys(editedBill).length > 0;
  const isLoading = isCreating || isUpdating;
  const canSave =
    hasChanges &&
    (!(canEditPaymentData ?? canEditAmount) || validationResult.isValid);

  useImperativeHandle(ref, () => ({
    save: handleSave,
  }));

  useEffect(() => {
    onStateChange?.({ canSave, hasChanges, isLoading });
  }, [canSave, hasChanges, isLoading, onStateChange]);

  const { getSystemTags } = useTagsStore();

  if (!bill) return null;

  const categories = generateUtilityBillTags(
    { recipientName: bill.recipientName, paymentType: bill.paymentType as PaymentType, amount: Number(bill.amount) },
    getSystemTags(),
    true,
  );
  const category = categories[0];
  const displayStatus = getDisplayStatus(bill);
  const scannedDate = bill.scannedAt ? formatDate(bill.scannedAt) : null;
  const createdDate = "createdAt" in bill ? formatDate(bill.createdAt) : null;

  const handleSave = async () => {
    if (!bill) return;

    if ((canEditPaymentData || canEditAmount) && !validationResult.isValid) {
      setValidationErrors(validationResult.errors);
      return;
    }

    try {
      if (isNewBill) {
        const finalBillData = {
          ...bill,
          ...editedBill,
          billCategory: category?.name,
        };
        await create.mutateAsync(
          finalBillData as Parameters<typeof create.mutateAsync>[0],
        );
      } else {
        await update.mutateAsync({
          id: bill.id,
          ...editedBill,
          billCategory: category?.name,
        } as Parameters<typeof update.mutateAsync>[0]);
      }

      setEditedBill({});
      setValidationErrors({});
      onBillSaved?.();
    } catch {
      // Save failed, error will be shown via mutation state
    }
  };

  const handleFieldChange = (updates: Partial<DisplayableBill>) => {
    setEditedBill((prev) => ({ ...prev, ...updates }) as Partial<DisplayableBill>);
  };

  const handlePaymentFieldChange = (field: string, value: string) => {
    const fieldValue = field === "amount" ? Number(value) : value;
    setEditedBill((prev) => ({ ...prev, [field]: fieldValue }));

    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handlePaymentFieldBlur = (field: string, value: string) => {
    if (!(canEditPaymentData || canEditAmount)) return;

    let fieldValue: unknown = value;
    if (field === "amount") {
      fieldValue = value ? Number(value) : 0;
    }

    const validation = validateField(
      field as keyof ManualBillFormData,
      fieldValue,
    );

    if (!validation.isValid && validation.error) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: validation.error,
      }));
    } else {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div>
          <UtilityIcon category={category?.name} size={36} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-semibold">
            {truncateText(bill.recipientName, 35)}
          </h3>
          <p className="text-muted-foreground mt-1 text-sm">
            {bill.purpose ?? "Bez opisa"}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold">
            {formatAmount(Number(bill.amount))}
          </div>
          <Badge className={`mt-2 ${getStatusColor(displayStatus)}`}>
            {(() => {
              const IconComponent = getStatusIcon(displayStatus);
              return <IconComponent className="mr-1 h-3 w-3" />;
            })()}
            {getStatusText(displayStatus)}
          </Badge>
        </div>
      </div>

      <Separator />

      <BillPaymentData
        bill={{ ...bill, ...editedBill } as DisplayableBill}
        isEditable={canEditPaymentData}
        canEditAmount={canEditAmount}
        onFieldChange={handlePaymentFieldChange}
        onFieldBlur={handlePaymentFieldBlur}
        validationErrors={validationErrors}
      />

      {!bill.isManualEntry && bill.rawQrData && (
        <>
          <Separator />
          <div className="">
            <NbsIpsQrRenderer rawQrData={bill.rawQrData} />
          </div>
        </>
      )}

      <Separator />

      <BillMetaData
        bill={bill}
        editedBill={editedBill}
        onFieldChange={handleFieldChange}
        isNewBill={isNewBill}
      />

      <Separator />

      <div className="text-muted-foreground space-y-1 text-sm">
        <p className="flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          {bill.isManualEntry
            ? `Uneto ručno: ${createdDate}`
            : `Skenirano: ${scannedDate}`}
        </p>
        <p className="flex items-center gap-2">
          <Hash className="h-3 w-3" />
          Tip plaćanja: {bill.paymentType}
        </p>
      </div>
    </div>
  );
});

BillDetailedContent.displayName = "BillDetailedContent";
