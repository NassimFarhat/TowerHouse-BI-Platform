export const CHART_PALETTE = {
  primary: '#4f8ff7',
  secondary: '#34d399',
  tertiary: '#fbbf24',
  quaternary: '#a78bfa',
  negative: '#f87171',
  cyan: '#22d3ee',
} as const;

export const CHART_PALETTE_ARRAY = [
  CHART_PALETTE.primary,
  CHART_PALETTE.secondary,
  CHART_PALETTE.tertiary,
  CHART_PALETTE.quaternary,
  CHART_PALETTE.negative,
  CHART_PALETTE.cyan,
];

export function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
