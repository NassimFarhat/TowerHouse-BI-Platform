'use client';

import { useFilters } from '@/components/filters/filter-provider';
import type { AnalyticsFilters, FiltersMeta } from '@/types/api';
import { X } from 'lucide-react';

type ArrayFilterKey =
  | 'campaignKeys'
  | 'ageBandKeys'
  | 'genderKeys'
  | 'segmentKeys'
  | 'domainKeys'
  | 'openWeekdayKeys'
  | 'openTimeOfDayKeys';

const FILTER_META: Record<ArrayFilterKey, keyof FiltersMeta> = {
  campaignKeys: 'campaigns',
  ageBandKeys: 'ageBands',
  genderKeys: 'genders',
  segmentKeys: 'segments',
  domainKeys: 'domains',
  openWeekdayKeys: 'weekdays',
  openTimeOfDayKeys: 'timeOfDay',
};

function buildChips(filters: AnalyticsFilters, meta?: FiltersMeta) {
  const chips: { key: string; label: string; onRemove: () => AnalyticsFilters }[] = [];

  (Object.keys(FILTER_META) as ArrayFilterKey[]).forEach((filterKey) => {
    const values = filters[filterKey];
    if (!values?.length || !meta) return;
    const options = meta[FILTER_META[filterKey]] as { key: number; label: string }[];
    values.forEach((id) => {
      const opt = options.find((o) => o.key === id);
      chips.push({
        key: `${filterKey}-${id}`,
        label: opt?.label ?? String(id),
        onRemove: () => ({
          ...filters,
          [filterKey]: values.filter((v) => v !== id).length ? values.filter((v) => v !== id) : undefined,
        }),
      });
    });
  });

  return chips;
}

export function ActiveFilterChips() {
  const { applied, setDraft, applyFilters, meta } = useFilters();
  const chips = buildChips(applied, meta);

  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => {
            const next = chip.onRemove();
            setDraft(next);
            applyFilters(next);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium shadow-sm transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
        >
          {chip.label}
          <X className="h-3 w-3 opacity-60" />
        </button>
      ))}
    </div>
  );
}
