import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { CampaignsService } from './campaigns.service';

@Module({
  imports: [AnalyticsModule],
  providers: [CampaignsService],
  exports: [CampaignsService],
})
export class CampaignsModule {}
