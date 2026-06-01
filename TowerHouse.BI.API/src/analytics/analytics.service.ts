import { Inject, Injectable } from '@nestjs/common';
import { AnalyticsFilterDto } from '../common/dto/analytics-filter.dto';
import { TrendGranularity, TrendMetric } from '../common/enums/analytics.enum';
import {
  ANALYTICS_PROVIDER,
  type CampaignDetailsResponse,
  type IAnalyticsProvider,
} from '../common/interfaces/analytics.interface';

@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(ANALYTICS_PROVIDER)
    private readonly analyticsProvider: IAnalyticsProvider,
  ) {}

  getOverview(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getOverview(filters);
  }

  getTrends(
    filters: AnalyticsFilterDto,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ) {
    return this.analyticsProvider.getTrends(filters, metric, granularity);
  }

  getCampaigns(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getCampaigns(filters);
  }

  getCampaignDetails(campaignKey: number, filters: AnalyticsFilterDto): Promise<CampaignDetailsResponse> {
    return this.analyticsProvider.getCampaignDetails(campaignKey, filters);
  }

  getAudienceAgeBands(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getAudienceAgeBands(filters);
  }

  getAudienceGenders(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getAudienceGenders(filters);
  }

  getAudienceSegments(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getAudienceSegments(filters);
  }

  getDomains(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getDomains(filters);
  }

  getTimingWeekday(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getTimingWeekday(filters);
  }

  getTimingTimeOfDay(filters: AnalyticsFilterDto) {
    return this.analyticsProvider.getTimingTimeOfDay(filters);
  }

  getExplorer(
    filters: AnalyticsFilterDto,
    page: number,
    pageSize: number,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
  ) {
    return this.analyticsProvider.getExplorer(filters, page, pageSize, sortBy, sortOrder);
  }
}
