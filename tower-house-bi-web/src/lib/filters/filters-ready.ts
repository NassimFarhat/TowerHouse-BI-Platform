import type { AnalyticsFilters } from '@/types/api';

export function filtersReady(filters: AnalyticsFilters): boolean {
  return Boolean(filters.fromDate && filters.toDate);
}

const ARRAY_KEYS = [
  'campaignKeys',
  'ageBandKeys',
  'genderKeys',
  'segmentKeys',
  'domainKeys',
  'openWeekdayKeys',
  'openTimeOfDayKeys',
] as const;

export function filtersEqual(a: AnalyticsFilters, b: AnalyticsFilters): boolean {
  if (a.fromDate !== b.fromDate || a.toDate !== b.toDate) return false;
  for (const key of ARRAY_KEYS) {
    const av = a[key]?.slice().sort((x, y) => x - y) ?? [];
    const bv = b[key]?.slice().sort((x, y) => x - y) ?? [];
    if (av.length !== bv.length) return false;
    if (av.some((v, i) => v !== bv[i])) return false;
  }
  return true;
}
