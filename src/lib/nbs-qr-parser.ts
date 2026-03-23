import { z } from "zod";
import type { PaymentType } from "@/types/nbs-qr";

/**
 * NBS IPS QR Code Parser
 *
 * Parses Serbian National Bank (NBS) Instant Payment System (IPS) QR codes
 * Format: K:PR|V:01|C:1|R:845000000040484987|N:JP EPS BEOGRAD|I:RSD3596,13|...
 *
 * Based on NBS IPS QR Code specification (February 2023)
 */

const nbsQrSchema = z.object({
  K: z.enum(["PR", "PT", "PK", "EK"], {
    description: "Payment type identifier",
  }),
  V: z.literal("01", {
    description: "QR code version (always 01)",
  }),
  C: z.literal("1", {
    description: "Character set (UTF-8)",
  }),
  R: z.string().regex(/^\d{18}$/, {
    message: "Serbian bank account must be exactly 18 digits",
  }),
  N: z.string().min(1).max(500, {
    message: "Recipient name cannot exceed 500 characters",
  }),
  I: z.string().regex(/^RSD\d{1,14}(,\d{2})?$/, {
    message: "Amount must be in format RSDxxxx,xx",
  }),

  P: z.string().max(500).optional(), // Payer info
  SF: z
    .string()
    .regex(/^\d{3}$/)
    .optional(), // Payment code
  S: z.string().max(500).optional(), // Purpose
  RO: z.string().max(100).optional(), // Reference number
});

export type NbsQrData = z.infer<typeof nbsQrSchema>;

export interface ParsedBillData {
  paymentType: PaymentType;
  recipientAccount: string;
  recipientName: string;
  amount: number;
  currency: string;

  payerInfo?: string;
  paymentCode?: string;
  purpose?: string;
  referenceNumber?: string;
  referenceModel?: string;

  rawQrData: string;
  version: string;
  charset: string;
}

export class NbsQrParserError extends Error {
  constructor(
    message: string,
    public code: "INVALID_FORMAT" | "MISSING_FIELD" | "VALIDATION_ERROR",
    public field?: string,
  ) {
    super(message);
    this.name = "NbsQrParserError";
  }
}

export function parseNbsQrCode(qrText: string): ParsedBillData {
  if (!qrText || typeof qrText !== "string") {
    throw new NbsQrParserError("QR code text is required", "INVALID_FORMAT");
  }

  const fields = qrText.split("|");
  const parsedFields: Record<string, string> = {};

  for (const field of fields) {
    const colonIndex = field.indexOf(":");
    if (colonIndex === -1) {
      throw new NbsQrParserError(
        `Invalid field format: ${field}`,
        "INVALID_FORMAT",
        field,
      );
    }

    const key = field.substring(0, colonIndex).trim();
    const value = field.substring(colonIndex + 1).trim();

    if (!key || !value) {
      throw new NbsQrParserError(
        `Empty field or value: ${field}`,
        "INVALID_FORMAT",
        field,
      );
    }

    parsedFields[key] = value;
  }

  try {
    const validated = nbsQrSchema.parse(parsedFields);

    const amountRegex = /^RSD(\d{1,14})(,(\d{2}))?$/;
    const amountMatch = amountRegex.exec(validated.I);
    if (!amountMatch) {
      throw new NbsQrParserError(
        `Invalid amount format: ${validated.I}`,
        "VALIDATION_ERROR",
        "I",
      );
    }

    const wholePart = parseInt(amountMatch[1]!, 10);
    const decimalPart = amountMatch[3] ? parseInt(amountMatch[3], 10) : 0;
    const amount = wholePart + decimalPart / 100;

    const referenceData = validated.RO
      ? parseReferenceNumber(validated.RO)
      : null;

    return {
      paymentType: validated.K,
      recipientAccount: validated.R,
      recipientName: validated.N,
      amount: amount,
      currency: "RSD",
      payerInfo: validated.P,
      paymentCode: validated.SF,
      purpose: validated.S,
      referenceNumber: referenceData?.number,
      referenceModel: referenceData?.model,
      rawQrData: qrText,
      version: validated.V,
      charset: validated.C,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      if (!firstError) {
        throw new NbsQrParserError(
          "Validation error occurred",
          "VALIDATION_ERROR",
        );
      }
      throw new NbsQrParserError(
        `Validation error: ${firstError.message}`,
        "VALIDATION_ERROR",
        firstError.path[0]?.toString(),
      );
    }
    throw error;
  }
}

export function parseReferenceNumber(
  roField: string,
): { model: string; number: string } | null {
  if (!roField || roField.length < 2) {
    return null;
  }

  const modelCode = roField.substring(0, 2);
  const referenceNumber = roField.substring(2);

  return {
    model: modelCode === "00" ? "" : modelCode,
    number: referenceNumber,
  };
}

export function validateSerbianAccount(account: string): boolean {
  return /^\d{18}$/.test(account);
}

export function getPaymentTypeDescription(type: PaymentType): string {
  const descriptions: Record<PaymentType, string> = {
    PR: "Račun za plaćanje (Payment Request)",
    PT: "POS terminal prikaz (Point of Sale)",
    PK: "Kupac prikazuje QR (Customer Display)",
    EK: "E-commerce aplikacija (E-commerce)",
  };

  return descriptions[type];
}

export function createExampleQrCode(): string {
  return "K:PR|V:01|C:1|R:845000000040484987|N:JP EPS BEOGRAD BALKANSKA 13|I:RSD3596,13|P:MRĐO MAČKATOVIĆ ŽUPSKA 13 BEOGRAD 6|SF:189|S:UPLATA PO RAČUNU ZA EL. ENERGIJU|RO:97163220000111111111000";
}
