import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export const DEMO_USER_ID = "clw1234567890abcdef123456"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const DATE_FORMATS = {
  display: "dd. MMM. yyyy",
  displayWithTime: "dd. MMM. yyyy HH:mm",
  compact: "dd.MM.yyyy",
  compactShort: "dd.MM.yy",
  compactWithTime: "dd.MM.yyyy HH:mm",
} as const

export function formatDate(
  date: Date | string | null | undefined,
  formatStr: string = DATE_FORMATS.display
): string {
  if (!date) return "-"
  const d = typeof date === "string" ? new Date(date) : date
  return format(d, formatStr)
}
