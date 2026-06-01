'use client';

import { GroupedBarChart, HorizontalBarChart } from '@/components/charts/premium-charts';
import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { useAppliedFilters } from '@/components/filters/filter-provider';
import { PageHeader } from '@/components/layout/page-header';
import { ChartSkeleton, DataCallout, InsightBadge, QueryState, SectionCard, TableSkeleton } from '@/components/shared/query-state';
import { ExportButton } from '@/components/shared/export-button';
import { ViewTabs } from '@/components/shared/view-tabs';
import { KpiTable } from '@/components/tables/data-table';
import { topByScore, worstByScore } from '@/lib/analytics/breakdown';
import { CHART_PALETTE } from '@/lib/chart-palette';
import { useAudienceAgeBands, useAudienceGenders, useAudienceSegments } from '@/lib/api/hooks';
import { formatScore } from '@/lib/format';
import type { BreakdownItem } from '@/types/api';
import { useState } from 'react';

type ViewMode = 'volume' | 'ranking' | 'table';

function AudienceSection({
  title,
  description,
  exportMode,
  query,
}: {
  title: string;
  description: string;
  exportMode: 'ageBands' | 'genders' | 'segments';
  query: { data?: BreakdownItem[]; isLoading: boolean; isError: boolean; error?: Error | null; refetch: () => void; isFetching?: boolean };
}) {
  const filters = useAppliedFilters();
  const [view, setView] = useState<ViewMode>('volume');
  const top = topByScore(query.data);
  const worst = worstByScore(query.data);

  return (
    <SectionCard
      title={title}
      subtitle={description}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <ViewTabs
            value={view}
            onChange={setView}
            options={[
              { value: 'volume', label: 'Volume' },
              { value: 'ranking', label: 'Ranking' },
              { value: 'table', label: 'Table' },
            ]}
          />
          <ExportButton filters={filters} mode={exportMode} label="Export" />
        </div>
      }
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <InsightBadge label="Top Performer" value={top ? `${top.label} (${formatScore(top.engagementScore)})` : '—'} tone="good" isLoading={query.isLoading} />
        <InsightBadge label="Weakest Segment" value={worst ? `${worst.label} (${formatScore(worst.engagementScore)})` : '—'} tone="bad" isLoading={query.isLoading} />
      </div>
      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isFetching={query.isFetching}
        onRetry={() => query.refetch()}
        isEmpty={!query.data?.length}
        loadingFallback={view === 'table' ? <TableSkeleton /> : <ChartSkeleton />}
      >
        {view === 'volume' && (
          <>
            <DataCallout>
              Volume comparison uses absolute counts. Clicks may appear small relative to sent — switch to Ranking for engagement score.
            </DataCallout>
            <div className="mt-4">
              <GroupedBarChart
                data={query.data ?? []}
                categories={(query.data ?? []).map((a) => a.label)}
                series={[
                  { key: 'sent', name: 'Sent', color: CHART_PALETTE.primary },
                  { key: 'views', name: 'Views', color: CHART_PALETTE.secondary },
                  { key: 'clicks', name: 'Clicks', color: CHART_PALETTE.tertiary },
                ]}
              />
            </div>
          </>
        )}
        {view === 'ranking' && (
          <HorizontalBarChart
            data={(query.data ?? []).map((a) => ({ label: a.label, value: a.engagementScore }))}
            formatValue={formatScore}
            color={CHART_PALETTE.quaternary}
          />
        )}
        {view === 'table' && <KpiTable rows={query.data ?? []} />}
      </QueryState>
    </SectionCard>
  );
}

export default function AudiencePage() {
  const filters = useAppliedFilters();
  const ageBands = useAudienceAgeBands(filters);
  const genders = useAudienceGenders(filters);
  const segments = useAudienceSegments(filters);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Segmentation"
        title="Audience Segmentation"
        description="Understand how age bands, gender, and segments respond to communications — volume, engagement, and conversion."
      />
      <FilterScopeBanner />
      <AudienceSection title="Age Bands" description="Performance grouped by age band" exportMode="ageBands" query={ageBands} />
      <AudienceSection title="Gender" description="Delivery and engagement by gender" exportMode="genders" query={genders} />
      <AudienceSection title="Segments" description="Segment-level response analysis" exportMode="segments" query={segments} />
    </div>
  );
}
