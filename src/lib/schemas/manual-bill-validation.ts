import { z } from "zod";

const serbianBankAccountSchema = z
  .string()
  .regex(/^\d{18}$/, "Račun mora imati tačno 18 cifara")
  .refine((value) => {
    if (value === "000000000000000000") return false;
    return true;
  }, "Nevažeći broj računa");

const paymentCodeSchema = z
  .string()
  .regex(/^\d{3}$/, "Šifra plaćanja mora imati tačno 3 cifre")
  .optional()
  .or(z.literal(""));

const referenceModelSchema = z
  .string()
  .regex(/^\d{2}$/, "Model mora imati tačno 2 cifre")
  .optional()
  .or(z.literal(""));

export const manualBillValidationSchema = z.object({
  recipientName: z
    .string()
    .min(1, "Primalac je obavezno polje")
    .max(500, "Primalac ne može imati više od 500 karaktera"),
  
  recipientAccount: serbianBankAccountSchema,
  
  amount: z
    .number({ invalid_type_error: "Iznos mora biti broj" })
    .positive("Iznos mora biti veći od 0")
    .max(99999999999999.99, "Iznos je prevelik"),
  
  payerInfo: z
    .string()
    .max(500, "Platilac ne može imati više od 500 karaktera")
    .optional()
    .or(z.literal("")),
  
  paymentCode: paymentCodeSchema,
  
  purpose: z
    .string()
    .max(500, "Svrha plaćanja ne može imati više od 500 karaktera")
    .optional()
    .or(z.literal("")),
  
  referenceNumber: z
    .string()
    .max(100, "Poziv na broj ne može imati više od 100 karaktera")
    .optional()
    .or(z.literal("")),
  
  referenceModel: referenceModelSchema,
});

export type ManualBillFormData = z.infer<typeof manualBillValidationSchema>;

export function validateField(fieldName: keyof ManualBillFormData, value: unknown) {
  try {
    const fieldSchema = manualBillValidationSchema.shape[fieldName];
    fieldSchema.parse(value);
    return { isValid: true, error: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { 
        isValid: false, 
        error: error.errors[0]?.message ?? "Nevažeća vrednost" 
      };
    }
    return { isValid: false, error: "Nevažeća vrednost" };
  }
}

export function validateManualBillForm(data: Partial<ManualBillFormData>) {
  try {
    manualBillValidationSchema.parse(data);
    return { isValid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path.length > 0) {
          errors[err.path[0] as string] = err.message;
        }
      });
      return { isValid: false, errors };
    }
    return { isValid: false, errors: { general: "Nevažeći podaci" } };
  }
}