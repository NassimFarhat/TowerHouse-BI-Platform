import { Injectable } from '@nestjs/common';
import { AnalyticsRepository } from '../analytics/analytics.repository';

@Injectable()
export class FiltersService {
  constructor(private readonly analyticsRepository: AnalyticsRepository) {}

  getMeta() {
    return this.analyticsRepository.getFiltersMeta();
  }
}
