import { z } from "zod";

export const createUtilityBillSchema = z.object({
  paymentType: z.enum(["PR", "PT", "PK", "EK"]),
  recipientAccount: z
    .string()
    .length(18)
    .regex(/^\d{18}$/),
  recipientName: z.string().min(1).max(500),
  amount: z.number().positive().max(99999999999999.99),

  payerInfo: z.string().max(500).optional().nullable(),
  paymentCode: z
    .string()
    .length(3)
    .regex(/^\d{3}$/)
    .optional()
    .nullable(),
  purpose: z.string().max(500).optional().nullable(),
  referenceNumber: z.string().max(100).optional().nullable(),
  referenceModel: z
    .string()
    .length(2)
    .regex(/^\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),

  rawQrData: z.string().min(1).optional().nullable(),
  isManualEntry: z.boolean().default(false),
  dueDate: z.date().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  tags: z
    .array(
      z.object({
        id: z.string().cuid(),
        name: z.string(),
        isSystem: z.boolean(),
      }),
    )
    .max(10)
    .default([]),
  status: z.enum(["PENDING", "PAID", "ARCHIVED"]).default("PENDING"),

  createdAt: z.date().optional(),
  scannedAt: z.date().optional().nullable(),

  billCategory: z
    .enum([
      "struja",
      "gas",
      "voda",
      "telekomunikacije",
      "grejanje",
      "otpad",
      "komunalne-usluge",
      "objedinjeni-račun",
      "obrazovanje",
      "ostalo",
    ])
    .default("ostalo"),
});

export const updateUtilityBillSchema = z.object({
  id: z.string().cuid(),
  status: z.enum(["PENDING", "PAID", "ARCHIVED"]).optional(),
  dueDate: z.date().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  tags: z
    .array(
      z.object({
        id: z.string().cuid(),
        name: z.string(),
        isSystem: z.boolean(),
      }),
    )
    .max(10)
    .optional(),
  createdAt: z.date().optional(),
  scannedAt: z.date().optional().nullable(),
  billCategory: z
    .enum([
      "struja",
      "gas",
      "voda",
      "telekomunikacije",
      "grejanje",
      "otpad",
      "komunalne-usluge",
      "objedinjeni-račun",
      "obrazovanje",
      "ostalo",
    ])
    .optional(),
});

export const getUtilityBillsSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(5).max(100).default(20),
  status: z.enum(["PENDING", "PAID", "ARCHIVED"]).optional(),
  search: z.string().max(100).optional(),
  sortBy: z
    .enum(["createdAt", "scannedAt", "dueDate", "amount"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),

  startDate: z.date().optional(),
  endDate: z.date().optional(),

  tagIds: z.array(z.string().cuid()).optional(),
});

export const getMonthlyStatsSchema = z.object({
  startDate: z.date(),
  endDate: z.date(),
});

export const getMonthlyTotalsSchema = z.object({
  startDate: z.date(),
  endDate: z.date(),
  fillMissingMonths: z.boolean().default(true),
});
