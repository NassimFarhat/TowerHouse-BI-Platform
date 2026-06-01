'use client';

import type { EChartsOption } from 'echarts';
import { EChart, useChartTheme } from './echart';
import { CHART_PALETTE, hexToRgba } from '@/lib/chart-palette';
import { formatNumber, formatPercent, formatScore } from '@/lib/format';
import type { BreakdownItem, TrendMetric } from '@/types/api';
import { useMemo } from 'react';

function isRateMetric(metric: string): boolean {
  return metric.includes('Rate') || metric === 'engagementScore';
}

function formatMetricValue(metric: string, value: number): string {
  if (metric === 'engagementScore') return formatScore(value);
  if (metric.includes('Rate')) return formatPercent(value);
  return formatNumber(value);
}

export function TrendAreaChart({
  data,
  metric,
}: {
  data: { label: string; value: number }[];
  metric: TrendMetric | string;
}) {
  const theme = useChartTheme();

  const option = useMemo(
    () =>
      ({
        xAxis: {
          type: 'category',
          data: data.map((d) => d.label),
          axisLine: { lineStyle: { color: theme.axis } },
          axisTick: { show: false },
          axisLabel: { color: theme.text, fontSize: 11, margin: 12 },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: theme.split, type: 'dashed' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: theme.text,
            fontSize: 11,
            formatter: (v: number) =>
              isRateMetric(metric)
                ? `${(v * (metric === 'engagementScore' ? 1 : 100)).toFixed(0)}${metric === 'engagementScore' ? '' : '%'}`
                : formatNumber(v),
          },
        },
        series: [
          {
            type: 'line',
            smooth: 0.35,
            symbol: 'circle',
            symbolSize: 7,
            showSymbol: data.length <= 24,
            lineStyle: { width: 2.5, color: CHART_PALETTE.primary, cap: 'round' },
            itemStyle: { color: CHART_PALETTE.primary, borderWidth: 2, borderColor: theme.isDark ? '#0f172a' : '#fff' },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: hexToRgba(CHART_PALETTE.primary, 0.28) },
                  { offset: 1, color: hexToRgba(CHART_PALETTE.primary, 0.02) },
                ],
              },
            },
            emphasis: { focus: 'series', lineStyle: { width: 3 } },
            data: data.map((d) => d.value),
          },
        ],
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const p = (params as { name: string; value: number }[])[0];
            return `<span style="color:${theme.text}">${p.name}</span><br/><strong style="font-size:14px">${formatMetricValue(metric, p.value)}</strong>`;
          },
        },
      }) as EChartsOption,
    [data, metric, theme],
  );

  return <EChart option={option} height={360} />;
}

export function HorizontalBarChart({
  data,
  valueKey = 'value',
  labelKey = 'label',
  color = CHART_PALETTE.primary,
  formatValue,
}: {
  data: Record<string, string | number>[];
  valueKey?: string;
  labelKey?: string;
  color?: string;
  formatValue?: (v: number) => string;
}) {
  const theme = useChartTheme();
  const labels = [...data].map((d) => String(d[labelKey])).reverse();
  const values = [...data].map((d) => Number(d[valueKey])).reverse();
  const maxVal = Math.max(...values, 1);

  const option = useMemo(
    () =>
      ({
        grid: { left: 4, right: 56, top: 12, bottom: 12, containLabel: true },
        xAxis: {
          type: 'value',
          max: maxVal * 1.05,
          splitLine: { lineStyle: { color: theme.split, type: 'dashed' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.text, fontSize: 10 },
        },
        yAxis: {
          type: 'category',
          data: labels,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.textStrong, fontSize: 11, width: 140, overflow: 'truncate' },
        },
        series: [
          {
            type: 'bar',
            data: values.map((v) => ({
              value: v,
              itemStyle: {
                borderRadius: [0, 6, 6, 0],
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: hexToRgba(color, 0.85) },
                    { offset: 1, color: color },
                  ],
                },
              },
            })),
            barMaxWidth: 20,
            label: {
              show: true,
              position: 'right',
              color: theme.textStrong,
              fontSize: 10,
              formatter: (p: { value: number }) =>
                formatValue ? formatValue(Number(p.value)) : formatNumber(Number(p.value)),
            },
            emphasis: { itemStyle: { shadowBlur: 8, shadowColor: hexToRgba(color, 0.35) } },
          },
        ],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow', shadowStyle: { color: hexToRgba(color, 0.08) } },
          formatter: (params: unknown) => {
            const p = (params as { name: string; value: number }[])[0];
            const formatted = formatValue ? formatValue(Number(p.value)) : formatNumber(Number(p.value));
            return `${p.name}<br/><strong>${formatted}</strong>`;
          },
        },
      }) as EChartsOption,
    [labels, values, color, formatValue, theme, maxVal],
  );

  return (
    <div className="max-h-[520px] overflow-y-auto scrollbar-thin">
      <EChart option={option} height={Math.min(Math.max(300, data.length * 38), 520)} />
    </div>
  );
}

