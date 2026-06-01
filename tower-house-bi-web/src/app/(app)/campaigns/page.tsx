'use client';

import { ComparisonBarChart, HorizontalBarChart, TrendAreaChart } from '@/components/charts/premium-charts';
import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { useAppliedFilters } from '@/components/filters/filter-provider';
import { PageHeader } from '@/components/layout/page-header';
import { ChartSkeleton, QueryState, SectionCard, TableSkeleton } from '@/components/shared/query-state';
import { ExportButton } from '@/components/shared/export-button';
import { KpiTable } from '@/components/tables/data-table';
import { KpiCard } from '@/components/ui/kpi-card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/primitives';
import { CHART_PALETTE } from '@/lib/chart-palette';
import { useCampaignDetails, useCampaigns, useTrends } from '@/lib/api/hooks';
import { formatNumber, formatPercent, formatScore } from '@/lib/format';
import type { CampaignRankingItem, TrendGranularity, TrendMetric } from '@/types/api';
import { MailCheck, Search, Send, Sparkles, TrendingUp, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

export default function CampaignsPage() {
  const filters = useAppliedFilters();
  const campaigns = useCampaigns(filters);
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState<number | null>(null);
  const [detailMetric, setDetailMetric] = useState<TrendMetric>('openRate');
  const [detailGranularity, setDetailGranularity] = useState<TrendGranularity>('day');
  const details = useCampaignDetails(selectedKey, filters);

  const detailFilters = useMemo(
    () => (selectedKey ? { ...filters, campaignKeys: [selectedKey] } : filters),
    [filters, selectedKey],
  );
  const detailTrends = useTrends(detailFilters, detailMetric, detailGranularity);

  const filtered = useMemo(() => {
    const rows = campaigns.data ?? [];
    if (!search.trim()) return rows;
    const term = search.toLowerCase();
    return rows.filter((r) => r.campaignName.toLowerCase().includes(term));
  }, [campaigns.data, search]);

  const comparisonData = filtered.slice(0, 8).map((row) => ({
    label: row.campaignName,
    values: {
      openRate: row.openRate * 100,
      clickRate: row.clickRate * 100,
      engagementScore: row.engagementScore,
    },
  }));

  const closeDrawer = useCallback(() => setSelectedKey(null), []);

  useEffect(() => {
    if (selectedKey === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedKey, closeDrawer]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Campaign Analysis"
        title="Campaign Workspace"
        description="Compare campaign performance, rank by KPIs, and drill into campaign-level audience, domain, and timing splits."
        actions={<ExportButton filters={filters} mode="campaigns" label="Export campaigns" />}
      />

      <FilterScopeBanner />

      <SectionCard
        title="Performance Comparison"
        subtitle={`${filtered.length} campaigns in scope — rates on left axis, engagement score on right`}
        actions={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-9 w-64 pl-9"
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        }
      >
        <QueryState
          isLoading={campaigns.isLoading}
          isError={campaigns.isError}
          error={campaigns.error}
          onRetry={() => campaigns.refetch()}
          isEmpty={!filtered.length}
          emptyTitle={search ? 'No campaigns match your search' : 'No campaigns in scope'}
          loadingFallback={<ChartSkeleton />}
        >
          <ComparisonBarChart
            data={comparisonData}
            metrics={[
              { key: 'openRate', name: 'Open Rate %', color: CHART_PALETTE.primary, axis: 'rate' },
              { key: 'clickRate', name: 'Click Rate %', color: CHART_PALETTE.secondary, axis: 'rate' },
              { key: 'engagementScore', name: 'Engagement', color: CHART_PALETTE.quaternary, axis: 'score' },
            ]}
          />
        </QueryState>
      </SectionCard>

      <SectionCard title="Campaign Ranking" subtitle="Click a row to open the analysis panel">
        <QueryState
          isLoading={campaigns.isLoading}
          isError={campaigns.isError}
          error={campaigns.error}
          onRetry={() => campaigns.refetch()}
          isEmpty={!filtered.length}
          loadingFallback={<TableSkeleton />}
        >
          <KpiTable
            rows={filtered}
            nameKey="campaignName"
            onRowClick={(row) => setSelectedKey((row as CampaignRankingItem).campaignKey)}
          />
        </QueryState>
      </SectionCard>

      {selectedKey !== null && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
          onClick={closeDrawer}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="campaign-detail-title"
            className="flex h-full w-full max-w-2xl flex-col border-l border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div>
                <p className="text-eyebrow">Campaign Detail</p>
                <h3 id="campaign-detail-title" className="mt-1 text-xl font-semibold tracking-tight">
                  {details.data?.campaignName ?? 'Loading...'}
                </h3>
              </div>
              <Button variant="ghost" size="icon" onClick={closeDrawer} aria-label="Close panel">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 space-y-6 overflow-y-auto p-6 scrollbar-thin">
              <QueryState
                isLoading={details.isLoading}
                isError={details.isError}
                error={details.error}
                onRetry={() => details.refetch()}
              >
                {details.data && (
                  <>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      <KpiCard label="Sent" subtitle="Total dispatched" value={formatNumber(details.data.summary.sent)} icon={Send} accent="blue" />
                      <KpiCard label="Delivered" subtitle="Reached inboxes" value={formatNumber(details.data.summary.delivered)} icon={MailCheck} accent="green" />
                      <KpiCard label="Open Rate" subtitle="Delivery conversion" value={formatPercent(details.data.summary.openRate)} icon={TrendingUp} accent="violet" />
                      <KpiCard label="Score" subtitle="Engagement index" value={formatScore(details.data.summary.engagementScore)} icon={Sparkles} accent="amber" />
                    </div>

                    <div className="surface-card p-5">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">Daily Trend</p>
                          <p className="text-xs text-muted-foreground">Campaign performance over time</p>
                        </div>
                        <div className="flex gap-2">
                          <Select value={detailMetric} onChange={(e) => setDetailMetric(e.target.value as TrendMetric)} className="h-8 w-auto text-xs">
                            <option value="sent">Sent</option>
                            <option value="delivered">Delivered</option>
                            <option value="views">Views</option>
                            <option value="clicks">Clicks</option>
                            <option value="openRate">Open Rate</option>
                            <option value="clickToOpenRate">CTOR</option>
                            <option value="engagementScore">Engagement</option>
                          </Select>
                          <Select value={detailGranularity} onChange={(e) => setDetailGranularity(e.target.value as TrendGranularity)} className="h-8 w-auto text-xs">
                            <option value="day">Daily</option>
                            <option value="week">Weekly</option>
                            <option value="month">Monthly</option>
                          </Select>
                        </div>
                      </div>
                      <TrendAreaChart
                        data={detailTrends.data?.points ?? details.data.trends.points}
                        metric={detailMetric}
                      />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="surface-card p-5">
                        <p className="text-sm font-semibold">Top Domains</p>
                        <p className="mb-3 text-xs text-muted-foreground">Views by recipient domain</p>
                        <HorizontalBarChart
                          data={details.data.topDomains.slice(0, 6).map((d) => ({ label: d.label, value: d.views }))}
                        />
                      </div>
                      <div className="surface-card p-5">
                        <p className="text-sm font-semibold">Audience — Age Bands</p>
                        <p className="mb-3 text-xs text-muted-foreground">Engagement by age group</p>
                        <HorizontalBarChart
                          data={details.data.audience.ageBands.slice(0, 6).map((a) => ({ label: a.label, value: a.engagementScore }))}
                          formatValue={formatScore}
                          color={CHART_PALETTE.secondary}
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="surface-card p-5">
                        <p className="text-sm font-semibold">Audience — Gender</p>
                        <HorizontalBarChart
                          data={details.data.audience.genders.map((g) => ({ label: g.label, value: g.engagementScore }))}
                          formatValue={formatScore}
                          color={CHART_PALETTE.tertiary}
                        />
                      </div>
                      <div className="surface-card p-5">
                        <p className="text-sm font-semibold">Audience — Segments</p>
                        <HorizontalBarChart
                          data={details.data.audience.segments.slice(0, 6).map((s) => ({ label: s.label, value: s.engagementScore }))}
                          formatValue={formatScore}
                          color={CHART_PALETTE.quaternary}
                        />
                      </div>
                    </div>

                    <div className="surface-card p-5">
                      <p className="text-sm font-semibold">Timing — Weekday</p>
                      <HorizontalBarChart
                        data={details.data.timing.weekdays.map((w) => ({ label: w.label, value: w.engagementScore }))}
                        formatValue={formatScore}
                        color={CHART_PALETTE.primary}
                      />
                    </div>
                  </>
                )}
              </QueryState>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
