import type {
  AnalyticsFilters,
  BreakdownItem,
  CampaignDetailsResponse,
  CampaignRankingItem,
  ExplorerQuery,
  ExplorerRow,
  ExportMode,
  FiltersMeta,
  OverviewResponse,
  PaginatedResponse,
  TrendGranularity,
  TrendMetric,
  TrendSeriesResponse,
} from '@/types/api';
import { buildQuery, request } from './http';
import { API_BASE_URL } from './config';

export const apiClient = {
  getHealth: () => request<{ status: string; database: string }>('/health'),
  getFiltersMeta: () => request<FiltersMeta>('/filters/meta'),
  getOverview: (filters: AnalyticsFilters) =>
    request<OverviewResponse>(`/analytics/overview${buildQuery(filters)}`),
  getTrends: (
    filters: AnalyticsFilters,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ) =>
    request<TrendSeriesResponse>(
      `/analytics/trends${buildQuery({ ...filters, metric, granularity })}`,
    ),
  getCampaigns: (filters: AnalyticsFilters) =>
    request<CampaignRankingItem[]>(`/analytics/campaigns${buildQuery(filters)}`),
  getCampaignDetails: (campaignKey: number, filters: AnalyticsFilters) =>
    request<CampaignDetailsResponse>(
      `/analytics/campaigns/${campaignKey}${buildQuery(filters)}`,
    ),
  getAudienceAgeBands: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/audience/age-bands${buildQuery(filters)}`),
  getAudienceGenders: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/audience/genders${buildQuery(filters)}`),
  getAudienceSegments: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/audience/segments${buildQuery(filters)}`),
  getDomains: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/domains${buildQuery(filters)}`),
  getTimingWeekday: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/timing/weekday${buildQuery(filters)}`),
  getTimingTimeOfDay: (filters: AnalyticsFilters) =>
    request<BreakdownItem[]>(`/analytics/timing/time-of-day${buildQuery(filters)}`),
  getExplorer: (query: ExplorerQuery) =>
    request<PaginatedResponse<ExplorerRow>>(`/analytics/explorer${buildQuery(query)}`),
  getExportCsvUrl: (query: ExplorerQuery & { mode?: ExportMode }) => {
    const { mode = 'explorer', ...rest } = query;
    return `${API_BASE_URL}/analytics/export/csv${buildQuery({ ...rest, mode })}`;
  },
};
