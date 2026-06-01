'use client';

import { HorizontalBarChart, TimingMarginalInsight } from '@/components/charts/premium-charts';
import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { useAppliedFilters } from '@/components/filters/filter-provider';
import { PageHeader } from '@/components/layout/page-header';
import { ChartSkeleton, DataCallout, QueryState, SectionCard, TableSkeleton } from '@/components/shared/query-state';
import { ViewTabs } from '@/components/shared/view-tabs';
import { KpiTable } from '@/components/tables/data-table';
import { KpiCard } from '@/components/ui/kpi-card';
import { averageScore, topByScore } from '@/lib/analytics/breakdown';
import { CHART_PALETTE } from '@/lib/chart-palette';
import { useTimingTimeOfDay, useTimingWeekday } from '@/lib/api/hooks';
import { formatScore } from '@/lib/format';
import { Calendar, Clock, Sparkles, TrendingUp } from 'lucide-react';
import { useState } from 'react';

type SectionView = 'chart' | 'table';

export default function TimingPage() {
  const filters = useAppliedFilters();
  const weekdays = useTimingWeekday(filters);
  const timeOfDay = useTimingTimeOfDay(filters);
  const [weekdayView, setWeekdayView] = useState<SectionView>('chart');
  const [timeView, setTimeView] = useState<SectionView>('chart');

  const bestDay = topByScore(weekdays.data);
  const bestTime = topByScore(timeOfDay.data);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Behavioral Timing"
        title="Opening Behavior"
        description="Discover when recipients engage — weekday patterns, time-of-day performance, and combined intensity views."
      />

      <FilterScopeBanner />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Avg Weekday Score" subtitle="Mean engagement by day" value={formatScore(averageScore(weekdays.data))} icon={Calendar} accent="blue" isLoading={weekdays.isLoading} isError={weekdays.isError} />
        <KpiCard label="Avg Time Score" subtitle="Mean engagement by slot" value={formatScore(averageScore(timeOfDay.data))} icon={Clock} accent="green" isLoading={timeOfDay.isLoading} isError={timeOfDay.isError} />
        <KpiCard label="Best Weekday" subtitle="Highest performing day" value={bestDay ? `${bestDay.label} (${formatScore(bestDay.engagementScore)})` : '—'} icon={TrendingUp} accent="violet" isLoading={weekdays.isLoading} isError={weekdays.isError} />
        <KpiCard label="Best Time Slot" subtitle="Peak engagement window" value={bestTime ? `${bestTime.label} (${formatScore(bestTime.engagementScore)})` : '—'} icon={Sparkles} accent="amber" isLoading={timeOfDay.isLoading} isError={timeOfDay.isError} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Weekday Performance"
          subtitle="Engagement score by day of week"
          actions={
            <ViewTabs value={weekdayView} onChange={setWeekdayView} options={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} />
          }
        >
          <QueryState isLoading={weekdays.isLoading} isError={weekdays.isError} error={weekdays.error} onRetry={() => weekdays.refetch()} isEmpty={!weekdays.data?.length} loadingFallback={weekdayView === 'table' ? <TableSkeleton /> : <ChartSkeleton height={300} />}>
            {weekdayView === 'chart' ? (
              <HorizontalBarChart data={(weekdays.data ?? []).map((w) => ({ label: w.label, value: w.engagementScore }))} formatValue={formatScore} color={CHART_PALETTE.primary} />
            ) : (
              <KpiTable rows={weekdays.data ?? []} />
            )}
          </QueryState>
        </SectionCard>

        <SectionCard
          title="Time of Day"
          subtitle="Engagement by opening time bucket"
          actions={
            <ViewTabs value={timeView} onChange={setTimeView} options={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} />
          }
        >
          <QueryState isLoading={timeOfDay.isLoading} isError={timeOfDay.isError} error={timeOfDay.error} onRetry={() => timeOfDay.refetch()} isEmpty={!timeOfDay.data?.length} loadingFallback={timeView === 'table' ? <TableSkeleton /> : <ChartSkeleton height={300} />}>
            {timeView === 'chart' ? (
              <HorizontalBarChart data={(timeOfDay.data ?? []).map((t) => ({ label: t.label, value: t.engagementScore }))} formatValue={formatScore} color={CHART_PALETTE.secondary} />
            ) : (
              <KpiTable rows={timeOfDay.data ?? []} />
            )}
          </QueryState>
        </SectionCard>
      </div>

      <SectionCard title="Timing Highlights" subtitle="Marginal rankings — weekday and time-of-day analyzed independently">
        <DataCallout>
          These are separate marginal dimensions, not a weekday × time cross-tab. For combined analysis, filter by weekday and time-of-day in the Explorer.
        </DataCallout>
        <div className="mt-4">
          <QueryState
            isLoading={weekdays.isLoading || timeOfDay.isLoading}
            isError={weekdays.isError || timeOfDay.isError}
            onRetry={() => { weekdays.refetch(); timeOfDay.refetch(); }}
            isEmpty={!(weekdays.data?.length && timeOfDay.data?.length)}
            loadingFallback={<ChartSkeleton height={320} />}
          >
            <TimingMarginalInsight weekdays={weekdays.data ?? []} timeOfDay={timeOfDay.data ?? []} />
          </QueryState>
        </div>
      </SectionCard>
    </div>
  );
}
