'use client';

import { CHART_PALETTE_ARRAY } from '@/lib/chart-palette';
import { useTheme } from 'next-themes';
import type { EChartsOption } from 'echarts';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

export function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return useMemo(
    () => ({
      isDark,
      text: isDark ? '#94a3b8' : '#64748b',
      textStrong: isDark ? '#e2e8f0' : '#1e293b',
      axis: isDark ? '#334155' : '#cbd5e1',
      split: isDark ? '#1e293b' : '#f1f5f9',
      tooltipBg: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
      tooltipBorder: isDark ? '#334155' : '#e2e8f0',
      tooltipShadow: isDark ? '0 12px 40px rgba(0,0,0,0.45)' : '0 8px 32px rgba(15,23,42,0.12)',
    }),
    [isDark],
  );
}

interface ChartProps {
  option: EChartsOption;
  height?: number;
  className?: string;
}

export function EChart({ option, height = 320, className }: ChartProps) {
  const theme = useChartTheme();

  const merged = useMemo(
    () => ({
      color: CHART_PALETTE_ARRAY,
      textStyle: { fontFamily: 'inherit', color: theme.text },
      grid: { left: 52, right: 28, top: 48, bottom: 36, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: [10, 14],
        extraCssText: `box-shadow: ${theme.tooltipShadow}; border-radius: 10px; backdrop-filter: blur(8px);`,
        textStyle: { color: theme.textStrong, fontSize: 12, lineHeight: 20 },
        axisPointer: {
          type: 'line',
          lineStyle: { color: theme.axis, type: 'dashed' },
          crossStyle: { color: theme.text },
        },
      },
      ...option,
    }),
    [option, theme],
  );

  return (
    <ReactECharts
      className={className}
      option={merged}
      style={{ height, width: '100%' }}
      notMerge
      lazyUpdate
    />
  );
}

export { CHART_PALETTE_ARRAY as COLORS };
