export interface DimensionOption {
  key: number;
  label: string;
}

export interface FiltersMeta {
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

export interface AnalyticsFilters {
  fromDate?: string;
  toDate?: string;
  campaignKeys?: number[];
  ageBandKeys?: number[];
  genderKeys?: number[];
  segmentKeys?: number[];
  domainKeys?: number[];
  openWeekdayKeys?: number[];
  openTimeOfDayKeys?: number[];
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

export type TrendMetric =
  | 'sent'
  | 'delivered'
  | 'dispatched'
  | 'views'
  | 'clicks'
  | 'unsubscribes'
  | 'deliveryRate'
  | 'dispatchRate'
  | 'openRate'
  | 'clickRate'
  | 'clickToOpenRate'
  | 'unsubscribeRate'
  | 'engagementScore';

export type TrendGranularity = 'day' | 'week' | 'month';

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

export interface KpiMetrics {
  sent: number;
  delivered: number;
  dispatched: number;
  views: number;
  clicks: number;
  unsubscribes: number;
  deliveryRate: number;
  dispatchRate: number;
  openRate: number;
  clickRate: number;
  clickToOpenRate: number;
  unsubscribeRate: number;
  engagementScore: number;
}

export interface CampaignRankingItem extends KpiMetrics {
  campaignKey: number;
  campaignName: string;
}

export interface BreakdownItem extends KpiMetrics {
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
  summary: KpiMetrics;
  trends: TrendSeriesResponse;
  topDomains: BreakdownItem[];
  audience: {
    ageBands: BreakdownItem[];
    genders: BreakdownItem[];
    segments: BreakdownItem[];
  };
  timing: {
    weekdays: BreakdownItem[];
    timeOfDay: BreakdownItem[];
  };
}

export type ExportMode =
  | 'explorer'
  | 'campaigns'
  | 'domains'
  | 'ageBands'
  | 'genders'
  | 'segments';

export interface ExplorerQuery extends AnalyticsFilters {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
