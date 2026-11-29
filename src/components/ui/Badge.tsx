'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type BadgeVariant = 'good' | 'moderate' | 'unhealthy' | 'veryUnhealthy' | 'hazardous' | 'default';
type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

// ---------------------------------------------------------------------------
// Variant styles (bg + text)
// ---------------------------------------------------------------------------

const variantStyles: Record<BadgeVariant, string> = {
  good: 'bg-green-500/15 text-green-400 border-green-500/20',
  moderate: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
  unhealthy: 'bg-red-500/15 text-red-400 border-red-500/20',
  veryUnhealthy: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  hazardous: 'bg-rose-900/25 text-rose-300 border-rose-800/30',
  default: 'bg-white/10 text-white/70 border-white/10',
};

const dotColors: Record<BadgeVariant, string> = {
  good: 'bg-green-400',
  moderate: 'bg-yellow-400',
  unhealthy: 'bg-red-400',
  veryUnhealthy: 'bg-purple-400',
  hazardous: 'bg-rose-400',
  default: 'bg-white/50',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5 gap-1.5',
  md: 'text-sm px-3 py-1 gap-2',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Badge({
  variant = 'default',
  size = 'sm',
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {/* Pulsing dot indicator */}
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span
          className={cn(
            'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
            dotColors[variant],
          )}
        />
        <span
          className={cn(
            'relative inline-flex h-2 w-2 rounded-full',
            dotColors[variant],
          )}
        />
      </span>
      {children}
    </span>
  );
}

export default Badge;
