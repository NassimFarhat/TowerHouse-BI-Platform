'use client';

import { cn } from '@/lib/utils';
import { Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { Button } from '@/components/ui/button';

export function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => apiClient.getHealth(),
    refetchInterval: 30000,
    retry: 1,
  });

  const connected = health.data?.database === 'connected';

  return (
    <header className="sticky top-0 z-30 flex h-[4.25rem] items-center justify-between border-b border-border/80 bg-card/80 px-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-3 lg:hidden">
        <p className="text-sm font-semibold tracking-tight">TowerHouse BI</p>
      </div>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium',
            connected
              ? 'border-success/25 bg-success/[0.06] text-success'
              : 'border-destructive/25 bg-destructive/[0.06] text-destructive',
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', connected ? 'bg-success' : 'bg-destructive animate-pulse')} />
          {connected ? 'API Connected' : 'API Offline'}
          {connected ? <Wifi className="h-3 w-3 opacity-70" /> : <WifiOff className="h-3 w-3 opacity-70" />}
        </div>
        <Button
          variant="outline"
          size="icon"
          className="relative h-9 w-9 rounded-lg"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </div>
    </header>
  );
}
