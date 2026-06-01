import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExportQueryDto } from '../common/dto/analytics-filter.dto';
import { ExportService } from './export.service';

@ApiTags('export')
@Controller('analytics/export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="towerhouse-analytics.csv"')
  @ApiOperation({ summary: 'Export analytics data as CSV' })
  async exportCsv(@Query() query: ExportQueryDto): Promise<string> {
    return this.exportService.exportCsv(query.mode!, query, query);
  }
}
