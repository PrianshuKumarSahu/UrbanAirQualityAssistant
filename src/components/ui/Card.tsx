'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CardProps {
  className?: string;
  children: React.ReactNode;
  /** Enable hover border highlight */
  hover?: boolean;
  /** Add a subtle colored glow shadow */
  glow?: boolean;
  /** Custom glow color (any CSS color value, e.g. "#10b981") */
  glowColor?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, hover = false, glow = false, glowColor = '#10b981' }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className={cn(
          'group relative bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 shadow-xl',
          hover &&
            'transition-all duration-300 hover:border-white/20 hover:bg-white/[0.05] hover:shadow-2xl',
          className,
        )}
        style={
          glow
            ? { boxShadow: `0 0 40px 0 ${glowColor}15, 0 0 80px 0 ${glowColor}08` }
            : undefined
        }
      >
        {/* Subtle gradient glow overlay when glow is enabled */}
        {glow && (
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-20"
            style={{
              background: `radial-gradient(ellipse at 50% 0%, ${glowColor}22 0%, transparent 70%)`,
            }}
            aria-hidden="true"
          />
        )}
        <div className="relative z-10">{children}</div>
      </motion.div>
    );
  },
);

Card.displayName = 'Card';
export { Card };
export default Card;
