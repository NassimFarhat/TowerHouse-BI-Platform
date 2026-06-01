'use client';

import type { AnalyticsFilters, FiltersMeta } from '@/types/api';
import { filtersEqual } from '@/lib/filters/filters-ready';
import { filtersToSearchParams, parseFiltersFromSearchParams } from '@/lib/filters/url-state';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface FilterContextValue {
  applied: AnalyticsFilters;
  draft: AnalyticsFilters;
  setDraft: (updater: AnalyticsFilters | ((prev: AnalyticsFilters) => AnalyticsFilters)) => void;
  applyFilters: (next?: AnalyticsFilters) => void;
  clearFilters: () => void;
  meta?: FiltersMeta;
  isMetaLoading: boolean;
  isMetaError: boolean;
  retryMeta?: () => void;
  activeFilterCount: number;
  hasDraftChanges: boolean;
}

const FilterContext = createContext<FilterContextValue | null>(null);

function countActiveFilters(filters: AnalyticsFilters): number {
  let count = 0;
  if (filters.fromDate) count++;
  if (filters.toDate) count++;
  if (filters.campaignKeys?.length) count++;
  if (filters.ageBandKeys?.length) count++;
  if (filters.genderKeys?.length) count++;
  if (filters.segmentKeys?.length) count++;
  if (filters.domainKeys?.length) count++;
  if (filters.openWeekdayKeys?.length) count++;
  if (filters.openTimeOfDayKeys?.length) count++;
  return count;
}

export function FilterProvider({
  children,
  meta,
  isMetaLoading,
  isMetaError,
  retryMeta,
}: {
  children: ReactNode;
  meta?: FiltersMeta;
  isMetaLoading: boolean;
  isMetaError?: boolean;
  retryMeta?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const applied = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams],
  );

  const [draft, setDraftState] = useState<AnalyticsFilters>(applied);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    setDraftState(applied);
  }, [applied]);

  useEffect(() => {
    if (initialized || isMetaLoading || !meta?.minAvailableDate) {
      return;
    }

    const hasDates = searchParams.get('fromDate') || searchParams.get('toDate');
    if (!hasDates) {
      const defaults: AnalyticsFilters = {
        fromDate: meta.minAvailableDate ?? undefined,
        toDate: meta.maxAvailableDate ?? undefined,
      };
      const params = filtersToSearchParams(defaults);
      router.replace(`${pathname}?${params.toString()}`);
    }

    setInitialized(true);
  }, [initialized, isMetaLoading, meta, pathname, router, searchParams]);

  const applyFilters = useCallback(
    (next?: AnalyticsFilters) => {
      const payload = next ?? draft;
      const params = filtersToSearchParams(payload);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [draft, pathname, router],
  );

  const clearFilters = useCallback(() => {
    const cleared: AnalyticsFilters = {
      fromDate: meta?.minAvailableDate ?? undefined,
      toDate: meta?.maxAvailableDate ?? undefined,
    };
    setDraftState(cleared);
    applyFilters(cleared);
  }, [applyFilters, meta]);

  const setDraft = useCallback(
    (updater: AnalyticsFilters | ((prev: AnalyticsFilters) => AnalyticsFilters)) => {
      setDraftState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    },
    [],
  );

  const hasDraftChanges = useMemo(() => !filtersEqual(draft, applied), [draft, applied]);

  const value = useMemo(
    () => ({
      applied,
      draft,
      setDraft,
      applyFilters,
      clearFilters,
      meta,
      isMetaLoading,
      isMetaError: isMetaError ?? false,
      retryMeta,
      activeFilterCount: countActiveFilters(applied),
      hasDraftChanges,
    }),
    [applied, draft, setDraft, applyFilters, clearFilters, meta, isMetaLoading, isMetaError, retryMeta, hasDraftChanges],
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within FilterProvider');
  }
  return context;
}

export function useAppliedFilters(): AnalyticsFilters {
  return useFilters().applied;
}
