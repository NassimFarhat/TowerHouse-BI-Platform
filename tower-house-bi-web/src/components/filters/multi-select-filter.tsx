'use client';

import { cn } from '@/lib/utils';
import * as Popover from '@radix-ui/react-popover';
import * as Checkbox from '@radix-ui/react-checkbox';
import { Check, ChevronDown, X } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Option {
  key: number;
  label: string;
}

interface MultiSelectFilterProps {
  label: string;
  options: Option[];
  values: number[];
  onChange: (values: number[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function MultiSelectFilter({
  label,
  options,
  values,
  onChange,
  placeholder = 'All',
  disabled,
}: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const term = search.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(term));
  }, [options, search]);

  const selectedLabels = options
    .filter((o) => values.includes(o.key))
    .map((o) => o.label);

  const toggle = (key: number) => {
    if (values.includes(key)) {
      onChange(values.filter((v) => v !== key));
    } else {
      onChange([...values, key]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-eyebrow">{label}</label>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild disabled={disabled}>
          <button
            type="button"
            className={cn(
              'flex h-10 w-full items-center justify-between rounded-lg border border-border bg-card px-3 text-left text-sm shadow-sm transition-all',
              'hover:border-primary/35 focus:outline-none focus:ring-2 focus:ring-ring/25',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span className="truncate text-foreground">
              {selectedLabels.length
                ? selectedLabels.length === 1
                  ? selectedLabels[0]
                  : `${selectedLabels.length} selected`
                : placeholder}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            className="z-50 w-[var(--radix-popover-trigger-width)] min-w-[220px] rounded-xl border border-border bg-card p-2 shadow-xl"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="mb-2 h-8 w-full rounded-md border border-border bg-muted/40 px-2 text-xs outline-none focus:ring-1 focus:ring-ring"
            />
            <div className="max-h-52 space-y-0.5 overflow-y-auto scrollbar-thin">
              {filtered.map((option) => (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60"
                >
                  <Checkbox.Root
                    checked={values.includes(option.key)}
                    onCheckedChange={() => toggle(option.key)}
                    className="flex h-4 w-4 items-center justify-center rounded border border-border bg-card data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                  >
                    <Checkbox.Indicator>
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <span className="truncate">{option.label}</span>
                </label>
              ))}
              {!filtered.length && (
                <p className="px-2 py-3 text-xs text-muted-foreground">No matches</p>
              )}
            </div>
            {values.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="mt-2 flex w-full items-center justify-center gap-1 rounded-md py-1.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                <X className="h-3 w-3" /> Clear selection
              </button>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