export function GroupedBarChart({
  data,
  categories,
  series,
}: {
  data: BreakdownItem[] | Array<Record<string, string | number>>;
  categories: string[];
  series: { key: string; name: string; color: string }[];
}) {
  const theme = useChartTheme();

  const option = useMemo(
    () =>
      ({
        legend: {
          top: 0,
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 20,
          textStyle: { color: theme.text, fontSize: 11 },
        },
        xAxis: {
          type: 'category',
          data: categories,
          axisLabel: { color: theme.text, fontSize: 11, rotate: categories.length > 6 ? 28 : 0, margin: 10 },
          axisLine: { lineStyle: { color: theme.axis } },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: theme.split, type: 'dashed' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.text, fontSize: 11 },
        },
        series: series.map((s) => ({
          name: s.name,
          type: 'bar',
          barMaxWidth: 24,
          barGap: '20%',
          itemStyle: { color: s.color, borderRadius: [4, 4, 0, 0] },
          emphasis: { focus: 'series' },
          data: data.map((row) => Number((row as Record<string, number>)[s.key] ?? 0)),
        })),
      }) as EChartsOption,
    [data, categories, series, theme],
  );

  return <EChart option={option} height={360} />;
}

export function FunnelChart({ stages }: { stages: { name: string; value: number }[] }) {
  const theme = useChartTheme();

  const option = useMemo(() => {
    const colors = [
      CHART_PALETTE.primary,
      CHART_PALETTE.secondary,
      CHART_PALETTE.tertiary,
      CHART_PALETTE.quaternary,
      CHART_PALETTE.negative,
    ];

    return ({
        series: [
          {
            type: 'funnel',
            left: '8%',
            top: 20,
            bottom: 20,
            width: '84%',
            min: 0,
            max: Math.max(...stages.map((s) => s.value), 1),
            sort: 'none',
            gap: 6,
            label: {
              show: true,
              position: 'inside',
              color: theme.isDark ? '#f8fafc' : '#0f172a',
              fontSize: 11,
              fontWeight: 500,
              formatter: (p: { name: string; value: number; dataIndex: number }) => {
                const prev = p.dataIndex > 0 ? stages[p.dataIndex - 1].value : null;
                const conv = prev && prev > 0 ? ` (${((p.value / prev) * 100).toFixed(1)}%)` : '';
                return `${p.name}\n${formatNumber(p.value)}${conv}`;
              },
            },
            itemStyle: { borderColor: theme.isDark ? '#0f172a' : '#fff', borderWidth: 2 },
            data: stages.map((s, i) => ({
              name: s.name,
              value: s.value,
              itemStyle: { color: colors[i] ?? colors[0] },
            })),
          },
        ],
        tooltip: {
          trigger: 'item',
          formatter: (p: unknown) => {
            const item = p as { name: string; value: number; dataIndex: number };
            const prev = item.dataIndex > 0 ? stages[item.dataIndex - 1].value : null;
            const conv = prev && prev > 0
              ? `<br/>Step conversion: <strong>${((item.value / prev) * 100).toFixed(1)}%</strong>`
              : '';
            return `${item.name}: <strong>${formatNumber(item.value)}</strong>${conv}`;
          },
        },
      }) as EChartsOption;
  }, [stages, theme.isDark]);

  return <EChart option={option} height={360} />;
}

