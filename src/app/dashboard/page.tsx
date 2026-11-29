'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Locate,
  Wind,
} from 'lucide-react';
import { cn, getAqiTextClass, sanitizeInput } from '@/lib/utils';
import { AqiCard } from '@/components/dashboard/AqiCard';
import { HealthTips } from '@/components/dashboard/HealthTips';
import { PollutantBreakdown } from '@/components/dashboard/PollutantBreakdown';
import { useAqi } from '@/hooks/useAqi';
import { useGeolocation } from '@/hooks/useGeolocation';
import type { ForecastDay } from '@/types';

/**
 * Real-time urban air quality dashboard with city search, GPS auto-detection,
 * WHO pollutant comparison, health advisories, and 7-day forecast.
 */
export default function DashboardPage() {
  const [searchInput, setSearchInput] = useState('');
  const [city, setCity] = useState('');
  const { coords, loading: geoLoading, error: geoError, requestLocation } = useGeolocation();
  const { data, loading, error, refetch } = useAqi({
    city: city || undefined,
    lat: !city && coords ? coords.lat : undefined,
    lng: !city && coords ? coords.lng : undefined,
  });

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const sanitized = sanitizeInput(searchInput);
      if (sanitized) setCity(sanitized);
    },
    [searchInput]
  );

  const handleAutoDetect = useCallback(() => {
    setCity('');
    requestLocation();
  }, [requestLocation]);

  const Skeleton = ({ className }: { className?: string }) => (
    <div className={cn('animate-pulse rounded-2xl bg-white/[0.04]', className)} />
  );

  const forecastList: ForecastDay[] = Array.isArray(data?.forecast)
    ? data.forecast
    : data?.forecast?.daily?.pm25 ?? [];

  const pollutantsData = data?.iaqi && Object.keys(data.iaqi).length > 0
    ? data.iaqi
    : data?.pollutants ?? {};

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-16 pt-24 pb-16">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Air Quality <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-white/60 mt-2">
            Monitor real-time air quality in your city
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3"
            role="search"
            aria-label="Search city air quality"
          >
            <div className="relative flex-1">
              <label htmlFor="city-search-input" className="sr-only">
                Search by city name
              </label>
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"
                aria-hidden="true"
              />
              <input
                id="city-search-input"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by city name…"
                aria-label="Search by city name"
                className="w-full pl-11 pr-4 py-3 glass-card bg-white/[0.04] border-white/[0.1] rounded-xl text-white placeholder:text-white/40 focus:border-brand-500/50 focus:bg-white/[0.06] transition-all outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleAutoDetect}
              disabled={geoLoading}
              aria-label="Auto-detect my location"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 glass-card-hover text-white/75 hover:text-white rounded-xl transition-colors disabled:opacity-50"
            >
              {geoLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Locate className="w-4 h-4" aria-hidden="true" />
              )}
              Auto-detect
            </button>
          </form>
          {geoError && (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {geoError}
            </p>
          )}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
              aria-busy="true"
              aria-label="Loading dashboard metrics"
            >
              <div className="grid md:grid-cols-3 gap-4">
                <Skeleton className="md:col-span-2 h-64" />
                <Skeleton className="h-64" />
              </div>
              <Skeleton className="h-48" />
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-28" />
                ))}
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass-card p-12 text-center"
              role="alert"
            >
              <AlertTriangle
                className="w-10 h-10 text-red-400 mx-auto mb-4"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-semibold mb-2">
                Something went wrong
              </h2>
              <p className="text-white/55 text-sm mb-6">{error}</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" /> Try Again
              </button>
            </motion.div>
          ) : data ? (
            <motion.div
              key="data"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Row 1 */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <AqiCard data={data} />
                </div>
                <HealthTips aqi={data.aqi} />
              </div>

              {/* Row 2 */}
              <PollutantBreakdown pollutants={pollutantsData} />

              {/* Row 3: Forecast */}
              {forecastList.length > 0 && (
                <section aria-label="7-Day Air Quality Forecast">
                  <h2 className="font-display text-lg font-semibold mb-3">
                    7-Day Forecast
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                    {forecastList.slice(0, 7).map((day, i) => {
                      const val = day.avg ?? day.aqi ?? 0;
                      return (
                        <motion.div
                          key={day.day || i}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 * i }}
                          className="glass-card p-4 text-center"
                        >
                          <span className="text-xs text-white/50">
                            {day.day ?? `Day ${i + 1}`}
                          </span>
                          <div
                            className={cn(
                              'text-2xl font-display font-bold mt-1',
                              getAqiTextClass(val)
                            )}
                          >
                            {day.avg ?? day.aqi ?? '—'}
                          </div>
                          <span className="text-xs text-white/40">AQI</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-16 text-center"
            >
              <Wind
                className="w-12 h-12 text-white/25 mx-auto mb-4"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-semibold mb-2">
                Search for a city
              </h2>
              <p className="text-white/50 text-sm">
                Enter a city name or auto-detect your location to view air quality data.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
