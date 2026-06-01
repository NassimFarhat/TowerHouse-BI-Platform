'use client';

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function PageHeader({
  title,
  description,
  eyebrow = 'Analytics',
  actions,
  className,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-4 pb-1', className)}>
      <div className="max-w-3xl">
        <p className="text-eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground md:text-[2rem] md:leading-tight">
          {title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground md:text-[0.9375rem]">
          {description}
        </p>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

/** @deprecated Use PageHeader instead */
export function PageTitle({ title, description }: { title: string; description: string }) {
  return <PageHeader title={title} description={description} />;
}
