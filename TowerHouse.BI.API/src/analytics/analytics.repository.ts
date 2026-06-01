import { Injectable } from '@nestjs/common';
import { AnalyticsFilterDto } from '../common/dto/analytics-filter.dto';
import { TrendGranularity, TrendMetric } from '../common/enums/analytics.enum';
import {
  AudienceBreakdownItem,
  CampaignDetailsResponse,
  CampaignRankingItem,
  DomainRankingItem,
  ExplorerRow,
  FiltersMetaResponse,
  OverviewResponse,
  PaginatedResponse,
  TimingBreakdownItem,
  TrendSeriesResponse,
} from '../common/interfaces/analytics.interface';
import { buildAnalyticsFilter } from '../common/utils/filter-builder.util';
import {
  computeKpis,
  mapRowToRawMetrics,
} from '../common/utils/kpi.util';
import { SqlServerService } from '../database/sqlserver.service';
import {
  ANALYTICS_AGG_SELECT,
  ANALYTICS_BASE_FROM,
  EXPLORER_SELECT,
  EXPLORER_SORT_COLUMNS,
  getTrendGroupBy,
} from '../database/queries/analytics-base.query';

@Injectable()
export class AnalyticsRepository {
  constructor(private readonly sqlServer: SqlServerService) {}

  async getFiltersMeta(): Promise<FiltersMetaResponse> {
    const [campaigns, ageBands, genders, segments, domains, weekdays, timeOfDay, dateRange] =
      await Promise.all([
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT CampaignKey AS [key], CampaignName AS label FROM dbo.DimCampaign ORDER BY CampaignName`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT AgeBandKey AS [key], AgeDesc AS label FROM dbo.DimAgeBand ORDER BY AgeDesc`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT GenderKey AS [key], GenderDesc AS label FROM dbo.DimGender ORDER BY GenderDesc`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT SegmentKey AS [key], SegmentName AS label FROM dbo.DimSegment ORDER BY SegmentName`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT DomainKey AS [key], DomainName AS label FROM dbo.DimDomain ORDER BY DomainName`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT OpenWeekdayKey AS [key], WeekDayName AS label FROM dbo.DimOpenWeekday ORDER BY OpenWeekdayKey`,
        ),
        this.sqlServer.query<{ key: number; label: string }>(
          `SELECT OpenTimeOfDayKey AS [key], TimeDescription AS label FROM dbo.DimOpenTimeOfDay ORDER BY OpenTimeOfDayKey`,
        ),
        this.sqlServer.querySingle<{ minDate: string; maxDate: string }>(`
          SELECT
            CONVERT(VARCHAR(10), MIN(d.FullDate), 23) AS minDate,
            CONVERT(VARCHAR(10), MAX(d.FullDate), 23) AS maxDate
          FROM dbo.FactCommunicationPerformance f
          INNER JOIN dbo.DimDate d ON f.DateKey = d.DateKey
        `),
      ]);