export function TimingMarginalInsight({
  weekdays,
  timeOfDay,
}: {
  weekdays: { label: string; engagementScore: number }[];
  timeOfDay: { label: string; engagementScore: number }[];
}) {
  const topDays = [...weekdays].sort((a, b) => b.engagementScore - a.engagementScore).slice(0, 5);
  const topTimes = [...timeOfDay].sort((a, b) => b.engagementScore - a.engagementScore).slice(0, 5);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <p className="mb-3 text-sm font-semibold">Top weekdays (marginal)</p>
        <HorizontalBarChart
          data={topDays.map((w) => ({ label: w.label, value: w.engagementScore }))}
          formatValue={formatScore}
          color={CHART_PALETTE.primary}
        />
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold">Top time slots (marginal)</p>
        <HorizontalBarChart
          data={topTimes.map((t) => ({ label: t.label, value: t.engagementScore }))}
          formatValue={formatScore}
          color={CHART_PALETTE.secondary}
        />
      </div>
    </div>
  );
}

/** @deprecated Use TimingMarginalInsight — prior heatmap used synthetic cross-tab data */
export const TimingHeatmapChart = TimingMarginalInsight;

export function ComparisonBarChart({
  data,
  metrics,
}: {
  data: { label: string; values: Record<string, number> }[];
  metrics: { key: string; name: string; color: string; axis?: 'rate' | 'score' }[];
}) {
  const theme = useChartTheme();
  const hasDualAxis = metrics.some((m) => m.axis === 'score') && metrics.some((m) => m.axis !== 'score');

  const option = useMemo(
    () =>
      ({
        legend: {
          top: 0,
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 18,
          textStyle: { color: theme.text, fontSize: 11 },
        },
        xAxis: {
          type: 'category',
          data: data.map((d) => d.label),
          axisLabel: { color: theme.text, fontSize: 10, rotate: 22, width: 88, overflow: 'truncate', margin: 10 },
          axisLine: { lineStyle: { color: theme.axis } },
          axisTick: { show: false },
        },
        yAxis: hasDualAxis
          ? [
              {
                type: 'value',
                name: 'Rate %',
                nameTextStyle: { color: theme.text, fontSize: 10 },
                splitLine: { lineStyle: { color: theme.split, type: 'dashed' } },
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text, fontSize: 11, formatter: '{value}%' },
              },
              {
                type: 'value',
                name: 'Score',
                nameTextStyle: { color: theme.text, fontSize: 10 },
                splitLine: { show: false },
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text, fontSize: 11 },
              },
            ]
          : {
              type: 'value',
              splitLine: { lineStyle: { color: theme.split, type: 'dashed' } },
              axisLine: { show: false },
              axisTick: { show: false },
              axisLabel: { color: theme.text, fontSize: 11 },
            },
        series: metrics.map((m) => ({
          name: m.name,
          type: 'bar',
          yAxisIndex: hasDualAxis && m.axis === 'score' ? 1 : 0,
          barMaxWidth: 18,
          barGap: '15%',
          itemStyle: { color: m.color, borderRadius: [4, 4, 0, 0] },
          emphasis: { focus: 'series' },
          data: data.map((d) => d.values[m.key] ?? 0),
        })),
      }) as EChartsOption,
    [data, metrics, theme, hasDualAxis],
  );

  return <EChart option={option} height={380} />;
}
