import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AnalyticsModule } from './analytics/analytics.module';
import configuration from './config/configuration';
import { CampaignsModule } from './campaigns/campaigns.module';
import { DatabaseModule } from './database/database.module';
import { ExportModule } from './export/export.module';
import { FiltersModule } from './filters/filters.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ttl: (configService.get<number>('cacheTtlSeconds') ?? 60) * 1000,
      }),
    }),
    DatabaseModule,
    HealthModule,
    FiltersModule,
    AnalyticsModule,
    CampaignsModule,
    ExportModule,
  ],
})
export class AppModule {}
