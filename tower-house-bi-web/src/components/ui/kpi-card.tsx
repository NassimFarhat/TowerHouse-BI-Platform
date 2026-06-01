'use client';

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/primitives';

interface KpiCardProps {
  label: string;
  subtitle: string;
  value: string;
  icon: LucideIcon;
  accent?: 'blue' | 'green' | 'amber' | 'violet' | 'rose' | 'default';
  featured?: boolean;
  isLoading?: boolean;
  isError?: boolean;
}

const accents = {
  default: 'from-primary/15 via-transparent to-transparent border-t-primary/40',
  blue: 'from-blue-500/20 via-transparent to-transparent border-t-blue-500/50',
  green: 'from-emerald-500/20 via-transparent to-transparent border-t-emerald-500/50',
  amber: 'from-amber-500/20 via-transparent to-transparent border-t-amber-500/50',
  violet: 'from-violet-500/20 via-transparent to-transparent border-t-violet-500/50',
  rose: 'from-rose-500/20 via-transparent to-transparent border-t-rose-500/50',
};

const iconAccents = {
  default: 'bg-primary/10 text-primary',
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  green: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};

export function KpiCard({
  label,
  subtitle,
  value,
  icon: Icon,
  accent = 'default',
  featured,
  isLoading,
  isError,
}: KpiCardProps) {
  const displayValue = isError ? '—' : value;

  return (
    <div
      className={cn(
        'surface-card relative overflow-hidden border-t-2 bg-gradient-to-br p-5 transition-shadow duration-200',
        accents[accent],
        featured && 'md:p-6',
        isError && 'opacity-80',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-eyebrow">{label}</p>
          {isLoading ? (
            <Skeleton className={cn('mt-3', featured ? 'h-10 w-32' : 'h-8 w-24')} />
          ) : (
            <p className={cn('mt-2 text-foreground', featured ? 'text-kpi' : 'text-kpi-sm', isError && 'text-muted-foreground')}>
              {displayValue}
            </p>
          )}
          {!isLoading && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {isError ? 'Unable to load metric' : subtitle}
            </p>
          )}
        </div>
        {!isLoading && (
          <div className={cn('shrink-0 rounded-xl p-3', iconAccents[accent])}>
            <Icon className={cn(featured ? 'h-5 w-5' : 'h-4 w-4')} strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}
