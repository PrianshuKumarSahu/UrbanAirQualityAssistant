'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn, getAqiLevel, getAqiColor, getAqiLabel } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Utility helpers (localised to this component, complementing lib/utils)
// ---------------------------------------------------------------------------

function getAqiLevelSimple(aqi: number) {
  return getAqiLevel(aqi);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type GaugeSize = 'sm' | 'md' | 'lg';

export interface AqiGaugeProps {
  aqi: number;
  size?: GaugeSize;
}

const sizeConfig: Record<GaugeSize, { width: number; stroke: number; fontSize: number; labelSize: number }> = {
  sm: { width: 160, stroke: 10, fontSize: 32, labelSize: 11 },
  md: { width: 240, stroke: 14, fontSize: 48, labelSize: 13 },
  lg: { width: 320, stroke: 18, fontSize: 64, labelSize: 15 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AqiGauge({ aqi, size = 'md' }: AqiGaugeProps) {
  const { width, stroke, fontSize, labelSize } = sizeConfig[size];
  const radius = (width - stroke) / 2;
  const cx = width / 2;
  const cy = width / 2;

  // Semi-circle arc length (bottom half open)
  const circumference = Math.PI * radius; // half-circle

  // Clamp aqi to 0-500
  const clampedAqi = Math.max(0, Math.min(aqi, 500));
  const ratio = clampedAqi / 500;
  const dashOffset = circumference * (1 - ratio);

  const color = useMemo(() => getAqiColor(aqi), [aqi]);
  const label = useMemo(() => getAqiLabel(aqi), [aqi]);

  // Needle angle: -180° (left) to 0° (right) mapped from 0 to 500
  const needleAngle = -180 + ratio * 180;

  return (
    <div
      className="relative flex flex-col items-center"
      role="img"
      aria-label={`Air Quality Index: ${aqi} – ${label}`}
    >
      <svg
        width={width}
        height={width / 2 + stroke}
        viewBox={`0 0 ${width} ${width / 2 + stroke}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="20%" stopColor="#eab308" />
            <stop offset="40%" stopColor="#f97316" />
            <stop offset="60%" stopColor="#ef4444" />
            <stop offset="80%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          {/* Glow filter */}
          <filter id="aqiGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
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
          stroke="white"
          strokeOpacity={0.06}
          strokeWidth={stroke}
          strokeLinecap="round"
        />

        {/* Gradient arc (filled portion) */}
        <motion.path
          d={`M ${stroke / 2},${cy} A ${radius},${radius} 0 0 1 ${width - stroke / 2},${cy}`}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ type: 'spring', damping: 30, stiffness: 100, delay: 0.2 }}
        />

        {/* Needle */}
        <motion.line
          x1={cx}
          y1={cy}
          x2={cx - radius + stroke * 1.5}
          y2={cy}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          filter="url(#aqiGlow)"
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          initial={{ rotate: -180 }}
          animate={{ rotate: needleAngle }}
          transition={{ type: 'spring', damping: 20, stiffness: 80, delay: 0.3 }}
        />

        {/* Center dot */}
        <circle cx={cx} cy={cy} r={stroke / 2.5} fill={color} />
      </svg>

      {/* Number & label overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-2 pointer-events-none">
        <motion.span
          className="font-display font-bold text-white leading-none"
          style={{ fontSize, textShadow: `0 0 24px ${color}60` }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 14, delay: 0.5 }}
        >
          {clampedAqi}
        </motion.span>

        <motion.span
          className="font-body font-medium mt-1"
          style={{ fontSize: labelSize, color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {label}
        </motion.span>
      </div>

      {/* Pulsing glow ring */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: width * 0.45,
          height: width * 0.45,
          bottom: 0,
          left: '50%',
          x: '-50%',
          background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
    </div>
  );
}

export default AqiGauge;
