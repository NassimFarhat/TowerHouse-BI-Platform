'use client';

import { formatNumber, formatPercent, formatScore } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { BreakdownItem, CampaignRankingItem, ExplorerRow } from '@/types/api';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

function SortHeader({
  label,
  column,
  sortBy,
  sortOrder,
  onSort,
}: {
  label: string;
  column: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSort: (column: string) => void;
}) {
  const active = sortBy === column;
  const Icon = !active ? ArrowUpDown : sortOrder === 'asc' ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(column)}
      className={cn(
        'inline-flex items-center gap-1.5 transition-colors hover:text-foreground',
        active ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      {label}
      <Icon className={cn('h-3.5 w-3.5', active ? 'opacity-100' : 'opacity-50')} />
    </button>
  );
}

export function KpiTable({
  rows,
  nameKey = 'label',
  onRowClick,
}: {
  rows: (BreakdownItem | CampaignRankingItem)[];
  nameKey?: 'label' | 'campaignName';
  onRowClick?: (row: BreakdownItem | CampaignRankingItem) => void;
}) {
  const columns: {
    key: string;
    label: string;
    align?: 'left' | 'right';
    getValue: (row: BreakdownItem | CampaignRankingItem) => string;
    highlight?: boolean;
  }[] = [
    {
      key: nameKey,
      label: 'Name',
      getValue: (row) => ('campaignName' in row ? row.campaignName : row.label),
    },
    { key: 'sent', label: 'Sent', align: 'right', getValue: (row) => formatNumber(row.sent) },
    { key: 'delivered', label: 'Delivered', align: 'right', getValue: (row) => formatNumber(row.delivered) },
    { key: 'views', label: 'Views', align: 'right', getValue: (row) => formatNumber(row.views) },
    { key: 'clicks', label: 'Clicks', align: 'right', getValue: (row) => formatNumber(row.clicks) },
    { key: 'openRate', label: 'Open Rate', align: 'right', getValue: (row) => formatPercent(row.openRate) },
    { key: 'clickToOpenRate', label: 'CTOR', align: 'right', getValue: (row) => formatPercent(row.clickToOpenRate) },
    { key: 'engagementScore', label: 'Score', align: 'right', highlight: true, getValue: (row) => formatScore(row.engagementScore) },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="max-h-[560px] overflow-auto scrollbar-thin">
        <table className="table-premium min-w-full text-sm">
          <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur-sm">
            <tr className="border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3.5 font-semibold',
                    col.align === 'right' ? 'text-right' : 'text-left',
                  )}
                >
                  {col.label}
                  {col.key === nameKey && onRowClick && (
                    <span className="ml-2 text-[10px] font-normal normal-case tracking-normal text-muted-foreground">(click row)</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const id = 'campaignKey' in row ? row.campaignKey : row.key;
              return (
                <tr
                  key={id}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    'border-b border-border/50 last:border-0',
                    onRowClick ? 'cursor-pointer hover:bg-primary/[0.04]' : '',
                    idx % 2 === 1 && 'bg-muted/15',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'whitespace-nowrap px-4 py-3.5 tabular-nums',
                        col.align === 'right' ? 'text-right' : 'text-left',
                        col.key === nameKey && 'font-medium text-foreground',
                        col.highlight && 'font-semibold text-primary',
                      )}
                    >
                      {col.getValue(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ExplorerTable({
  rows,
  sortBy,
  sortOrder,
  onSort,
}: {
  rows: ExplorerRow[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSort: (column: string) => void;
}) {
  const columns = [
    { key: 'fullDate', label: 'Date', align: 'left' as const, sortable: true },
    { key: 'campaignName', label: 'Campaign', align: 'left' as const, sortable: true },
    { key: 'segmentName', label: 'Segment', align: 'left' as const, sortable: true },
    { key: 'ageDesc', label: 'Age', align: 'left' as const, sortable: false },
    { key: 'genderDesc', label: 'Gender', align: 'left' as const, sortable: false },
    { key: 'domainName', label: 'Domain', align: 'left' as const, sortable: true },
    { key: 'weekDayName', label: 'Weekday', align: 'left' as const, sortable: false },
    { key: 'timeDescription', label: 'Time', align: 'left' as const, sortable: false },
    { key: 'sent', label: 'Sent', align: 'right' as const, sortable: true },
    { key: 'delivered', label: 'Delivered', align: 'right' as const, sortable: true },
    { key: 'views', label: 'Views', align: 'right' as const, sortable: true },
    { key: 'clicks', label: 'Clicks', align: 'right' as const, sortable: true },
    { key: 'unsubscribes', label: 'Unsubs', align: 'right' as const, sortable: true },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="max-h-[640px] overflow-auto scrollbar-thin">
        <table className="table-premium min-w-full text-sm">
          <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur-sm">
            <tr className="border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn('px-4 py-3.5', col.align === 'right' ? 'text-right' : 'text-left')}
                >
                  {col.sortable ? (
                    <SortHeader label={col.label} column={col.key} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const rowKey = [
                row.fullDate,
                row.campaignName,
                row.ctcId ?? 'na',
                row.segmentName ?? '',
                row.ageDesc ?? '',
                row.genderDesc ?? '',
                row.domainName ?? '',
                row.weekDayName ?? '',
                row.timeDescription ?? '',
                row.sent,
                row.delivered,
                row.views,
                row.clicks,
                row.unsubscribes,
                index,
              ].join('|');
              return (
                <tr key={rowKey} className="border-b border-border/50 last:border-0 even:bg-muted/15">
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{row.fullDate}</td>
                  <td className="px-4 py-3 font-medium">{row.campaignName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.segmentName ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.ageDesc ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.genderDesc ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.domainName ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.weekDayName ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.timeDescription ?? '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.sent)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.delivered)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.views)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.clicks)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.unsubscribes)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
