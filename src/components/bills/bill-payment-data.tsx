"use client";

import React, { useState, useCallback } from "react";
import {
  Copy,
  Check,
  CreditCard,
  Hash,
  Building2,
  User,
  FileText,
  Coins,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { type DisplayableBill } from "@/types/bill";
import { toast } from "sonner";

interface CopyableFieldProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

function CopyableField({
  label,
  value,
  icon,
  className,
  disabled = false,
}: CopyableFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (disabled || !value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Kopiranje nije uspelo");
    }
  }, [value, disabled]);

  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <div
          className={`bg-muted flex-1 rounded-md p-2 font-mono text-sm ${disabled ? "text-muted-foreground" : ""}`}
        >
          {value || (disabled ? "N/A" : "")}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          disabled={disabled || !value}
          className="shrink-0"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

interface EditableFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  className?: string;
  type?: "text" | "number";
  required?: boolean;
  placeholder?: string;
  error?: string;
  onBlur?: (value: string) => void;
  pattern?: string;
  maxLength?: number;
}

function EditableField({
  label,
  value,
  onChange,
  icon,
  className,
  type = "text",
  required = false,
  placeholder,
  error,
  onBlur,
  pattern,
  maxLength,
}: EditableFieldProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => onBlur?.(e.target.value)}
        placeholder={placeholder}
        pattern={pattern}
        maxLength={maxLength}
        className={`placeholder:text-muted-foreground font-mono text-sm placeholder:opacity-60 ${error ? "border-red-500 focus-visible:ring-red-500" : ""}`}
        required={required}
      />
      {error && (
        <p className="flex items-center gap-1 text-sm text-red-600">
          <span className="text-red-500">!</span>
          {error}
        </p>
      )}
    </div>
  );
}

export interface BillPaymentDataProps {
  bill: DisplayableBill;
  isEditable?: boolean;
  canEditAmount?: boolean;
  onFieldChange?: (field: string, value: string) => void;
  onFieldBlur?: (field: string, value: string) => void;
  validationErrors?: Record<string, string>;
}

