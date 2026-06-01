'use client';

import {
  FunnelChart,
  GroupedBarChart,
  HorizontalBarChart,
  TrendAreaChart,
} from '@/components/charts/premium-charts';
import { KpiCards } from '@/components/dashboard/kpi-cards';
import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { useAppliedFilters } from '@/components/filters/filter-provider';
import { PageHeader } from '@/components/layout/page-header';
import { ChartSkeleton, InsightBadge, KpiSkeletonGrid, QueryState, SectionCard } from '@/components/shared/query-state';
import { Select } from '@/components/ui/primitives';
import { topByScore } from '@/lib/analytics/breakdown';
import { CHART_PALETTE } from '@/lib/chart-palette';
import {
  useAudienceAgeBands,
  useCampaigns,
  useDomains,
  useOverview,
  useTimingWeekday,
  useTrends,
} from '@/lib/api/hooks';
import { formatScore } from '@/lib/format';
import type { BreakdownItem, CampaignRankingItem, TrendGranularity, TrendMetric } from '@/types/api';
import Link from 'next/link';
import { useMemo, useState } from 'react';

export default function DashboardPage() {
  const filters = useAppliedFilters();
  const [metric, setMetric] = useState<TrendMetric>('sent');
  const [granularity, setGranularity] = useState<TrendGranularity>('day');

  const overview = useOverview(filters);
  const trends = useTrends(filters, metric, granularity);
  const campaigns = useCampaigns(filters);
  const ageBands = useAudienceAgeBands(filters);
  const domains = useDomains(filters);
  const weekdays = useTimingWeekday(filters);

  const insights = useMemo(() => ({
    topCampaign: topByScore(campaigns.data?.map((c) => ({ label: c.campaignName, engagementScore: c.engagementScore }))),
    topDomain: topByScore(domains.data),
    topWeekday: topByScore(weekdays.data),
  }), [campaigns.data, domains.data, weekdays.data]);

  const funnelStages = overview.data
    ? [
        { name: 'Sent', value: overview.data.totalSent },
        { name: 'Delivered', value: overview.data.totalDelivered },
        { name: 'Views', value: overview.data.totalViews },
        { name: 'Clicks', value: overview.data.totalClicks },
        { name: 'Unsubscribes', value: overview.data.totalUnsubscribes },
      ]
    : [];

  const insightsLoading = campaigns.isLoading || domains.isLoading || weekdays.isLoading;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Executive Overview"
        title="Executive Dashboard"
        description="Decision-oriented overview of communication performance — delivery, engagement, audience, domains, and timing."
      />

      <FilterScopeBanner />

      <QueryState
        isLoading={overview.isLoading}
        isError={overview.isError}
        error={overview.error}
        onRetry={() => overview.refetch()}
        loadingFallback={<KpiSkeletonGrid />}
      >
        <KpiCards data={overview.data} isLoading={overview.isLoading} isError={overview.isError} />
      </QueryState>

      <div className="grid gap-3 md:grid-cols-3">
        <InsightBadge
          label="Top Campaign"
          value={insights.topCampaign ? `${insights.topCampaign.label} (${formatScore(insights.topCampaign.engagementScore)})` : '—'}
          tone="good"
          isLoading={insightsLoading}
        />
        <InsightBadge
          label="Strongest Domain"
          value={insights.topDomain ? `${insights.topDomain.label} (${formatScore(insights.topDomain.engagementScore)})` : '—'}
          tone="good"
          isLoading={insightsLoading}
        />
        <InsightBadge
          label="Best Open Day"
          value={insights.topWeekday ? `${insights.topWeekday.label} (${formatScore(insights.topWeekday.engagementScore)})` : '—'}
          tone="neutral"
          isLoading={insightsLoading}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <SectionCard
          className="xl:col-span-3"
          title="Performance Trend"
          subtitle="Track volume and rate metrics over time"
          actions={
            <div className="flex flex-wrap gap-2">
              <Select value={metric} onChange={(e) => setMetric(e.target.value as TrendMetric)} className="h-9 w-auto text-xs">
                <option value="sent">Sent</option>
                <option value="delivered">Delivered</option>
                <option value="views">Views</option>
                <option value="clicks">Clicks</option>
                <option value="openRate">Open Rate</option>
                <option value="clickToOpenRate">CTOR</option>
                <option value="engagementScore">Engagement Score</option>
              </Select>
              <Select value={granularity} onChange={(e) => setGranularity(e.target.value as TrendGranularity)} className="h-9 w-auto text-xs">
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </Select>
            </div>
          }
        >
          <QueryState
            isLoading={trends.isLoading}
            isError={trends.isError}
            error={trends.error}
            isFetching={trends.isFetching}
            onRetry={() => trends.refetch()}
            isEmpty={!trends.data?.points.length}
            loadingFallback={<ChartSkeleton />}
          >
            <TrendAreaChart data={trends.data?.points ?? []} metric={metric} />
          </QueryState>
        </SectionCard>

        <SectionCard className="xl:col-span-2" title="Engagement Funnel" subtitle="Lifecycle order with step conversion rates">
          <QueryState
            isLoading={overview.isLoading}
            isError={overview.isError}
            error={overview.error}
            onRetry={() => overview.refetch()}
            isEmpty={!funnelStages.length}
            loadingFallback={<ChartSkeleton height={360} />}
          >
            <FunnelChart stages={funnelStages} />
          </QueryState>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Campaign Ranking"
          subtitle="Top campaigns by engagement score"
          footer={
            <Link href="/campaigns" className="text-xs font-medium text-primary hover:underline">
              View full campaign workspace →
            </Link>
          }
        >
          <QueryState
            isLoading={campaigns.isLoading}
            isError={campaigns.isError}
            error={campaigns.error}
            onRetry={() => campaigns.refetch()}
            isEmpty={!campaigns.data?.length}
            loadingFallback={<ChartSkeleton height={300} />}
          >
            <HorizontalBarChart
              data={(campaigns.data ?? []).slice(0, 10).map((c: CampaignRankingItem) => ({
                label: c.campaignName,
                value: c.engagementScore,
              }))}
              formatValue={formatScore}
            />
          </QueryState>
        </SectionCard>

        <SectionCard
          title="Domain Performance"
          subtitle="Unique views by recipient domain"
          footer={
            <Link href="/domains" className="text-xs font-medium text-primary hover:underline">
              Open domain analysis →
            </Link>
          }
        >
          <QueryState
            isLoading={domains.isLoading}
            isError={domains.isError}
            error={domains.error}
            onRetry={() => domains.refetch()}
            isEmpty={!domains.data?.length}
            loadingFallback={<ChartSkeleton height={300} />}
          >
            <HorizontalBarChart
              data={(domains.data ?? []).slice(0, 10).map((d: BreakdownItem) => ({
                label: d.label,
                value: d.views,
              }))}
              color={CHART_PALETTE.secondary}
            />
          </QueryState>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Audience Overview"
          subtitle="Sent, views, and clicks by age band"
          footer={
            <Link href="/audience" className="text-xs font-medium text-primary hover:underline">
              Explore audience segments →
            </Link>
          }
        >
          <QueryState
            isLoading={ageBands.isLoading}
            isError={ageBands.isError}
            error={ageBands.error}
            onRetry={() => ageBands.refetch()}
            isEmpty={!ageBands.data?.length}
            loadingFallback={<ChartSkeleton />}
          >
            <GroupedBarChart
              data={ageBands.data ?? []}
              categories={(ageBands.data ?? []).map((a) => a.label)}
              series={[
                { key: 'sent', name: 'Sent', color: CHART_PALETTE.primary },
                { key: 'views', name: 'Views', color: CHART_PALETTE.secondary },
                { key: 'clicks', name: 'Clicks', color: CHART_PALETTE.tertiary },
              ]}
            />
          </QueryState>
        </SectionCard>

        <SectionCard
          title="Timing Insights"
          subtitle="Engagement score by weekday"
          footer={
            <Link href="/timing" className="text-xs font-medium text-primary hover:underline">
              Open timing analysis →
            </Link>
          }
        >
          <QueryState
            isLoading={weekdays.isLoading}
            isError={weekdays.isError}
            error={weekdays.error}
            onRetry={() => weekdays.refetch()}
            isEmpty={!weekdays.data?.length}
            loadingFallback={<ChartSkeleton height={300} />}
          >
            <HorizontalBarChart
              data={(weekdays.data ?? []).map((w) => ({ label: w.label, value: w.engagementScore }))}
              formatValue={formatScore}
              color={CHART_PALETTE.quaternary}
            />
          </QueryState>
        </SectionCard>
      </div>
    </div>
  );
}
