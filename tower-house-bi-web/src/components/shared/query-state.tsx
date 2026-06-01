'use client';

import { ApiError } from '@/lib/api/http';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import { AlertCircle, BarChart3, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  error?: Error | null;
  isEmpty?: boolean;
  isFetching?: boolean;
  onRetry?: () => void;
  loadingFallback?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  children: ReactNode;
  className?: string;
}

export function QueryState({
  isLoading,
  isError,
  error,
  isEmpty,
  isFetching,
  onRetry,
  loadingFallback,
  emptyTitle = 'No data for current filters',
  emptyDescription = 'Try widening the date range or clearing dimension filters.',
  children,
  className,
}: QueryStateProps) {
  if (isLoading) {
    return <>{loadingFallback ?? <ChartSkeleton />}</>;
  }

  if (isError) {
    const message =
      error instanceof ApiError
        ? error.message
        : error?.message ?? 'An unexpected error occurred';

    return (
      <div className="flex flex-col items-start gap-4 rounded-xl border border-destructive/20 bg-destructive/[0.04] p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
            <AlertCircle className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <p className="font-semibold text-destructive">Unable to load analytics</p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/15 px-6 py-14 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-muted/60">
          <BarChart3 className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="font-semibold">{emptyTitle}</p>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {isFetching && (
        <div className="absolute inset-0 z-10 flex items-start justify-end p-2">
          <span className="rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-medium text-muted-foreground shadow-sm ring-1 ring-border">
            Updating…
          </span>
        </div>
      )}
      {children}
    </div>
  );
}

export function KpiSkeletonGrid() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={`s-${i}`} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = 360 }: { height?: number }) {
  return <Skeleton className="w-full rounded-xl" style={{ height }} />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-xl border border-border p-4">
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  actions,
  children,
  className,
  noPadding,
  footer,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
  footer?: ReactNode;
}) {
  return (
    <section className={cn('surface-card overflow-hidden', className)}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 px-5 py-4 md:px-6 md:py-5">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {actions}
      </div>
      <div className={cn(noPadding ? '' : 'p-5 md:p-6')}>{children}</div>
      {footer && (
        <div className="border-t border-border/60 px-5 py-3 md:px-6">{footer}</div>
      )}
    </section>
  );
}

export function InsightBadge({
  label,
  value,
  tone = 'neutral',
  isLoading,
}: {
  label: string;
  value: string;
  tone?: 'good' | 'bad' | 'neutral';
  isLoading?: boolean;
}) {
  const tones = {
    good: 'border-success/25 bg-success/[0.06] text-success',
    bad: 'border-destructive/25 bg-destructive/[0.06] text-destructive',
    neutral: 'border-border bg-muted/30 text-foreground',
  };

  return (
    <div className={cn('rounded-xl border px-4 py-3.5 transition-colors', tones[tone])}>
      <p className="text-eyebrow opacity-80">{label}</p>
      {isLoading ? (
        <Skeleton className="mt-2 h-5 w-40" />
      ) : (
        <p className="mt-1.5 text-sm font-semibold leading-snug">{value}</p>
      )}
    </div>
  );
}

export function DataCallout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200/90">
      {children}
    </div>
  );
}
