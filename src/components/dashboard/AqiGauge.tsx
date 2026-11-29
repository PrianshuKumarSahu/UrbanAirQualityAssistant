'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn, getAqiLevel, getAqiColor, getAqiLabel } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type GaugeSize = 'sm' | 'md' | 'lg';

export interface AqiGaugeProps {
  aqi: number;
  size?: GaugeSize;
  showLabel?: boolean;
}

const sizeConfig: Record<
  GaugeSize,
  { width: number; stroke: number; fontSize: number; labelSize: number }
> = {
  sm: { width: 180, stroke: 12, fontSize: 36, labelSize: 11 },
  md: { width: 260, stroke: 16, fontSize: 52, labelSize: 13 },
  lg: { width: 340, stroke: 20, fontSize: 68, labelSize: 15 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AqiGauge({ aqi, size = 'md', showLabel = true }: AqiGaugeProps) {
  const { width, stroke, fontSize, labelSize } = sizeConfig[size];
  const radius = (width - stroke) / 2;
  const cx = width / 2;
  const cy = width / 2;

  // Semi-circle arc length
  const circumference = Math.PI * radius;

  // Clamp aqi to 0-500
  const clampedAqi = Math.max(0, Math.min(Math.round(aqi), 500));
  const ratio = clampedAqi / 500;
  const dashOffset = circumference * (1 - ratio);

  const color = useMemo(() => getAqiColor(clampedAqi), [clampedAqi]);
  const label = useMemo(() => getAqiLabel(clampedAqi), [clampedAqi]);

  // Position of glowing indicator pip along the arc:
  // Angle goes from PI (left, 0 AQI) to 0 (right, 500 AQI)
  const angle = Math.PI * (1 - ratio);
  const pipX = cx + radius * Math.cos(angle);
  const pipY = cy - radius * Math.sin(angle);

  return (
    <div
      className="relative flex flex-col items-center select-none"
      role="img"
      aria-label={`Air Quality Index: ${clampedAqi} – ${label}`}
    >
      <div className="relative">
        <svg
          width={width}
          height={width / 2 + stroke + 10}
          viewBox={`0 0 ${width} ${width / 2 + stroke + 10}`}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="aqiArcGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="25%" stopColor="#eab308" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="75%" stopColor="#ef4444" />
              <stop offset="90%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>

            <filter id="gaugePipGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <path
            d={`M ${stroke / 2},${cy} A ${radius},${radius} 0 0 1 ${width - stroke / 2},${cy}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />

          {/* Animated filled arc */}
          <motion.path
            d={`M ${stroke / 2},${cy} A ${radius},${radius} 0 0 1 ${width - stroke / 2},${cy}`}
            fill="none"
            stroke="url(#aqiArcGradient)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ type: 'spring', damping: 28, stiffness: 90, delay: 0.15 }}
          />

          {/* Glowing indicator pip on the arc path */}
          <motion.circle
            cx={pipX}
            cy={pipY}
            r={stroke / 2 + 1}
            fill="#ffffff"
            stroke={color}
            strokeWidth={3}
            filter="url(#gaugePipGlow)"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 120, delay: 0.4 }}
          />
        </svg>

        {/* Big centered AQI number inside the arch with ample clearance */}
        <div
          className="absolute inset-x-0 bottom-3 flex flex-col items-center justify-center pointer-events-none"
          style={{ top: stroke }}
        >
          <motion.span
            className="font-display font-extrabold text-white tracking-tight leading-none"
            style={{ fontSize, textShadow: `0 0 30px ${color}50` }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 16, delay: 0.3 }}
          >
            {clampedAqi}
          </motion.span>
          <span className="text-[11px] font-semibold text-white/40 tracking-widest uppercase mt-1">
            AQI INDEX
          </span>
        </div>
      </div>

      {/* Prominent, clean category status badge placed comfortably below the gauge */}
      {showLabel && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-3 px-4 py-1.5 rounded-full border flex items-center gap-2"
          style={{
            borderColor: `${color}40`,
            backgroundColor: `${color}15`,
          }}
        >
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: color }}
          />
          <span
            className="font-semibold tracking-wide text-xs uppercase"
            style={{ color }}
          >
            {label}
          </span>
        </motion.div>
      )}
    </div>
  );
}

export default AqiGauge;
