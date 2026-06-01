import type { AnalyticsFilters } from '@/types/api';

const ARRAY_KEYS = [
  'campaignKeys',
  'ageBandKeys',
  'genderKeys',
  'segmentKeys',
  'domainKeys',
  'openWeekdayKeys',
  'openTimeOfDayKeys',
] as const;

function parseNumberArray(value: string | null): number[] | undefined {
  if (!value) {
    return undefined;
  }

  const items = value.split(',').map((item) => Number(item)).filter((item) => !Number.isNaN(item));
  return items.length ? items : undefined;
}

export function parseFiltersFromSearchParams(
  params: URLSearchParams,
): AnalyticsFilters {
  const filters: AnalyticsFilters = {
    fromDate: params.get('fromDate') ?? undefined,
    toDate: params.get('toDate') ?? undefined,
  };

  const campaignKeys = parseNumberArray(params.get('campaignKeys'));
  if (campaignKeys) filters.campaignKeys = campaignKeys;

  const ageBandKeys = parseNumberArray(params.get('ageBandKeys'));
  if (ageBandKeys) filters.ageBandKeys = ageBandKeys;

  const genderKeys = parseNumberArray(params.get('genderKeys'));
  if (genderKeys) filters.genderKeys = genderKeys;

  const segmentKeys = parseNumberArray(params.get('segmentKeys'));
  if (segmentKeys) filters.segmentKeys = segmentKeys;

  const domainKeys = parseNumberArray(params.get('domainKeys'));
  if (domainKeys) filters.domainKeys = domainKeys;

  const openWeekdayKeys = parseNumberArray(params.get('openWeekdayKeys'));
  if (openWeekdayKeys) filters.openWeekdayKeys = openWeekdayKeys;

  const openTimeOfDayKeys = parseNumberArray(params.get('openTimeOfDayKeys'));
  if (openTimeOfDayKeys) filters.openTimeOfDayKeys = openTimeOfDayKeys;

  return filters;
}

export function filtersToSearchParams(filters: AnalyticsFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.fromDate) {
    params.set('fromDate', filters.fromDate);
  }
  if (filters.toDate) {
    params.set('toDate', filters.toDate);
  }

  ARRAY_KEYS.forEach((key) => {
    const values = filters[key];
    if (values?.length) {
      params.set(key, values.join(','));
    }
  });

  return params;
}

export function parseExplorerQuery(params: URLSearchParams): import('@/types/api').ExplorerQuery {
  const filters = parseFiltersFromSearchParams(params);
  const page = Number(params.get('page') ?? '1');
  const pageSize = Number(params.get('pageSize') ?? '25');
  const sortBy = params.get('sortBy') ?? 'fullDate';
  const sortOrder = params.get('sortOrder') === 'asc' ? 'asc' : 'desc';

  return {
    ...filters,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: [10, 25, 50, 100].includes(pageSize) ? pageSize : 25,
    sortBy,
    sortOrder,
  };
}

export function explorerQueryToSearchParams(query: import('@/types/api').ExplorerQuery): URLSearchParams {
  const params = filtersToSearchParams(query);
  if (query.page && query.page > 1) params.set('page', String(query.page));
  if (query.pageSize && query.pageSize !== 25) params.set('pageSize', String(query.pageSize));
  if (query.sortBy && query.sortBy !== 'fullDate') params.set('sortBy', query.sortBy);
  if (query.sortOrder && query.sortOrder !== 'desc') params.set('sortOrder', query.sortOrder);
  return params;
}
