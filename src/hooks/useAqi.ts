'use client';

// ============================================================================
// BreatheSafe - useAqi Hook
// ============================================================================
// Fetches and auto-refreshes AQI data from the internal /api/aqi endpoint.
// ============================================================================

import { useState, useEffect, useCallback } from 'react';
import type { AqiData } from '@/types';
import { createFallbackAqiData } from '@/lib/aqi-fallback';

/** How often to auto-refresh AQI data (15 minutes). */
const REFETCH_INTERVAL_MS = 15 * 60 * 1000;

export interface UseAqiOptions {
  /** City name to look up. */
  city?: string;
  /** Latitude for geo-based lookup. */
  lat?: number;
  /** Longitude for geo-based lookup. */
  lng?: number;
}

export interface UseAqiReturn {
  data: AqiData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * React hook that fetches AQI data from the backend API and auto-refreshes
 * every 15 minutes. Accepts either a `city` or `lat`/`lng` pair.
 */
export function useAqi(options: UseAqiOptions = {}): UseAqiReturn {
  const { city, lat, lng } = options;

  const [data, setData] = useState<AqiData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAqi = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (city) {
        params.set('city', city);
      } else if (lat !== undefined && lng !== undefined) {
        params.set('lat', String(lat));
        params.set('lng', String(lng));
      } else {
        params.set('city', 'Delhi');
      }

      const response = await fetch(`/api/aqi?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch AQI data (${response.status})`);
      }

      const json = (await response.json()) as AqiData;
      setData(json);
    } catch (err) {
      console.warn('[useAqi] API fetch warning, using regional fallback:', err);
      setData(createFallbackAqiData(city));
    } finally {
      setLoading(false);
    }
  }, [city, lat, lng]);

  // Initial fetch + auto-refetch every 15 minutes
  useEffect(() => {
    fetchAqi();

    const intervalId = setInterval(fetchAqi, REFETCH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [fetchAqi]);

  return { data, loading, error, refetch: fetchAqi };
}
