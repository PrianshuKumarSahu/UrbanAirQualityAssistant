'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import type { IaqiEntry, PollutantValues } from '@/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PollutantInput =
  | Record<string, IaqiEntry | number | undefined>
  | PollutantValues;

export interface PollutantBreakdownProps {
  pollutants?: PollutantInput;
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
  {
    key: 'pm25',
    label: 'PM2.5',
    unit: 'µg/m³',
    who: 15,
    healthTip: 'Fine particles that penetrate deep into lungs.',
  },
  {
    key: 'pm10',
    label: 'PM10',
    unit: 'µg/m³',
    who: 45,
    healthTip: 'Coarse particles that irritate airways.',
  },
  {
    key: 'o3',
    label: 'O₃',
    unit: 'µg/m³',
    who: 100,
    healthTip: 'Ground-level ozone causes respiratory inflammation.',
  },
  {
    key: 'no2',
    label: 'NO₂',
    unit: 'µg/m³',
    who: 25,
    healthTip: 'Nitrogen dioxide inflames the lining of the lungs.',
  },
  {
    key: 'so2',
    label: 'SO₂',
    unit: 'µg/m³',
    who: 40,
    healthTip: 'Sulfur dioxide can trigger asthma and bronchitis.',
  },
  {
    key: 'co',
    label: 'CO',
    unit: 'mg/m³',
    who: 4,
    healthTip: 'Carbon monoxide reduces oxygen delivery to organs.',
  },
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

function extractNumericValue(val: IaqiEntry | number | undefined): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'object' && val !== null && typeof val.v === 'number') {
    return val.v;
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function PollutantSkeleton() {
  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 gap-4"
      aria-busy="true"
      aria-label="Loading pollutant levels"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 animate-pulse"
        >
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

/**
 * Renders a responsive grid comparing individual air pollutants against
 * World Health Organization (WHO) 24-hour guideline limits.
 */
export function PollutantBreakdown({
  pollutants = {},
  loading = false,
}: PollutantBreakdownProps) {
  if (loading) return <PollutantSkeleton />;

  const safePollutants: Record<string, IaqiEntry | number | undefined> =
    pollutants || {};

  return (
    <section aria-label="Pollutant concentration breakdown">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {POLLUTANT_META.map((meta, idx) => {
          const raw = extractNumericValue(safePollutants[meta.key]);
          const ratio = meta.who > 0 ? raw / meta.who : 0;
          const pct = Math.min(ratio * 100, 100);
          const color = barColor(ratio);
          const tooltipId = `pollutant-tip-${meta.key}`;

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
                <span className="text-xs font-medium text-white/60">
                  {meta.label}
                </span>
                {/* Keyboard & hover accessible tooltip */}
                <span className="relative">
                  <button
                    type="button"
                    aria-label={`${meta.label} health information`}
                    aria-describedby={tooltipId}
                    className="p-0.5 rounded text-white/40 hover:text-white/70 focus-visible:text-white transition-colors"
                  >
                    <Info size={13} aria-hidden="true" />
                  </button>
                  <span
                    id={tooltipId}
                    role="tooltip"
                    className="pointer-events-none absolute right-0 bottom-full mb-2 w-48 rounded-lg bg-surface-800 border border-white/10 px-3 py-2 text-xs text-white/80 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-20 shadow-xl"
                  >
                    {meta.healthTip}
                  </span>
                </span>
              </div>

              {/* Value */}
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-lg font-display font-semibold text-white">
                  {raw}
                </span>
                <span className="text-[11px] text-white/50">{meta.unit}</span>
              </div>

              {/* Progress bar with semantic meter */}
              <div
                className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden"
                role="meter"
                aria-label={`${meta.label} concentration relative to WHO guideline`}
                aria-valuenow={raw}
                aria-valuemin={0}
                aria-valuemax={meta.who * 2}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{
                    duration: 0.8,
                    delay: idx * 0.1 + 0.2,
                    ease: 'easeOut',
                  }}
                />
              </div>

              {/* WHO guideline label */}
              <p className="mt-1.5 text-[11px] text-white/45">
                WHO limit: {meta.who} {meta.unit}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export default PollutantBreakdown;
