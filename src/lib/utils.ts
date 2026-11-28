import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind CSS utility classes cleanly. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Generate a 24-hex ObjectId-compatible identifier. */
export function generateObjectId(): string {
  const bytes = Array.from({ length: 12 }, () => Math.floor(Math.random() * 256));
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Calculate discount percentage between original and current price. */
export function computeDiscountPercent(
  price: number,
  oldPrice?: number | null,
  basePrice?: number,
  storeDiscountApplied?: boolean,
  storeDiscountPercentage?: number
): { hasDiscount: boolean; originalPrice: number; percent: number } {
  const current = Number(price) || 0;
  const oldVal = Number(oldPrice) || 0;
  const baseVal = Number(basePrice) || current;
  const hasDiscount = storeDiscountApplied ? baseVal > current : oldVal > current && current > 0;
  const originalPrice = storeDiscountApplied ? baseVal : oldVal;
  const percent =
    storeDiscountApplied && storeDiscountPercentage && storeDiscountPercentage > 0
      ? storeDiscountPercentage
      : oldVal > current && current > 0
      ? Math.round(((oldVal - current) / oldVal) * 100)
      : 0;
  return { hasDiscount, originalPrice, percent };
}