    return {
      campaigns,
      ageBands,
      genders,
      segments,
      domains,
      weekdays,
      timeOfDay,
      minAvailableDate: dateRange?.minDate ?? null,
      maxAvailableDate: dateRange?.maxDate ?? null,
    };
  }

  async getOverview(filters: AnalyticsFilterDto): Promise<OverviewResponse> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const row = await this.sqlServer.querySingle<Record<string, unknown>>(`
      SELECT ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${whereClause}
    `, params);

    const kpis = computeKpis(mapRowToRawMetrics(row ?? {}));
    return {
      totalSent: kpis.sent,
      totalDelivered: kpis.delivered,
      totalDispatched: kpis.dispatched,
      totalViews: kpis.views,
      totalClicks: kpis.clicks,
      totalUnsubscribes: kpis.unsubscribes,
      deliveryRate: kpis.deliveryRate,
      dispatchRate: kpis.dispatchRate,
      openRate: kpis.openRate,
      clickRate: kpis.clickRate,
      clickToOpenRate: kpis.clickToOpenRate,
      unsubscribeRate: kpis.unsubscribeRate,
      engagementScore: kpis.engagementScore,
    };
  }

  async getTrends(
    filters: AnalyticsFilterDto,
    metric: TrendMetric,
    granularity: TrendGranularity,
  ): Promise<TrendSeriesResponse> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const grouping = getTrendGroupBy(granularity);

    const rows = await this.sqlServer.query<Record<string, unknown>>(`
      SELECT
        ${grouping.select},
        ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${whereClause}
      GROUP BY ${grouping.groupBy}
      ORDER BY ${grouping.orderBy}
    `, params);

    const points = rows.map((row) => {
      const kpis = computeKpis(mapRowToRawMetrics(row));
      const value = this.resolveMetricValue(kpis, metric);
      return {
        period: String(row.period),
        label: String(row.label ?? row.period),
        value,
      };
    });

    return { metric, granularity, points };
  }

  async getCampaigns(filters: AnalyticsFilterDto): Promise<CampaignRankingItem[]> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const rows = await this.sqlServer.query<Record<string, unknown>>(`
      SELECT
        c.CampaignKey AS campaignKey,
        c.CampaignName AS campaignName,
        ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${whereClause}
      GROUP BY c.CampaignKey, c.CampaignName
      ORDER BY SUM(CAST(f.NbSent AS BIGINT)) DESC
    `, params);

    return rows.map((row) => this.toCampaignRankingItem(row));
  }

  async getCampaignDetails(
    campaignKey: number,
    filters: AnalyticsFilterDto,
  ): Promise<CampaignDetailsResponse> {
    const scopedFilters = { ...filters, campaignKeys: [campaignKey] };
    const [summaryRow, campaignRow, trends, topDomains, ageBands, genders, segments, weekdays, timeOfDay] =
      await Promise.all([
        this.getOverview(scopedFilters),
        this.sqlServer.querySingle<{ campaignName: string }>(
          `SELECT CampaignName AS campaignName FROM dbo.DimCampaign WHERE CampaignKey = @campaignKey`,
          { campaignKey },
        ),
        this.getTrends(scopedFilters, TrendMetric.Sent, TrendGranularity.Day),
        this.getDomains(scopedFilters),
        this.getAudienceAgeBands(scopedFilters),
        this.getAudienceGenders(scopedFilters),
        this.getAudienceSegments(scopedFilters),
        this.getTimingWeekday(scopedFilters),
        this.getTimingTimeOfDay(scopedFilters),
      ]);

    return {
      campaignKey,
      campaignName: campaignRow?.campaignName ?? `Campaign ${campaignKey}`,
      summary: {
        sent: summaryRow.totalSent,
        delivered: summaryRow.totalDelivered,
        dispatched: summaryRow.totalDispatched,
        views: summaryRow.totalViews,
        clicks: summaryRow.totalClicks,
        unsubscribes: summaryRow.totalUnsubscribes,
        deliveryRate: summaryRow.deliveryRate,
        dispatchRate: summaryRow.dispatchRate,
        openRate: summaryRow.openRate,
        clickRate: summaryRow.clickRate,
        clickToOpenRate: summaryRow.clickToOpenRate,
        unsubscribeRate: summaryRow.unsubscribeRate,
        engagementScore: summaryRow.engagementScore,
      },
      trends,
      topDomains: topDomains.slice(0, 10),
      audience: { ageBands, genders, segments },
      timing: { weekdays, timeOfDay },
    };
  }

  async getAudienceAgeBands(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.getAudienceBreakdown(filters, 'ab.AgeBandKey', 'ab.AgeDesc');
  }

  async getAudienceGenders(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.getAudienceBreakdown(filters, 'g.GenderKey', 'g.GenderDesc');
  }

  async getAudienceSegments(filters: AnalyticsFilterDto): Promise<AudienceBreakdownItem[]> {
    return this.getAudienceBreakdown(filters, 's.SegmentKey', 's.SegmentName');
  }

  async getDomains(filters: AnalyticsFilterDto): Promise<DomainRankingItem[]> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const nullFilter = whereClause ? `${whereClause} AND dom.DomainKey IS NOT NULL` : 'WHERE dom.DomainKey IS NOT NULL';
    const rows = await this.sqlServer.query<Record<string, unknown>>(`
      SELECT
        dom.DomainKey AS [key],
        dom.DomainName AS label,
        ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${nullFilter}
      GROUP BY dom.DomainKey, dom.DomainName
      ORDER BY SUM(CAST(f.UniqueViews AS BIGINT)) DESC
    `, params);

    return rows.map((row) => this.toBreakdownItem(row));
  }

  async getTimingWeekday(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]> {
    return this.getTimingBreakdown(filters, 'ow.OpenWeekdayKey', 'ow.WeekDayName', 'ow.OpenWeekdayKey');
  }

  async getTimingTimeOfDay(filters: AnalyticsFilterDto): Promise<TimingBreakdownItem[]> {
    return this.getTimingBreakdown(filters, 'ot.OpenTimeOfDayKey', 'ot.TimeDescription', 'ot.OpenTimeOfDayKey');
  }

  async getExplorer(
    filters: AnalyticsFilterDto,
    page: number,
    pageSize: number,
    sortBy = 'fullDate',
    sortOrder: 'asc' | 'desc' = 'desc',
  ): Promise<PaginatedResponse<ExplorerRow>> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const sortColumn = EXPLORER_SORT_COLUMNS[sortBy] ?? EXPLORER_SORT_COLUMNS.fullDate;
    const direction = sortOrder === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * pageSize;

    const [items, countRow] = await Promise.all([
      this.sqlServer.query<ExplorerRow>(`
        SELECT ${EXPLORER_SELECT}
        ${ANALYTICS_BASE_FROM}
        ${whereClause}
        ORDER BY ${sortColumn} ${direction}
        OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
      `, { ...params, offset, pageSize }),
      this.sqlServer.querySingle<{ total: number }>(`
        SELECT COUNT(*) AS total
        ${ANALYTICS_BASE_FROM}
        ${whereClause}
      `, params),
    ]);

    const totalItems = Number(countRow?.total ?? 0);
    return {
      items,
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize) || 0,
    };
  }

  private async getAudienceBreakdown(
    filters: AnalyticsFilterDto,
    keyColumn: string,
    labelColumn: string,
  ): Promise<AudienceBreakdownItem[]> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const nullFilter = whereClause
      ? `${whereClause} AND ${keyColumn} IS NOT NULL`
      : `WHERE ${keyColumn} IS NOT NULL`;
    const rows = await this.sqlServer.query<Record<string, unknown>>(`
      SELECT
        ${keyColumn} AS [key],
        ${labelColumn} AS label,
        ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${nullFilter}
      GROUP BY ${keyColumn}, ${labelColumn}
      ORDER BY SUM(CAST(f.NbSent AS BIGINT)) DESC
    `, params);

    return rows.map((row) => this.toBreakdownItem(row));
  }

  private async getTimingBreakdown(
    filters: AnalyticsFilterDto,
    keyColumn: string,
    labelColumn: string,
    orderColumn: string,
  ): Promise<TimingBreakdownItem[]> {
    const { whereClause, params } = buildAnalyticsFilter(filters);
    const nullFilter = whereClause
      ? `${whereClause} AND ${keyColumn} IS NOT NULL`
      : `WHERE ${keyColumn} IS NOT NULL`;
    const rows = await this.sqlServer.query<Record<string, unknown>>(`
      SELECT
        ${keyColumn} AS [key],
        ${labelColumn} AS label,
        ${ANALYTICS_AGG_SELECT}
      ${ANALYTICS_BASE_FROM}
      ${nullFilter}
      GROUP BY ${keyColumn}, ${labelColumn}
      ORDER BY ${orderColumn}
    `, params);

    return rows.map((row) => this.toBreakdownItem(row));
  }

  private toCampaignRankingItem(row: Record<string, unknown>): CampaignRankingItem {
    const kpis = computeKpis(mapRowToRawMetrics(row));
    return {
      campaignKey: Number(row.campaignKey),
      campaignName: String(row.campaignName ?? ''),
      ...kpis,
    };
  }

  private toBreakdownItem<T extends { key: number; label: string }>(
    row: Record<string, unknown>,
  ): T & ReturnType<typeof computeKpis> {
    const kpis = computeKpis(mapRowToRawMetrics(row));
    return {
      key: Number(row.key),
      label: String(row.label ?? 'Unknown'),
      ...kpis,
    } as T & ReturnType<typeof computeKpis>;
  }

  private resolveMetricValue(
    kpis: ReturnType<typeof computeKpis>,
    metric: TrendMetric,
  ): number {
    switch (metric) {
      case TrendMetric.Sent:
        return kpis.sent;
      case TrendMetric.Delivered:
        return kpis.delivered;
      case TrendMetric.Dispatched:
        return kpis.dispatched;
      case TrendMetric.Views:
        return kpis.views;
      case TrendMetric.Clicks:
        return kpis.clicks;
      case TrendMetric.Unsubscribes:
        return kpis.unsubscribes;
      case TrendMetric.DeliveryRate:
        return kpis.deliveryRate;
      case TrendMetric.DispatchRate:
        return kpis.dispatchRate;
      case TrendMetric.OpenRate:
        return kpis.openRate;
      case TrendMetric.ClickRate:
        return kpis.clickRate;
      case TrendMetric.ClickToOpenRate:
        return kpis.clickToOpenRate;
      case TrendMetric.UnsubscribeRate:
        return kpis.unsubscribeRate;
      case TrendMetric.EngagementScore:
        return kpis.engagementScore;
      default:
        return 0;
    }
  }
}
