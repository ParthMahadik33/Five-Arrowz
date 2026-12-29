/**
 * Integer-paise monetary helpers for server-side tariff, tax, and payment math.
 * Avoids floating-point rounding drift across booking calculations and Razorpay orders.
 */

export const PAISE_PER_RUPEE = 100;

/**
 * Converts whole or decimal INR rupees into non-negative integer paise.
 */
export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new RangeError(`Expected a non-negative rupee amount, received: ${rupees}`);
  }
  return Math.round(rupees * PAISE_PER_RUPEE);
}

/**
 * Parses a formatted tariff string from hotel-data.ts (e.g. "₹3,999/-")
 * into non-negative integer paise (e.g. 399900).
 */
export function parseTariffStringToPaise(tariffLabel: string): number {
  const digitsOnly = tariffLabel.replace(/[^\d]/g, "");
  const rupees = Number.parseInt(digitsOnly, 10);
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new RangeError(`Unable to parse tariff string to paise: "${tariffLabel}"`);
  }
  return rupees * PAISE_PER_RUPEE;
}

/**
 * Converts integer paise back to INR rupees.
 */
export function paiseToRupees(paise: number): number {
  return paise / PAISE_PER_RUPEE;
}

/**
 * Formats integer paise as Indian Rupees (e.g. 399900 -> "₹3,999").
 */
export function formatPaiseInr(paise: number, includeDecimals = false): string {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(rupees);
}

/**
 * Calculates integer tax in paise from a non-negative subtotal and percentage rate.
 */
export function calculateTaxPaise(subtotalPaise: number, taxPercent: number): number {
  if (!Number.isInteger(subtotalPaise) || subtotalPaise < 0) {
    throw new RangeError("subtotalPaise must be a non-negative integer.");
  }
  if (!Number.isFinite(taxPercent) || taxPercent < 0) {
    throw new RangeError("taxPercent must be a non-negative number.");
  }
  return Math.round((subtotalPaise * taxPercent) / 100);
}
