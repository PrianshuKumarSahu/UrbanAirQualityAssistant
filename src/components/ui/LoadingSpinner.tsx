'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SpinnerSize = 'sm' | 'md' | 'lg';

export interface LoadingSpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

const sizeMap: Record<SpinnerSize, number> = {
  sm: 20,
  md: 36,
  lg: 56,
};

// ---------------------------------------------------------------------------
// LoadingSpinner
// ---------------------------------------------------------------------------

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const s = sizeMap[size];

  return (
    <svg
      className={cn('animate-spin', className)}
      width={s}
      height={s}
      viewBox="0 0 50 50"
      fill="none"
      role="status"
      aria-label="Loading"
    >
      <defs>
        <linearGradient id="spinnerGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#6ee7b7" />
        </linearGradient>
      </defs>
      <circle
        cx="25"
        cy="25"
        r="20"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="4"
        fill="none"
      />
      <circle
        cx="25"
        cy="25"
        r="20"
        stroke="url(#spinnerGrad)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="80 50"
        fill="none"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// FullPageLoader
// ---------------------------------------------------------------------------

export function FullPageLoader() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-surface-950"
      role="status"
      aria-label="Loading application"
    >
      <LoadingSpinner size="lg" />
      <p className="text-sm text-white/50 animate-pulse">Loading…</p>
    </div>
  );
}

export default LoadingSpinner;
