/** Formats a numeric INR value using Indian numbering grouping (e.g. ₹12,45,320). */
export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(safe);
}

/** Formats a margin percentage to 1 decimal place (e.g. 43.6%). */
export function formatMargin(margin: number): string {
  const safe = Number.isFinite(margin) ? margin : 0;
  return `${safe.toFixed(1)}%`;
}
