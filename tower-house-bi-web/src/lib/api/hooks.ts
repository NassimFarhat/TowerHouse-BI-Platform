'use client';

import { useQuery } from '@tanstack/react-query';
import type {
  AnalyticsFilters,
  ExplorerQuery,
  TrendGranularity,
  TrendMetric,
} from '@/types/api';
import { filtersReady } from '@/lib/filters/filters-ready';
import { apiClient } from './client';
import { queryKeys } from './query-keys';

const ANALYTICS_OPTS = { retry: 1, staleTime: 30_000 };

function withFiltersReady(filters: AnalyticsFilters) {
  return { ...ANALYTICS_OPTS, enabled: filtersReady(filters) };
}

export function useFiltersMeta() {
  return useQuery({
    queryKey: queryKeys.filtersMeta,
    queryFn: () => apiClient.getFiltersMeta(),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}

export function useOverview(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.overview(filters),
    queryFn: () => apiClient.getOverview(filters),
    ...withFiltersReady(filters),
  });
}

export function useTrends(
  filters: AnalyticsFilters,
  metric: TrendMetric,
  granularity: TrendGranularity,
) {
  return useQuery({
    queryKey: queryKeys.trends(filters, metric, granularity),
    queryFn: () => apiClient.getTrends(filters, metric, granularity),
    ...withFiltersReady(filters),
  });
}

export function useCampaigns(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.campaigns(filters),
    queryFn: () => apiClient.getCampaigns(filters),
    ...withFiltersReady(filters),
  });
}

export function useCampaignDetails(campaignKey: number | null, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.campaignDetails(campaignKey ?? 0, filters),
    queryFn: () => apiClient.getCampaignDetails(campaignKey!, filters),
    enabled: campaignKey !== null && filtersReady(filters),
    ...ANALYTICS_OPTS,
  });
}

export function useAudienceAgeBands(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.audienceAgeBands(filters),
    queryFn: () => apiClient.getAudienceAgeBands(filters),
    ...withFiltersReady(filters),
  });
}

export function useAudienceGenders(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.audienceGenders(filters),
    queryFn: () => apiClient.getAudienceGenders(filters),
    ...withFiltersReady(filters),
  });
}

export function useAudienceSegments(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.audienceSegments(filters),
    queryFn: () => apiClient.getAudienceSegments(filters),
    ...withFiltersReady(filters),
  });
}

export function useDomains(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.domains(filters),
    queryFn: () => apiClient.getDomains(filters),
    ...withFiltersReady(filters),
  });
}

export function useTimingWeekday(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.timingWeekday(filters),
    queryFn: () => apiClient.getTimingWeekday(filters),
    ...withFiltersReady(filters),
  });
}

export function useTimingTimeOfDay(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.timingTimeOfDay(filters),
    queryFn: () => apiClient.getTimingTimeOfDay(filters),
    ...withFiltersReady(filters),
  });
}

export function useExplorer(query: ExplorerQuery) {
  return useQuery({
    queryKey: queryKeys.explorer(query),
    queryFn: () => apiClient.getExplorer(query),
    enabled: filtersReady(query),
    placeholderData: (previous) => previous,
    ...ANALYTICS_OPTS,
  });
}
