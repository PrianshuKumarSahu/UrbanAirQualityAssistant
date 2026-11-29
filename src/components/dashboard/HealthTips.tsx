'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Wind,
  Home,
  ShieldCheck,
  Droplets,
  Heart,
  TreePine,
  Eye,
  Bike,
  type LucideIcon,
} from 'lucide-react';
import Card from '@/components/ui/Card';

export interface HealthTipsProps {
  aqi: number;
  loading?: boolean;
}

interface Tip {
  icon: LucideIcon;
  title: string;
  description: string;
}

const TIP_SKELETON_KEYS = ['t1', 't2', 't3', 't4'] as const;

const TIP_TIERS: ReadonlyArray<{ maxAqi: number; tips: readonly Tip[] }> = [
  {
    maxAqi: 50,
    tips: [
      { icon: Bike, title: 'Enjoy outdoor activities', description: 'Air quality is great – go for a run, walk, or bike ride.' },
      { icon: Wind, title: 'Open your windows', description: 'Let fresh air circulate through your home.' },
      { icon: TreePine, title: 'Spend time in green spaces', description: 'Parks and gardens offer the cleanest air.' },
      { icon: Droplets, title: 'Stay hydrated', description: 'Drink plenty of water to support your respiratory system.' },
      { icon: Heart, title: 'Exercise freely', description: 'No restrictions on outdoor physical activity today.' },
    ],
  },
  {
    maxAqi: 100,
    tips: [
      { icon: Eye, title: 'Monitor conditions', description: 'Air is acceptable but watch for changes throughout the day.' },
      { icon: Heart, title: 'Sensitive groups take care', description: 'If you have asthma or heart disease, limit prolonged outdoor exertion.' },
      { icon: Bike, title: 'Moderate outdoor activity', description: 'Short outdoor activities are fine for most people.' },
      { icon: Droplets, title: 'Stay hydrated', description: 'Increase water intake during outdoor activities.' },
      { icon: TreePine, title: 'Prefer green corridors', description: 'Walk along tree-lined paths to reduce exposure.' },
    ],
  },
  {
    maxAqi: 150,
    tips: [
      { icon: ShieldCheck, title: 'Wear an N95 mask', description: 'Protect your lungs if you need to be outdoors for extended periods.' },
      { icon: Home, title: 'Limit outdoor time', description: 'Reduce prolonged outdoor exertion, especially for children and the elderly.' },
      { icon: Wind, title: 'Use air purifiers', description: 'Run HEPA air purifiers indoors to keep the air clean.' },
      { icon: Eye, title: 'Watch for symptoms', description: 'Coughing, irritation, or shortness of breath means head indoors.' },
      { icon: Droplets, title: 'Hydrate and rest', description: 'Your body works harder to filter pollutants – rest and drink water.' },
    ],
  },
  {
    maxAqi: 200,
    tips: [
      { icon: ShieldCheck, title: 'Wear N95 mask outdoors', description: 'An N95 mask is essential for any outdoor activity.' },
      { icon: Home, title: 'Keep windows closed', description: 'Seal your home and use air purifiers to maintain indoor air quality.' },
      { icon: Heart, title: 'Avoid exercise outdoors', description: 'Move workouts indoors or reschedule to a better day.' },
      { icon: Eye, title: 'Monitor health closely', description: 'Watch for persistent cough, chest tightness, or breathing difficulty.' },
      { icon: Droplets, title: 'Use saline nasal rinse', description: 'Flush out pollutants from nasal passages after any outdoor exposure.' },
    ],
  },
  {
    maxAqi: Number.POSITIVE_INFINITY,
    tips: [
      { icon: Home, title: 'Stay indoors', description: 'Avoid all outdoor activity. Keep all doors and windows sealed.' },
      { icon: ShieldCheck, title: 'N95 mask is mandatory', description: 'If you must go outside, an N95 mask is non-negotiable.' },
      { icon: Wind, title: 'Run all purifiers on max', description: 'Set every available air purifier to maximum in occupied rooms.' },
      { icon: Heart, title: 'Seek medical help if unwell', description: 'At this level, respiratory and cardiac symptoms can escalate quickly.' },
      { icon: Droplets, title: 'Keep wet towels at doors', description: 'Placing damp towels at gaps under doors helps filter seeping air.' },
    ],
  },
];

function getTips(aqi: number): readonly Tip[] {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  return (TIP_TIERS.find((tier) => safeAqi <= tier.maxAqi) ?? TIP_TIERS[TIP_TIERS.length - 1]).tips;
}

function TipSkeleton() {
  return (
    <Card className="space-y-4" aria-busy="true" aria-label="Loading health tips">
      <div className="h-5 w-32 bg-white/10 rounded animate-pulse" />
      {TIP_SKELETON_KEYS.map((key) => (
        <div key={key} className="flex gap-3 animate-pulse">
          <div className="h-9 w-9 rounded-lg bg-white/5" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-28 bg-white/10 rounded" />
            <div className="h-2.5 w-full bg-white/5 rounded" />
          </div>
        </div>
      ))}
    </Card>
  );
}

/**
 * Displays actionable respiratory protection guidance tailored to current AQI severity.
 */
export function HealthTips({ aqi, loading = false }: HealthTipsProps) {
  const tips = useMemo(() => getTips(aqi), [aqi]);

  if (loading) return <TipSkeleton />;

  return (
    <Card glow glowColor="#10b981">
      <div className="mb-5">
        <h2 className="font-display font-semibold text-white text-base bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">
          Health Tips
        </h2>
        <p className="text-xs text-white/55 mt-0.5">Based on current AQI level</p>
      </div>

      <ul className="space-y-4" aria-label="Health tips based on air quality">
        {tips.map((tip, idx) => {
          const Icon = tip.icon;
          return (
            <motion.li
              key={tip.title}
              className="flex gap-3 items-start"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.35, ease: 'easeOut' }}
            >
              <div className="flex shrink-0 items-center justify-center h-9 w-9 rounded-lg bg-brand-500/10">
                <Icon size={18} className="text-brand-400" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-white/95">{tip.title}</p>
                <p className="text-xs text-white/60 leading-relaxed">{tip.description}</p>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </Card>
  );
}

export default HealthTips;
