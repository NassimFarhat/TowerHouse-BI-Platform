import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ExportController } from './export.controller';
import { ExportService } from './export.service';

@Module({
  imports: [AnalyticsModule],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}
