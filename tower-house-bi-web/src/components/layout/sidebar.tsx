'use client';

import { cn } from '@/lib/utils';
import {
  BarChart3,
  Clock3,
  Globe2,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const COLLAPSE_KEY = 'towerhouse-sidebar-collapsed';

const navGroups = [
  {
    label: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Executive KPIs' }],
  },
  {
    label: 'Analysis',
    items: [
      { href: '/campaigns', label: 'Campaigns', icon: BarChart3, desc: 'Rank & compare' },
      { href: '/audience', label: 'Audience', icon: Users, desc: 'Segmentation' },
      { href: '/domains', label: 'Domains', icon: Globe2, desc: 'Domain quality' },
      { href: '/timing', label: 'Timing', icon: Clock3, desc: 'Open behavior' },
    ],
  },
  {
    label: 'Data',
    items: [{ href: '/explorer', label: 'Explorer', icon: Search, desc: 'Drill-down' }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(COLLAPSE_KEY);
    if (stored === '1') setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      const next = !v;
      localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      return next;
    });
  };

  return (
    <aside
      className={cn(
        'relative hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-out lg:flex',
        collapsed ? 'w-[76px]' : 'w-[260px]',
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-transparent" />

      <div className="relative flex h-[4.25rem] items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sidebar-accent/15 ring-1 ring-sidebar-accent/25">
              <Sparkles className="h-4 w-4 text-sidebar-accent" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sidebar-foreground/45">
                TowerHouse
              </p>
              <p className="text-sm font-semibold tracking-tight">Campaign BI</p>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-sidebar-accent/15 ring-1 ring-sidebar-accent/25">
            <Sparkles className="h-4 w-4 text-sidebar-accent" strokeWidth={1.75} />
          </div>
        )}
        <button
          type="button"
          onClick={toggleCollapsed}
          className={cn(
            'rounded-lg p-2 text-sidebar-foreground/55 transition-colors hover:bg-white/[0.06] hover:text-sidebar-foreground',
            collapsed && 'absolute right-2 top-1/2 -translate-y-1/2',
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <nav className="relative flex-1 space-y-7 overflow-y-auto px-3 py-5 scrollbar-thin">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map(({ href, label, icon: Icon, desc }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200',
                      active
                        ? 'bg-white/[0.08] text-sidebar-foreground shadow-sm ring-1 ring-white/[0.06]'
                        : 'text-sidebar-foreground/65 hover:bg-white/[0.05] hover:text-sidebar-foreground',
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-r-full bg-sidebar-accent shadow-[0_0_12px_hsl(var(--sidebar-accent)/0.6)]" />
                    )}
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                        active
                          ? 'bg-sidebar-accent/20 text-sidebar-accent'
                          : 'bg-white/[0.04] text-sidebar-foreground/70 group-hover:bg-white/[0.07]',
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    {!collapsed && (
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium leading-tight">{label}</p>
                        <p className="truncate text-[11px] text-sidebar-foreground/40">{desc}</p>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="relative border-t border-sidebar-border px-4 py-4">
          <p className="text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/35">
            Analyst Workspace
          </p>
          <p className="mt-1 text-xs text-sidebar-foreground/50">TowerHouse BI · v1.0</p>
        </div>
      )}
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="flex gap-2 overflow-x-auto border-b border-border bg-card/95 px-3 py-2.5 backdrop-blur-md lg:hidden scrollbar-thin">
      {navGroups.flatMap((g) => g.items).map(({ href, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-all',
              active
                ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
