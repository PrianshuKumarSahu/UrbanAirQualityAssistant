'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Clock, Wind, MapPin, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { cn, getAqiColor, getAqiLabel } from '@/lib/utils';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import AqiGauge from '@/components/dashboard/AqiGauge';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AqiCardProps {
  aqi?: number;
  station?: string;
  dominantPollutant?: string;
  lastUpdated?: string;
  loading?: boolean;
  data?: any;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mapLevelToBadgeVariant(
  aqi: number,
): 'good' | 'moderate' | 'unhealthy' | 'veryUnhealthy' | 'hazardous' {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'veryUnhealthy';
  return 'hazardous';
}

function relativeTime(iso: string): string {
  if (!iso) return 'Recent';
  const diff = Date.now() - new Date(iso).getTime();
  if (isNaN(diff)) return 'Recent';
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ---------------------------------------------------------------------------
// Skeleton Loader
// ---------------------------------------------------------------------------

function Skeleton() {
  return (
    <Card className="min-h-[320px] flex flex-col justify-between p-6">
      <div className="flex justify-between items-center">
        <div className="h-5 w-48 rounded bg-white/10 animate-pulse" />
        <div className="h-4 w-20 rounded bg-white/10 animate-pulse" />
      </div>
      <div className="flex-1 flex items-center justify-center py-6">
        <div className="h-36 w-56 rounded-full bg-white/5 animate-pulse" />
      </div>
      <div className="flex gap-3">
        <div className="h-7 w-24 rounded-full bg-white/10 animate-pulse" />
        <div className="h-7 w-32 rounded bg-white/10 animate-pulse" />
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AqiCard({
  aqi: propAqi,
  station: propStation,
  dominantPollutant: propDominantPollutant,
  lastUpdated: propLastUpdated,
  loading = false,
  data,
}: AqiCardProps) {
  const aqi = propAqi ?? data?.aqi ?? 0;
  const station =
    propStation ??
    data?.station?.name ??
    data?.city?.name ??
    data?.station ??
    'Local Air Quality Station';
  const dominantPollutant =
    propDominantPollutant ??
    data?.dominentpol ??
    data?.dominantPol ??
    'pm25';
  const lastUpdated =
    propLastUpdated ?? data?.time?.s ?? data?.time?.iso ?? data?.time ?? '';

  const color = useMemo(() => getAqiColor(aqi), [aqi]);
  const label = useMemo(() => getAqiLabel(aqi), [aqi]);

  if (loading) return <Skeleton />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Card
        hover
        glow
        glowColor={color}
        className="relative overflow-hidden p-6 sm:p-7 flex flex-col justify-between"
      >
        {/* Subtle top indicator bar (cleanly aligned with the card rounded edge) */}
        <div
          className="absolute top-0 inset-x-0 h-1.5 transition-colors duration-500"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />

        {/* Top Header Row: Station Name & Last Updated */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${color}15`,
                borderColor: `${color}30`,
                color: color,
              }}
            >
              <MapPin size={16} />
            </div>
            <div className="min-w-0">
              <h3
                className="text-sm sm:text-base font-display font-semibold text-white/95 truncate"
                title={station}
              >
                {station}
              </h3>
              <p className="text-[11px] text-white/40">Real-time ground station data</p>
            </div>
          </div>

          <span className="flex items-center gap-1.5 text-xs text-white/50 bg-white/5 px-2.5 py-1 rounded-full shrink-0 border border-white/5">
            <Clock size={12} className="text-white/40" aria-hidden="true" />
            {relativeTime(lastUpdated)}
          </span>
        </div>

        {/* Center: Gauge with dedicated clear spacing */}
        <div className="flex justify-center py-4 sm:py-6">
          <AqiGauge aqi={aqi} size="md" showLabel={true} />
        </div>

        {/* Bottom Row: Dominant Pollutant & WHO Health Guideline Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/5 mt-2">
          <div className="flex items-center gap-2">
            <Badge variant={mapLevelToBadgeVariant(aqi)} size="sm">
              <Wind size={12} className="mr-1" aria-hidden="true" />
              Dominant: {dominantPollutant.toUpperCase()}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-white/60">
            {aqi <= 50 ? (
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 size={13} /> WHO Air Standard Met
              </span>
            ) : aqi <= 100 ? (
              <span className="flex items-center gap-1 text-amber-300">
                Moderate Exposure
              </span>
            ) : (
              <span className="flex items-center gap-1 text-rose-400">
                <ShieldAlert size={13} /> WHO Standard Exceeded
              </span>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export default AqiCard;
