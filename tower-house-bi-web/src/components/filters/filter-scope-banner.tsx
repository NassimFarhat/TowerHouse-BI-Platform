'use client';

import { useFilters } from '@/components/filters/filter-provider';
import { formatFilterDateRange } from '@/lib/format';
import { CalendarRange } from 'lucide-react';

export function FilterScopeBanner() {
  const { applied, activeFilterCount } = useFilters();

  if (!applied.fromDate && !applied.toDate && activeFilterCount === 0) {
    return null;
  }

  const range = formatFilterDateRange(applied.fromDate, applied.toDate);
  const dimensionCount = activeFilterCount - (applied.fromDate ? 1 : 0) - (applied.toDate ? 1 : 0);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/25 px-4 py-2.5 text-sm">
      <CalendarRange className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">Scope:</span>
      <span className="font-medium">{range || 'All available dates'}</span>
      {dimensionCount > 0 && (
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {dimensionCount} dimension{dimensionCount === 1 ? '' : 's'} filtered
        </span>
      )}
    </div>
  );
}
