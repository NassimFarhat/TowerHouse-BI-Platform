import { Injectable } from '@nestjs/common';
import { AnalyticsFilterDto } from '../../common/dto/analytics-filter.dto';
import { TrendGranularity, TrendMetric } from '../../common/enums/analytics.enum';
import {
  AudienceBreakdownItem,
  CampaignDetailsResponse,
  CampaignRankingItem,
  DomainRankingItem,
  ExplorerRow,
  IAnalyticsProvider,
  OverviewResponse,
  PaginatedResponse,
  TimingBreakdownItem,
  TrendSeriesResponse,
} from '../../common/interfaces/analytics.interface';
import { AnalyticsRepository } from '../analytics.repository';

@Injectable()
export class SqlAnalyticsProvider implements IAnalyticsProvider {
  constructor(private readonly repository: AnalyticsRepository) {}

  getOverview(filters: AnalyticsFilterDto): Promise<OverviewResponse> {
    return this.repository.getOverview(filters);
  }

  getTrends(
    filters: AnalyticsFilterDto,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ): Promise<TrendSeriesResponse> {
    return this.repository.getTrends(filters, metric, granularity);
  }

  getCampaigns(filters: AnalyticsFilterDto): Promise<CampaignRankingItem[]> {
    return this.repository.getCampaigns(filters);
  }

  getCampaignDetails(
    campaignKey: number,
    filters: AnalyticsFilterDto,
  ): Promise<CampaignDetailsResponse> {
    return this.repository.getCampaignDetails(campaignKey, filters);
  }

  getAudienceAgeBands(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.repository.getAudienceAgeBands(filters);
  }

  getAudienceGenders(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.repository.getAudienceGenders(filters);
  }

  getAudienceSegments(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.repository.getAudienceSegments(filters);
  }

  getDomains(filters: AnalyticsFilterDto): Promise<DomainRankingItem[]> {
    return this.repository.getDomains(filters);
  }

  getTimingWeekday(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]> {
    return this.repository.getTimingWeekday(filters);
  }

  getTimingTimeOfDay(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]> {
    return this.repository.getTimingTimeOfDay(filters);
  }

  getExplorer(
    filters: AnalyticsFilterDto,
    page: number,
    pageSize: number,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
  ): Promise<PaginatedResponse<ExplorerRow>> {
    return this.repository.getExplorer(filters, page, pageSize, sortBy, sortOrder);
  }
}
