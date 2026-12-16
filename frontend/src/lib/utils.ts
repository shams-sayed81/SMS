import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSAR(amount: number, locale: "ar" | "en" = "ar"): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en-SA", {
    style: "currency",
    currency: "SAR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDateDual(
  date: Date | string,
  locale: "ar" | "en" = "ar",
  calendar: "hijri" | "gregorian" = "hijri"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const intlLocale =
    calendar === "hijri"
      ? `${locale === "ar" ? "ar-SA" : "en-SA"}-u-ca-islamic-umalqura`
      : locale === "ar"
        ? "ar-SA"
        : "en-SA";

  return new Intl.DateTimeFormat(intlLocale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}
