import { AnalyticsFilterDto } from '../dto/analytics-filter.dto';

export interface FilterBuildResult {
  whereClause: string;
  params: Record<string, unknown>;
}

function appendInClause(
  conditions: string[],
  params: Record<string, unknown>,
  column: string,
  values: number[] | undefined,
  paramPrefix: string,
): void {
  if (!values?.length) {
    return;
  }

  const placeholders = values.map((_, index) => `@${paramPrefix}${index}`);
  conditions.push(`${column} IN (${placeholders.join(', ')})`);
  values.forEach((value, index) => {
    params[`${paramPrefix}${index}`] = value;
  });
}

export function buildAnalyticsFilter(
  filters: AnalyticsFilterDto,
  factAlias = 'f',
  dateAlias = 'd',
): FilterBuildResult {
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (filters.fromDate) {
    conditions.push(`${dateAlias}.FullDate >= @fromDate`);
    params.fromDate = filters.fromDate;
  }

  if (filters.toDate) {
    conditions.push(`${dateAlias}.FullDate <= @toDate`);
    params.toDate = filters.toDate;
  }

  appendInClause(
    conditions,
    params,
    `${factAlias}.CampaignKey`,
    filters.campaignKeys,
    'campaignKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.AgeBandKey`,
    filters.ageBandKeys,
    'ageBandKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.GenderKey`,
    filters.genderKeys,
    'genderKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.SegmentKey`,
    filters.segmentKeys,
    'segmentKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.DomainKey`,
    filters.domainKeys,
    'domainKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.OpenWeekdayKey`,
    filters.openWeekdayKeys,
    'openWeekdayKey',
  );
  appendInClause(
    conditions,
    params,
    `${factAlias}.OpenTimeOfDayKey`,
    filters.openTimeOfDayKeys,
    'openTimeOfDayKey',
  );

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}
