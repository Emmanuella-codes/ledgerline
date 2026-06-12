export const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCents(cents: number): string {
  return usdFormatter.format(cents / 100);
}

export function addCents(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0);
}

export function absCents(cents: number): number {
  return Math.abs(cents);
}

export function dollarsToCents(value: number): number {
  return Math.round(value * 100);
}
