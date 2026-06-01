export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatScore(value: number): string {
  return value.toFixed(2);
}

export function formatRateLabel(metric: string): string {
  return metric
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())
    .trim();
}

export function formatFilterDateRange(from?: string, to?: string): string {
  if (!from && !to) return '';
  if (from && to) return `${from} → ${to}`;
  return from ?? to ?? '';
}
