import { AppShell } from '@/components/layout/app-shell';
import { KpiSkeletonGrid } from '@/components/shared/query-state';
import { Suspense } from 'react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="page-canvas min-h-screen p-6 md:p-8">
          <div className="mx-auto max-w-[1600px] space-y-6">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
            <KpiSkeletonGrid />
          </div>
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
