import { Injectable } from '@nestjs/common';
import { AnalyticsService } from '../analytics/analytics.service';
import { AnalyticsFilterDto } from '../common/dto/analytics-filter.dto';

@Injectable()
export class CampaignsService {
  constructor(private readonly analyticsService: AnalyticsService) {}

  findAll(filters: AnalyticsFilterDto) {
    return this.analyticsService.getCampaigns(filters);
  }

  findOne(campaignKey: number, filters: AnalyticsFilterDto) {
    return this.analyticsService.getCampaignDetails(campaignKey, filters);
  }
}
