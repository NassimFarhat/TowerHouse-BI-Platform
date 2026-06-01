'use client';

import { FilterProvider } from '@/components/filters/filter-provider';
import { GlobalFiltersBar } from '@/components/filters/global-filters-bar';
import { Header } from '@/components/layout/header';
import { MobileNav, Sidebar } from '@/components/layout/sidebar';
import { useFiltersMeta } from '@/lib/api/hooks';

export function AppShell({ children }: { children: React.ReactNode }) {
  const metaQuery = useFiltersMeta();

  return (
    <FilterProvider
      meta={metaQuery.data}
      isMetaLoading={metaQuery.isLoading}
      isMetaError={metaQuery.isError}
      retryMeta={() => metaQuery.refetch()}
    >
      <div className="page-canvas min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <MobileNav />
            <main className="flex-1">
              <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-5 md:px-6 md:py-7 lg:px-8">
                <GlobalFiltersBar />
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </FilterProvider>
  );
}
