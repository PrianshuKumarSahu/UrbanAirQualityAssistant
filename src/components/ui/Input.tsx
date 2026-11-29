'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Visible label rendered above the input */
  label?: string;
  /** Error message to display below the input */
  error?: string;
  /** Optional Lucide icon shown on the left inside the input */
  icon?: LucideIcon;
  className?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon: Icon, className, id, ...rest }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const errorId = error && inputId ? `${inputId}-error` : undefined;

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-white/70"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {Icon && (
            <Icon
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
              aria-hidden="true"
            />
          )}

          <input
            ref={ref}
            id={inputId}
            aria-label={label ?? rest['aria-label']}
            aria-invalid={!!error}
            aria-describedby={errorId}
            className={cn(
              'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30',
              'transition-all duration-200 outline-none',
              'focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50',
              Icon && 'pl-10',
              error && 'border-red-500/60 focus:border-red-500 focus:ring-red-500/40',
            )}
            {...rest}
          />
        </div>

        {error && (
          <p id={errorId} className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
export { Input };
export default Input;
