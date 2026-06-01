import { Module } from '@nestjs/common';
import { ANALYTICS_PROVIDER } from '../common/interfaces/analytics.interface';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsRepository } from './analytics.repository';
import { AnalyticsService } from './analytics.service';
import { SqlAnalyticsProvider } from './providers/sql-analytics.provider';

@Module({
  controllers: [AnalyticsController],
  providers: [
    AnalyticsRepository,
    AnalyticsService,
    SqlAnalyticsProvider,
    {
      provide: ANALYTICS_PROVIDER,
      useExisting: SqlAnalyticsProvider,
    },
  ],
  exports: [AnalyticsService, AnalyticsRepository],
})
export class AnalyticsModule {}
