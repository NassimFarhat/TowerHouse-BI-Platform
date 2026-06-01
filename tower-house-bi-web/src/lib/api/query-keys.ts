import type { AnalyticsFilters, ExplorerQuery } from '@/types/api';
import type { TrendGranularity, TrendMetric } from '@/types/api';

export const queryKeys = {
  filtersMeta: ['filters-meta'] as const,
  overview: (filters: AnalyticsFilters) => ['overview', filters] as const,
  trends: (
    filters: AnalyticsFilters,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ) => ['trends', filters, metric, granularity] as const,
  campaigns: (filters: AnalyticsFilters) => ['campaigns', filters] as const,
  campaignDetails: (campaignKey: number, filters: AnalyticsFilters) =>
    ['campaign-details', campaignKey, filters] as const,
  audienceAgeBands: (filters: AnalyticsFilters) => ['audience-age', filters] as const,
  audienceGenders: (filters: AnalyticsFilters) => ['audience-gender', filters] as const,
  audienceSegments: (filters: AnalyticsFilters) => ['audience-segment', filters] as const,
  domains: (filters: AnalyticsFilters) => ['domains', filters] as const,
  timingWeekday: (filters: AnalyticsFilters) => ['timing-weekday', filters] as const,
  timingTimeOfDay: (filters: AnalyticsFilters) => ['timing-time', filters] as const,
  explorer: (query: ExplorerQuery) => ['explorer', query] as const,
};
