'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Sparkles,
  Leaf,
  BookmarkCheck,
  RefreshCw,
  AlertTriangle,
  Locate,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SelectableOptionCard } from '@/components/impact/SelectableOptionCard';
import { useAqi } from '@/hooks/useAqi';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getAqiBadgeVariant, getAqiLevel } from '@/lib/utils';
import {
  DEFAULT_DAILY_ROUTINE,
  ROUTINE_PREFERENCE_OPTIONS,
} from '@/data/routines';
import type { RoutineActivity } from '@/types';

/**
 * GenAI low-emission daily routine planner adapted to live local AQI telemetry
 * and family vulnerability preferences.
 */
export default function RoutinesPage() {
  const { coords } = useGeolocation();
  const { data: aqiData } = useAqi({
    lat: coords?.lat,
    lng: coords?.lng,
    city: coords ? undefined : 'Delhi',
  });
  const aqi = aqiData?.aqi || 168;
  const aqiInfo = getAqiLevel(aqi);

  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([
    'children',
    'transit_commute',
  ]);
  const [loading, setLoading] = useState(false);
  const [routine, setRoutine] = useState<RoutineActivity[]>([...DEFAULT_DAILY_ROUTINE]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const togglePref = (id: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    setLoading(true);
    setSavedSuccess(false);

    try {
      const res = await fetch('/api/routines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aqi,
          location: aqiData?.station?.name || 'Urban Region',
          preferences: selectedPrefs.map(
            (id) => ROUTINE_PREFERENCE_OPTIONS.find((p) => p.id === id)?.label || id
          ),
        }),
      });

      if (res.ok) {
        const result = (await res.json()) as { activities?: RoutineActivity[] };
        if (Array.isArray(result.activities) && result.activities.length > 0) {
          setRoutine(result.activities);
        }
      }
    } catch (err) {
      console.error('Failed to generate routine:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRoutine = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('breathesafe_saved_routine', JSON.stringify(routine));
      } catch (storageErr) {
        console.warn('[RoutinesPage] Could not save routine locally:', storageErr);
      }
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-16 pt-28 pb-20">
      <div className="max-w-6xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            GenAI Smog Navigation
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Low-Emission <span className="gradient-text">Daily Routine Planner</span>
          </h1>
          <p className="text-white/60 text-base max-w-2xl leading-relaxed">
            Synchronize your day with local air conditions. Our AI plans low-polluting schedules
            that minimize toxic smog inhalation and reduce your footprint.
          </p>
        </motion.div>

        <Card className="p-6 gradient-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-2xl text-white shadow-lg shrink-0"
                style={{ backgroundColor: aqiInfo.color }}
                aria-label={`Current AQI ${aqi}`}
              >
                {aqi}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-white/55">
                    Current Air Context
                  </span>
                  <Badge variant={getAqiBadgeVariant(aqi)}>{aqiInfo.level}</Badge>
                  {coords && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-brand-400">
                      <Locate className="w-3 h-3" aria-hidden="true" /> Live GPS
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-white mt-0.5">
                  {aqiData?.station?.name || 'Urban Smog Advisory Zone'}
                </h2>
                <p className="text-xs text-white/60">{aqiInfo.healthImplication}</p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleGenerate}
              loading={loading}
              className="gap-2 self-start sm:self-center"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Re-optimize Routine
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-white mb-2 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-brand-400" aria-hidden="true" />
            Personalize for Your Household &amp; Lifestyle
          </h2>
          <p className="text-xs text-white/55 mb-4">
            Select the factors that describe your daily life to tailor the AI schedule:
          </p>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            role="group"
            aria-label="Household and lifestyle preferences"
          >
            {ROUTINE_PREFERENCE_OPTIONS.map((pref) => (
              <SelectableOptionCard
                key={pref.id}
                id={pref.id}
                label={pref.label}
                checked={selectedPrefs.includes(pref.id)}
                onToggle={togglePref}
                compact
              />
            ))}
          </div>

          <div className="mt-5 flex justify-end">
            <Button
              variant="primary"
              onClick={handleGenerate}
              loading={loading}
              className="gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Generate AI Low-Emission Schedule
            </Button>
          </div>
        </Card>

        <section aria-label="Recommended daily schedule" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-400" aria-hidden="true" />
                Recommended Daily Schedule
              </h2>
              <p className="text-xs text-white/55">
                Timeline designed to curb high-emission peaks and shield vulnerable respiratory organs
              </p>
            </div>

            <div aria-live="polite">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSaveRoutine}
                className="gap-2 text-xs"
              >
                <BookmarkCheck className="w-4 h-4 text-brand-400" aria-hidden="true" />
                {savedSuccess ? 'Routine Saved!' : 'Save Routine'}
              </Button>
            </div>
          </div>

          <div className="space-y-3 relative before:absolute before:inset-0 before:left-4 sm:before:left-6 before:w-0.5 before:bg-white/10 before:z-0">
            {routine.map((item) => (
              <motion.div
                key={`${item.time}-${item.activity}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="relative z-10 pl-10 sm:pl-14"
              >
                <div
                  className="absolute left-2.5 sm:left-4.5 top-5 -translate-x-1/2 w-4 h-4 rounded-full bg-surface-950 border-2 border-brand-400 flex items-center justify-center"
                  aria-hidden="true"
                />

                <Card className="p-5 hover:border-white/20 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-semibold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md">
                        {item.time}
                      </span>
                      <h3 className="font-semibold text-white text-base">{item.activity}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={item.location === 'indoor' ? 'good' : 'moderate'}
                        size="sm"
                      >
                        {item.location === 'indoor' ? 'Indoor Space' : 'Outdoor Transit'}
                      </Badge>
                      <span className="text-[11px] text-white/55 uppercase tracking-wider font-mono">
                        Emission: {item.emission_level}
                      </span>
                    </div>
                  </div>

                  {item.alternative && (
                    <div className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 my-2 flex items-start gap-2">
                      <AlertTriangle
                        className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <span className="font-semibold text-amber-300">Smog Alternative: </span>
                        {item.alternative}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-white/65 leading-relaxed mt-1">
                    <span className="text-white/85 font-medium">Why it matters: </span>
                    {item.impact_note}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
