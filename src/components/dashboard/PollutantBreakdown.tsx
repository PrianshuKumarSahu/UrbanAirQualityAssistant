'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PollutantBreakdownProps {
  pollutants?: Record<string, any>;
  loading?: boolean;
}

interface PollutantMeta {
  key: string;
  label: string;
  unit: string;
  /** WHO 24-hour guideline value */
  who: number;
  healthTip: string;
}

// ---------------------------------------------------------------------------
// WHO guidelines (annual or 24-hr avg) for each pollutant
// ---------------------------------------------------------------------------

const POLLUTANT_META: PollutantMeta[] = [
  { key: 'pm25', label: 'PM2.5', unit: 'µg/m³', who: 15, healthTip: 'Fine particles that penetrate deep into lungs.' },
  { key: 'pm10', label: 'PM10', unit: 'µg/m³', who: 45, healthTip: 'Coarse particles that irritate airways.' },
  { key: 'o3', label: 'O₃', unit: 'µg/m³', who: 100, healthTip: 'Ground-level ozone causes respiratory inflammation.' },
  { key: 'no2', label: 'NO₂', unit: 'µg/m³', who: 25, healthTip: 'Nitrogen dioxide inflames the lining of the lungs.' },
  { key: 'so2', label: 'SO₂', unit: 'µg/m³', who: 40, healthTip: 'Sulfur dioxide can trigger asthma and bronchitis.' },
  { key: 'co', label: 'CO', unit: 'mg/m³', who: 4, healthTip: 'Carbon monoxide reduces oxygen delivery to organs.' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function barColor(ratio: number): string {
  if (ratio <= 0.5) return '#22c55e';
  if (ratio <= 1) return '#eab308';
  if (ratio <= 1.5) return '#f97316';
  if (ratio <= 2) return '#ef4444';
  return '#a855f7';
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function PollutantSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 animate-pulse">
          <div className="h-3 w-14 bg-white/10 rounded mb-3" />
          <div className="h-5 w-10 bg-white/10 rounded mb-3" />
          <div className="h-2 w-full bg-white/5 rounded-full" />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PollutantBreakdown({ pollutants = {}, loading = false }: PollutantBreakdownProps) {
  if (loading) return <PollutantSkeleton />;

  const safePollutants = pollutants || {};

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {POLLUTANT_META.map((meta, idx) => {
        const valObj = safePollutants[meta.key];
        const raw = typeof valObj === 'object' && valObj !== null ? valObj.v ?? 0 : typeof valObj === 'number' ? valObj : 0;
        const ratio = meta.who > 0 ? raw / meta.who : 0;
        const pct = Math.min(ratio * 100, 100);
        const color = barColor(ratio);

        return (
          <motion.div
            key={meta.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08, duration: 0.4 }}
            className="group relative rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 hover:border-white/[0.12] transition-colors"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-white/50">{meta.label}</span>
              {/* Tooltip trigger */}
              <span className="relative">
                <Info size={13} className="text-white/20 group-hover:text-white/40 transition-colors cursor-help" aria-hidden="true" />
                {/* Tooltip */}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute right-0 bottom-full mb-2 w-48 rounded-lg bg-surface-800 border border-white/10 px-3 py-2 text-xs text-white/70 opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl"
                >
                  {meta.healthTip}
                </span>
              </span>
            </div>

            {/* Value */}
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-lg font-display font-semibold text-white">{raw}</span>
              <span className="text-[10px] text-white/30">{meta.unit}</span>
            </div>

            {/* Bar */}
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, delay: idx * 0.1 + 0.2, ease: 'easeOut' }}
              />
            </div>

            {/* WHO guideline label */}
            <p className="mt-1.5 text-[10px] text-white/25">
              WHO limit: {meta.who} {meta.unit}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

export default PollutantBreakdown;