export function BillPaymentData({
  bill,
  isEditable = false,
  canEditAmount = false,
  onFieldChange,
  onFieldBlur,
  validationErrors = {},
}: BillPaymentDataProps) {
  return (
    <div className="space-y-4">
      <h4 className="flex items-center gap-2 font-semibold">
        <CreditCard className="h-4 w-4" />
        {isEditable ? "Unos podataka za plaćanje" : "Podaci za plaćanje"}
        {isEditable && (
          <span className="text-muted-foreground ml-2 text-sm font-normal">
            (Obavezna polja *)
          </span>
        )}
      </h4>

      <div className="space-y-4">
        {isEditable ? (
          <EditableField
            label="Primalac"
            value={bill.recipientName}
            onChange={(value) => onFieldChange?.("recipientName", value)}
            onBlur={(value) => onFieldBlur?.("recipientName", value)}
            icon={<Building2 className="h-3 w-3" />}
            required
            placeholder="Unesite ime primaoca plaćanja"
            error={validationErrors.recipientName}
            maxLength={500}
          />
        ) : (
          <CopyableField
            label="Primalac"
            value={bill.recipientName}
            icon={<Building2 className="h-3 w-3" />}
          />
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {isEditable ? (
            <EditableField
              label="Račun primaoca"
              value={bill.recipientAccount}
              onChange={(value) => {
                // Only allow digits
                const digitsOnly = value.replace(/\D/g, "");
                onFieldChange?.("recipientAccount", digitsOnly);
              }}
              onBlur={(value) => onFieldBlur?.("recipientAccount", value)}
              icon={<Hash className="h-3 w-3" />}
              required
              placeholder="18 cifara (npr. 265441031000002317)"
              error={validationErrors.recipientAccount}
              pattern="[0-9]*"
              maxLength={18}
            />
          ) : (
            <CopyableField
              label="Račun primaoca"
              value={bill.recipientAccount}
              icon={<Hash className="h-3 w-3" />}
            />
          )}

          {isEditable || canEditAmount ? (
            <EditableField
              label="Iznos"
              value={Number(bill.amount).toString()}
              onChange={(value) => onFieldChange?.("amount", value)}
              onBlur={(value) => onFieldBlur?.("amount", value)}
              icon={<Coins className="h-3 w-3" />}
              type="number"
              required
              placeholder="0.00"
              error={validationErrors.amount}
            />
          ) : (
            <CopyableField
              label="Iznos"
              value={Number(bill.amount).toString()}
              icon={<Coins className="h-3 w-3" />}
            />
          )}
        </div>

        <div className="grid grid-cols-[30%_70%] gap-4">
          {isEditable ? (
            <EditableField
              label="Model"
              value={
                bill.referenceModel === "00" ? "" : (bill.referenceModel ?? "")
              }
              onChange={(value) => {
                const digitsOnly = value.replace(/\D/g, "").slice(0, 2);
                onFieldChange?.("referenceModel", digitsOnly);
              }}
              onBlur={(value) => onFieldBlur?.("referenceModel", value)}
              icon={<Hash className="h-3 w-3" />}
              placeholder="97, 11, ili ostaviti prazno"
              error={validationErrors.referenceModel}
              pattern="[0-9]*"
              maxLength={2}
            />
          ) : (
            <CopyableField
              label="Model"
              value={
                bill.referenceModel === "00" ? "" : (bill.referenceModel ?? "")
              }
              icon={<Hash className="h-3 w-3" />}
              disabled={!bill.referenceModel || bill.referenceModel === "00"}
            />
          )}

          {isEditable ? (
            <EditableField
              label="Poziv na broj"
              value={bill.referenceNumber ?? ""}
              onChange={(value) => onFieldChange?.("referenceNumber", value)}
              onBlur={(value) => onFieldBlur?.("referenceNumber", value)}
              icon={<Hash className="h-3 w-3" />}
              placeholder="Broj poziva na plaćanje"
              error={validationErrors.referenceNumber}
              maxLength={100}
            />
          ) : (
            bill.referenceNumber && (
              <CopyableField
                label="Poziv na broj"
                value={bill.referenceNumber}
                icon={<Hash className="h-3 w-3" />}
              />
            )
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {isEditable ? (
            <EditableField
              label="Šifra plaćanja"
              value={bill.paymentCode ?? ""}
              onChange={(value) => {
                const digitsOnly = value.replace(/\D/g, "").slice(0, 3);
                onFieldChange?.("paymentCode", digitsOnly);
              }}
              onBlur={(value) => onFieldBlur?.("paymentCode", value)}
              icon={<Hash className="h-3 w-3" />}
              placeholder="289, 122, itd."
              error={validationErrors.paymentCode}
              pattern="[0-9]*"
              maxLength={3}
            />
          ) : (
            bill.paymentCode && (
              <CopyableField
                label="Šifra plaćanja"
                value={bill.paymentCode}
                icon={<Hash className="h-3 w-3" />}
              />
            )
          )}
        </div>

        {(isEditable || bill.payerInfo) &&
          (isEditable ? (
            <EditableField
              label="Platilac"
              value={bill.payerInfo ?? ""}
              onChange={(value) => onFieldChange?.("payerInfo", value)}
              onBlur={(value) => onFieldBlur?.("payerInfo", value)}
              icon={<User className="h-3 w-3" />}
              placeholder="Ime platioca (opciono)"
              error={validationErrors.payerInfo}
              maxLength={500}
            />
          ) : (
            bill.payerInfo && (
              <CopyableField
                label="Platilac"
                value={bill.payerInfo}
                icon={<User className="h-3 w-3" />}
              />
            )
          ))}

        {(isEditable || bill.purpose) &&
          (isEditable ? (
            <EditableField
              label="Svrha plaćanja"
              value={bill.purpose ?? ""}
              onChange={(value) => onFieldChange?.("purpose", value)}
              onBlur={(value) => onFieldBlur?.("purpose", value)}
              icon={<FileText className="h-3 w-3" />}
              placeholder="Opis svrhe plaćanja (opciono)"
              error={validationErrors.purpose}
              maxLength={500}
            />
          ) : (
            bill.purpose && (
              <CopyableField
                label="Svrha plaćanja"
                value={bill.purpose}
                icon={<FileText className="h-3 w-3" />}
              />
            )
          ))}
      </div>
    </div>
  );
}
