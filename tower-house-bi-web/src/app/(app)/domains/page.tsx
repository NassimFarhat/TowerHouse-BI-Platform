'use client';

import { HorizontalBarChart } from '@/components/charts/premium-charts';
import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { useAppliedFilters } from '@/components/filters/filter-provider';
import { PageHeader } from '@/components/layout/page-header';
import { ChartSkeleton, InsightBadge, QueryState, SectionCard, TableSkeleton } from '@/components/shared/query-state';
import { ExportButton } from '@/components/shared/export-button';
import { ViewTabs } from '@/components/shared/view-tabs';
import { KpiTable } from '@/components/tables/data-table';
import { topByScore, worstByScore } from '@/lib/analytics/breakdown';
import { useDomains } from '@/lib/api/hooks';
import { formatNumber, formatScore } from '@/lib/format';
import type { BreakdownItem } from '@/types/api';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';

type SortKey = 'views' | 'clicks' | 'engagementScore' | 'openRate';
type ViewMode = 'chart' | 'table';

const sortLabels: Record<SortKey, string> = {
  engagementScore: 'Engagement',
  views: 'Views',
  clicks: 'Clicks',
  openRate: 'Open Rate',
};

export default function DomainsPage() {
  const filters = useAppliedFilters();
  const domains = useDomains(filters);
  const [sortKey, setSortKey] = useState<SortKey>('engagementScore');
  const [view, setView] = useState<ViewMode>('chart');

  const sorted = useMemo(() => {
    const rows = [...(domains.data ?? [])];
    rows.sort((a, b) => b[sortKey] - a[sortKey]);
    return rows;
  }, [domains.data, sortKey]);

  const best = topByScore(domains.data);
  const worst = worstByScore(domains.data);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Domain Quality"
        title="Domain Analysis"
        description="Evaluate recipient domain quality — deliverability signals, engagement, and ranking across the filter scope."
        actions={<ExportButton filters={filters} mode="domains" label="Export domains" />}
      />

      <FilterScopeBanner />

      <div className="grid gap-3 md:grid-cols-2">
        <InsightBadge label="Best Domain" value={best ? `${best.label} (${formatScore(best.engagementScore)})` : '—'} tone="good" isLoading={domains.isLoading} />
        <InsightBadge label="Weakest Domain" value={worst ? `${worst.label} (${formatScore(worst.engagementScore)})` : '—'} tone="bad" isLoading={domains.isLoading} />
      </div>

      <SectionCard
        title="Domain Ranking"
        subtitle="Sort by KPI to identify strong and weak domains"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ViewTabs
              value={view}
              onChange={setView}
              options={[
                { value: 'chart', label: 'Chart' },
                { value: 'table', label: 'Table' },
              ]}
            />
            <div className="flex flex-wrap gap-1.5">
              {(['engagementScore', 'views', 'clicks', 'openRate'] as SortKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSortKey(key)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                    sortKey === key
                      ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {sortLabels[key]}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <QueryState
          isLoading={domains.isLoading}
          isError={domains.isError}
          error={domains.error}
          isFetching={domains.isFetching}
          onRetry={() => domains.refetch()}
          isEmpty={!sorted.length}
          loadingFallback={view === 'table' ? <TableSkeleton /> : <ChartSkeleton height={400} />}
        >
          {view === 'chart' ? (
            <HorizontalBarChart
              data={sorted.slice(0, 15).map((d: BreakdownItem) => ({
                label: d.label,
                value: sortKey === 'openRate' ? d.openRate * 100 : d[sortKey],
              }))}
              formatValue={
                sortKey === 'openRate'
                  ? (v) => `${v.toFixed(2)}%`
                  : sortKey === 'engagementScore'
                    ? formatScore
                    : formatNumber
              }
            />
          ) : (
            <KpiTable rows={sorted} />
          )}
        </QueryState>
      </SectionCard>
    </div>
  );
}
