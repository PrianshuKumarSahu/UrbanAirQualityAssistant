'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Clock, Wind } from 'lucide-react';
import { cn, getAqiColor } from '@/lib/utils';
import { getAqiLevel as getAqiLevelInfo } from '@/lib/utils';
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
  const diff = Date.now() - new Date(iso).getTime();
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
    <Card className="min-h-[320px] flex flex-col gap-4">
      <div className="flex justify-between">
        <div className="h-4 w-40 rounded bg-white/10 animate-pulse" />
        <div className="h-4 w-20 rounded bg-white/10 animate-pulse" />
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="h-32 w-56 rounded-full bg-white/5 animate-pulse" />
      </div>
      <div className="flex gap-3">
        <div className="h-6 w-20 rounded-full bg-white/10 animate-pulse" />
        <div className="h-6 w-28 rounded bg-white/10 animate-pulse" />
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
  const station = propStation ?? data?.station?.name ?? data?.station ?? 'Local Monitoring Station';
  const dominantPollutant = propDominantPollutant ?? data?.dominentpol ?? data?.dominantPol ?? 'pm25';
  const lastUpdated = propLastUpdated ?? data?.time?.s ?? data?.time ?? new Date().toISOString();

  const color = useMemo(() => getAqiColor(aqi), [aqi]);

  if (loading) return <Skeleton />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <Card
        hover
        glow
        glowColor={color}
        className="relative overflow-hidden"
      >
        {/* Colored left border accent */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />

        {/* Top row */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-sm font-display font-semibold text-white/90 truncate max-w-[220px]">
              {station}
            </h3>
          </div>
          <span className="flex items-center gap-1 text-xs text-white/40">
            <Clock size={12} aria-hidden="true" />
            {relativeTime(lastUpdated)}
          </span>
        </div>

        {/* Gauge */}
        <div className="flex justify-center py-2">
          <AqiGauge aqi={aqi} size="md" />
        </div>

        {/* Bottom row */}
        <div className="flex items-center gap-3 mt-4">
          <Badge variant={mapLevelToBadgeVariant(aqi)} size="sm">
            <Wind size={12} className="mr-0.5" aria-hidden="true" />
            {dominantPollutant.toUpperCase()}
          </Badge>
          <span className="text-xs text-white/40">
            Updated {relativeTime(lastUpdated)}
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

export default AqiCard;
