import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { FiltersController } from './filters.controller';
import { FiltersService } from './filters.service';

@Module({
  imports: [AnalyticsModule],
  controllers: [FiltersController],
  providers: [FiltersService],
})
export class FiltersModule {}
