'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectableOptionProps {
  id: string;
  label: string;
  checked: boolean;
  onToggle: (id: string) => void;
  tone?: 'brand' | 'amber';
  meta?: React.ReactNode;
  compact?: boolean;
}

/**
 * Reusable accessible checkbox card used across ImpactCalculator and Routine Planner.
 */
export function SelectableOptionCard({
  id,
  label,
  checked,
  onToggle,
  tone = 'brand',
  meta,
  compact = false,
}: SelectableOptionProps) {
  const activeStyle =
    tone === 'amber'
      ? 'bg-amber-500/10 border-amber-500/30 text-white'
      : 'bg-brand-500/10 border-brand-500/40 text-white';

  const checkboxStyle =
    tone === 'amber'
      ? 'bg-amber-500 border-amber-400 text-black'
      : 'bg-brand-500 border-brand-400 text-black';

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onToggle(id)}
      className={cn(
        'w-full text-left rounded-xl border transition-all flex gap-3',
        compact ? 'p-3 items-center' : 'p-3.5 items-start',
        checked
          ? activeStyle
          : 'bg-white/[0.02] border-white/5 text-white/65 hover:bg-white/[0.05]'
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'rounded flex items-center justify-center border transition-colors shrink-0',
          compact ? 'w-4 h-4' : 'mt-0.5 w-5 h-5 rounded-md',
          checked ? checkboxStyle : 'border-white/25 bg-white/5'
        )}
      >
        {checked && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className={cn(compact ? 'text-xs' : 'text-sm', 'font-medium')}>{label}</div>
        {meta && <div className="mt-0.5">{meta}</div>}
      </div>
    </button>
  );
}
