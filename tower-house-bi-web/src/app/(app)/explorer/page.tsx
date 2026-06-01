'use client';

import { FilterScopeBanner } from '@/components/filters/filter-scope-banner';
import { PageHeader } from '@/components/layout/page-header';
import { QueryState, SectionCard, TableSkeleton } from '@/components/shared/query-state';
import { ExportButton } from '@/components/shared/export-button';
import { ExplorerTable } from '@/components/tables/data-table';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/primitives';
import { useExplorer } from '@/lib/api/hooks';
import { explorerQueryToSearchParams, parseExplorerQuery } from '@/lib/filters/url-state';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

export default function ExplorerPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useMemo(() => parseExplorerQuery(searchParams), [searchParams]);
  const explorer = useExplorer(query);

  const updateQuery = (patch: Partial<typeof query>) => {
    const next = { ...query, ...patch };
    const params = explorerQueryToSearchParams(next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleSort = (column: string) => {
    if (query.sortBy === column) {
      updateQuery({ sortOrder: query.sortOrder === 'asc' ? 'desc' : 'asc', page: 1 });
    } else {
      updateQuery({ sortBy: column, sortOrder: 'desc', page: 1 });
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Data Explorer"
        title="Fact Explorer"
        description="Analyst drill-down across date, campaign, audience, domain, and timing dimensions with export."
      />

      <FilterScopeBanner />

      <SectionCard
        title="Detailed Records"
        subtitle={`${explorer.data?.totalItems?.toLocaleString() ?? '—'} rows in scope`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={String(query.pageSize ?? 25)}
              onChange={(e) => updateQuery({ pageSize: Number(e.target.value), page: 1 })}
              className="h-9 w-auto text-xs"
            >
              <option value="10">10 / page</option>
              <option value="25">25 / page</option>
              <option value="50">50 / page</option>
              <option value="100">100 / page</option>
            </Select>
            <ExportButton filters={query} mode="explorer" />
          </div>
        }
      >
        <QueryState
          isLoading={explorer.isLoading}
          isError={explorer.isError}
          error={explorer.error}
          isFetching={explorer.isFetching}
          onRetry={() => explorer.refetch()}
          isEmpty={!explorer.data?.items.length}
          loadingFallback={<TableSkeleton rows={10} />}
        >
          <ExplorerTable
            rows={explorer.data?.items ?? []}
            sortBy={query.sortBy ?? 'fullDate'}
            sortOrder={query.sortOrder ?? 'desc'}
            onSort={handleSort}
          />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <p className="text-sm text-muted-foreground">
              Page {explorer.data?.page ?? 1} of {explorer.data?.totalPages ?? 1}
              {' · '}
              {explorer.data?.totalItems?.toLocaleString() ?? 0} total rows
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={(query.page ?? 1) <= 1} onClick={() => updateQuery({ page: (query.page ?? 1) - 1 })}>
                Previous
              </Button>
              <span className="min-w-[4rem] text-center text-sm tabular-nums">{query.page ?? 1}</span>
              <Button
                variant="outline"
                size="sm"
                disabled={(explorer.data?.page ?? 1) >= (explorer.data?.totalPages ?? 1)}
                onClick={() => updateQuery({ page: (query.page ?? 1) + 1 })}
              >
                Next
              </Button>
            </div>
          </div>
        </QueryState>
      </SectionCard>
    </div>
  );
}
