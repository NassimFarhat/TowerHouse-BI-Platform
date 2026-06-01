'use client';

import { ActiveFilterChips } from '@/components/filters/active-filter-chips';
import { useFilters } from '@/components/filters/filter-provider';
import { MultiSelectFilter } from '@/components/filters/multi-select-filter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/primitives';
import { Filter, RotateCcw, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function GlobalFiltersBar() {
  const {
    draft,
    setDraft,
    applyFilters,
    clearFilters,
    meta,
    isMetaLoading,
    isMetaError,
    retryMeta,
    activeFilterCount,
    hasDraftChanges,
  } = useFilters();
  const [expanded, setExpanded] = useState(false);

  if (isMetaError) {
    return (
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <div>
            <p className="text-sm font-semibold">Filter metadata unavailable</p>
            <p className="text-xs text-muted-foreground">Connect the API to load campaigns, segments, and date bounds.</p>
          </div>
        </div>
        {retryMeta && (
          <Button size="sm" variant="outline" onClick={retryMeta}>
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight">Analysis Filters</h2>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                  {activeFilterCount} active
                </span>
              )}
              {hasDraftChanges && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                  Unsaved changes
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Global scope synced to URL across all pages
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="text-muted-foreground"
          >
            {expanded ? 'Collapse' : 'Expand'}
          </Button>
          <Button variant="outline" size="sm" onClick={clearFilters} disabled={isMetaLoading}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset scope
          </Button>
          <Button size="sm" onClick={() => applyFilters()} disabled={isMetaLoading || !hasDraftChanges}>
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            Apply filters
          </Button>
        </div>
      </div>

      {!expanded && activeFilterCount > 2 && (
        <div className="border-b border-border/60 px-5 py-3 md:px-6">
          <ActiveFilterChips />
        </div>
      )}

      <div className={cn('grid gap-4 px-5 py-4 transition-all md:px-6', expanded ? 'opacity-100' : 'hidden')}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-eyebrow" htmlFor="filter-from-date">From date</label>
            <Input
              id="filter-from-date"
              type="date"
              disabled={isMetaLoading}
              value={draft.fromDate ?? ''}
              min={meta?.minAvailableDate ?? undefined}
              max={draft.toDate ?? meta?.maxAvailableDate ?? undefined}
              onChange={(e) => setDraft((p) => ({ ...p, fromDate: e.target.value || undefined }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-eyebrow" htmlFor="filter-to-date">To date</label>
            <Input
              id="filter-to-date"
              type="date"
              disabled={isMetaLoading}
              value={draft.toDate ?? ''}
              min={draft.fromDate ?? meta?.minAvailableDate ?? undefined}
              max={meta?.maxAvailableDate ?? undefined}
              onChange={(e) => setDraft((p) => ({ ...p, toDate: e.target.value || undefined }))}
            />
          </div>
          <MultiSelectFilter
            label="Campaigns"
            options={meta?.campaigns ?? []}
            values={draft.campaignKeys ?? []}
            onChange={(campaignKeys) => setDraft((p) => ({ ...p, campaignKeys: campaignKeys.length ? campaignKeys : undefined }))}
            disabled={isMetaLoading}
          />
          <MultiSelectFilter
            label="Segments"
            options={meta?.segments ?? []}
            values={draft.segmentKeys ?? []}
            onChange={(segmentKeys) => setDraft((p) => ({ ...p, segmentKeys: segmentKeys.length ? segmentKeys : undefined }))}
            disabled={isMetaLoading}
          />
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <MultiSelectFilter
            label="Age bands"
            options={meta?.ageBands ?? []}
            values={draft.ageBandKeys ?? []}
            onChange={(ageBandKeys) => setDraft((p) => ({ ...p, ageBandKeys: ageBandKeys.length ? ageBandKeys : undefined }))}
            disabled={isMetaLoading}
          />
          <MultiSelectFilter
            label="Genders"
            options={meta?.genders ?? []}
            values={draft.genderKeys ?? []}
            onChange={(genderKeys) => setDraft((p) => ({ ...p, genderKeys: genderKeys.length ? genderKeys : undefined }))}
            disabled={isMetaLoading}
          />
          <MultiSelectFilter
            label="Domains"
            options={meta?.domains ?? []}
            values={draft.domainKeys ?? []}
            onChange={(domainKeys) => setDraft((p) => ({ ...p, domainKeys: domainKeys.length ? domainKeys : undefined }))}
            disabled={isMetaLoading}
          />
          <MultiSelectFilter
            label="Open weekday"
            options={meta?.weekdays ?? []}
            values={draft.openWeekdayKeys ?? []}
            onChange={(openWeekdayKeys) => setDraft((p) => ({ ...p, openWeekdayKeys: openWeekdayKeys.length ? openWeekdayKeys : undefined }))}
            disabled={isMetaLoading}
          />
          <MultiSelectFilter
            label="Time of day"
            options={meta?.timeOfDay ?? []}
            values={draft.openTimeOfDayKeys ?? []}
            onChange={(openTimeOfDayKeys) => setDraft((p) => ({ ...p, openTimeOfDayKeys: openTimeOfDayKeys.length ? openTimeOfDayKeys : undefined }))}
            disabled={isMetaLoading}
          />
        </div>
        <ActiveFilterChips />
      </div>
    </div>
  );
}
