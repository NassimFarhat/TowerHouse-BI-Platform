import {
  CacheInterceptor,
} from '@nestjs/cache-manager';
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalyticsFilterDto, ExportQueryDto, PaginationQueryDto, TrendsQueryDto } from '../common/dto/analytics-filter.dto';
import { TrendGranularity, TrendMetric } from '../common/enums/analytics.enum';
import { AnalyticsService } from './analytics.service';

@ApiTags('analytics')
@Controller('analytics')
@UseInterceptors(CacheInterceptor)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get dashboard overview KPIs' })
  getOverview(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getOverview(filters);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get time series trend data' })
  getTrends(@Query() query: TrendsQueryDto) {
    return this.analyticsService.getTrends(
      query,
      query.metric ?? TrendMetric.Sent,
      query.granularity ?? TrendGranularity.Day,
    );
  }

  @Get('campaigns')
  @ApiOperation({ summary: 'Get campaign ranking' })
  getCampaigns(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getCampaigns(filters);
  }

  @Get('campaigns/:campaignKey')
  @ApiOperation({ summary: 'Get campaign details' })
  getCampaignDetails(
    @Param('campaignKey', ParseIntPipe) campaignKey: number,
    @Query() filters: AnalyticsFilterDto,
  ) {
    return this.analyticsService.getCampaignDetails(campaignKey, filters);
  }

  @Get('audience/age-bands')
  getAudienceAgeBands(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getAudienceAgeBands(filters);
  }

  @Get('audience/genders')
  getAudienceGenders(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getAudienceGenders(filters);
  }

  @Get('audience/segments')
  getAudienceSegments(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getAudienceSegments(filters);
  }

  @Get('domains')
  getDomains(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getDomains(filters);
  }

  @Get('timing/weekday')
  getTimingWeekday(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getTimingWeekday(filters);
  }

  @Get('timing/time-of-day')
  getTimingTimeOfDay(@Query() filters: AnalyticsFilterDto) {
    return this.analyticsService.getTimingTimeOfDay(filters);
  }

  @Get('explorer')
  getExplorer(@Query() query: PaginationQueryDto) {
    return this.analyticsService.getExplorer(
      query,
      query.page ?? 1,
      query.pageSize ?? 25,
      query.sortBy,
      query.sortOrder,
    );
  }
}
