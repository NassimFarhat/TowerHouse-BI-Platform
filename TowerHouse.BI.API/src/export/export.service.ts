import { Injectable } from '@nestjs/common';
import { AnalyticsFilterDto, PaginationQueryDto } from '../common/dto/analytics-filter.dto';
import { ExportMode } from '../common/enums/analytics.enum';
import { AnalyticsService } from '../analytics/analytics.service';

@Injectable()
export class ExportService {
  constructor(private readonly analyticsService: AnalyticsService) {}

  async exportCsv(
    mode: ExportMode,
    filters: AnalyticsFilterDto,
    pagination?: PaginationQueryDto,
  ): Promise<string> {
    switch (mode) {
      case ExportMode.Campaigns:
        return this.toCsv(
          await this.analyticsService.getCampaigns(filters),
          ['campaignKey', 'campaignName', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes', 'deliveryRate', 'dispatchRate', 'openRate', 'clickRate', 'clickToOpenRate', 'unsubscribeRate', 'engagementScore'],
        );
      case ExportMode.Domains:
        return this.toCsv(
          await this.analyticsService.getDomains(filters),
          ['key', 'label', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes', 'deliveryRate', 'dispatchRate', 'openRate', 'clickRate', 'clickToOpenRate', 'unsubscribeRate', 'engagementScore'],
        );
      case ExportMode.AgeBands:
        return this.toCsv(
          await this.analyticsService.getAudienceAgeBands(filters),
          ['key', 'label', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes', 'deliveryRate', 'dispatchRate', 'openRate', 'clickRate', 'clickToOpenRate', 'unsubscribeRate', 'engagementScore'],
        );
      case ExportMode.Genders:
        return this.toCsv(
          await this.analyticsService.getAudienceGenders(filters),
          ['key', 'label', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes', 'deliveryRate', 'dispatchRate', 'openRate', 'clickRate', 'clickToOpenRate', 'unsubscribeRate', 'engagementScore'],
        );
      case ExportMode.Segments:
        return this.toCsv(
          await this.analyticsService.getAudienceSegments(filters),
          ['key', 'label', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes', 'deliveryRate', 'dispatchRate', 'openRate', 'clickRate', 'clickToOpenRate', 'unsubscribeRate', 'engagementScore'],
        );
      case ExportMode.Explorer:
      default:
        return this.toCsv(
          (
            await this.analyticsService.getExplorer(
              filters,
              pagination?.page ?? 1,
              pagination?.pageSize ?? 1000,
              pagination?.sortBy,
              pagination?.sortOrder,
            )
          ).items,
          ['fullDate', 'campaignName', 'ageDesc', 'genderDesc', 'segmentName', 'domainName', 'weekDayName', 'timeDescription', 'ctcId', 'sent', 'delivered', 'dispatched', 'views', 'clicks', 'unsubscribes'],
        );
    }
  }

  private toCsv<T extends object>(rows: T[], columns: (keyof T & string)[]): string {
    const escape = (value: unknown): string => {
      if (value === null || value === undefined) {
        return '';
      }
      const text = String(value);
      if (text.includes(',') || text.includes('"') || text.includes('\n')) {
        return `"${text.replace(/"/g, '""')}"`;
      }
      return text;
    };

    const header = columns.join(',');
    const body = rows
      .map((row) => columns.map((column) => escape(row[column])).join(','))
      .join('\n');

    return `${header}\n${body}`;
  }
}
