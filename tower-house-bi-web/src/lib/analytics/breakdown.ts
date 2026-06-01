import type { BreakdownItem } from '@/types/api';

export function topByScore<T extends { label: string; engagementScore: number }>(items?: T[]): T | null {
  if (!items?.length) return null;
  return [...items].sort((a, b) => b.engagementScore - a.engagementScore)[0];
}

export function worstByScore<T extends { label: string; engagementScore: number }>(items?: T[]): T | null {
  if (!items?.length) return null;
  return [...items].sort((a, b) => a.engagementScore - b.engagementScore)[0];
}

export function averageScore(items?: BreakdownItem[]): number {
  if (!items?.length) return 0;
  return items.reduce((s, i) => s + i.engagementScore, 0) / items.length;
}
