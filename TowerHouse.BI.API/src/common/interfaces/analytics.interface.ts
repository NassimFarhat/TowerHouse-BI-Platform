import { AnalyticsFilterDto } from '../dto/analytics-filter.dto';
import { KpiMetricsDto } from '../dto/kpi-metrics.dto';
import { TrendGranularity, TrendMetric } from '../enums/analytics.enum';

export interface DimensionOption {
  key: number;
  label: string;
}

export interface FiltersMetaResponse {
  campaigns: DimensionOption[];
  ageBands: DimensionOption[];
  genders: DimensionOption[];
  segments: DimensionOption[];
  domains: DimensionOption[];
  weekdays: DimensionOption[];
  timeOfDay: DimensionOption[];
  minAvailableDate: string | null;
  maxAvailableDate: string | null;
}

export interface OverviewResponse {
  totalSent: number;
  totalDelivered: number;
  totalDispatched: number;
  totalViews: number;
  totalClicks: number;
  totalUnsubscribes: number;
  deliveryRate: number;
  dispatchRate: number;
  openRate: number;
  clickRate: number;
  clickToOpenRate: number;
  unsubscribeRate: number;
  engagementScore: number;
}

export interface TrendPoint {
  period: string;
  label: string;
  value: number;
}

export interface TrendSeriesResponse {
  metric: TrendMetric;
  granularity: TrendGranularity;
  points: TrendPoint[];
}

export interface CampaignRankingItem extends KpiMetricsDto {
  campaignKey: number;
  campaignName: string;
}

export interface AudienceBreakdownItem extends KpiMetricsDto {
  key: number;
  label: string;
}

export interface DomainRankingItem extends KpiMetricsDto {
  key: number;
  label: string;
}

export interface TimingBreakdownItem extends KpiMetricsDto {
  key: number;
  label: string;
}

export interface ExplorerRow {
  fullDate: string;
  campaignName: string;
  ageDesc: string | null;
  genderDesc: string | null;
  segmentName: string | null;
  domainName: string | null;
  weekDayName: string | null;
  timeDescription: string | null;
  ctcId: number | null;
  sent: number;
  delivered: number;
  dispatched: number;
  views: number;
  clicks: number;
  unsubscribes: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface CampaignDetailsResponse {
  campaignKey: number;
  campaignName: string;
  summary: KpiMetricsDto;
  trends: TrendSeriesResponse;
  topDomains: DomainRankingItem[];
  audience: {
    ageBands: AudienceBreakdownItem[];
    genders: AudienceBreakdownItem[];
    segments: AudienceBreakdownItem[];
  };
  timing: {
    weekdays: TimingBreakdownItem[];
    timeOfDay: TimingBreakdownItem[];
  };
}

export interface IAnalyticsProvider {
  getOverview(filters: AnalyticsFilterDto): Promise<OverviewResponse>;
  getTrends(
    filters: AnalyticsFilterDto,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ): Promise<TrendSeriesResponse>;
  getCampaigns(filters: AnalyticsFilterDto): Promise<CampaignRankingItem[]>;
  getCampaignDetails(
    campaignKey: number,
    filters: AnalyticsFilterDto,
  ): Promise<CampaignDetailsResponse>;
  getAudienceAgeBands(
    filters: AnalyticsFilterDto,
  ): Promise<AudienceBreakdownItem[]>;
  getAudienceGenders(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]>;
  getAudienceSegments(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]>;
  getDomains(filters: AnalyticsFilterDto): Promise<DomainRankingItem[]>;
  getTimingWeekday(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]>;
  getTimingTimeOfDay(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]>;
  getExplorer(
    filters: AnalyticsFilterDto,
    page: number,
    pageSize: number,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
  ): Promise<PaginatedResponse<ExplorerRow>>;
}

export const ANALYTICS_PROVIDER = Symbol('ANALYTICS_PROVIDER');
