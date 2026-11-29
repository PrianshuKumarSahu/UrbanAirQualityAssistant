// ============================================================================
// BreatheSafe - WAQI (World Air Quality Index) API Client
// ============================================================================
// Wraps the WAQI JSON API with strict TypeScript types, error handling,
// and an in-memory cache (10-minute TTL).
// ============================================================================

import type { AqiData, ForecastDay, IaqiEntry, PollutantValues } from '@/types';
import { createFallbackAqiData } from '@/lib/aqi-fallback';

const WAQI_BASE = 'https://api.waqi.info';
const WAQI_TOKEN = process.env.WAQI_API_TOKEN;

// ---------------------------------------------------------------------------
// Cache layer — Map with 10-minute TTL
// ---------------------------------------------------------------------------

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/** Clears the WAQI in-memory cache (primarily used for unit tests). */
export function clearAqiCache(): void {
  cache.clear();
}

// ---------------------------------------------------------------------------
// Raw WAQI Response Shapes
// ---------------------------------------------------------------------------

export interface RawWaqiData {
  aqi?: number | string;
  city?: { name?: string; geo?: [number, number]; url?: string; location?: string };
  station?: { name?: string; geo?: [number, number] } | string;
  attributions?: Array<{ name?: string; url?: string }>;
  dominentpol?: string;
  iaqi?: Record<string, IaqiEntry>;
  pollutants?: PollutantValues;
  time?: { s?: string; tz?: string; iso?: string } | string;
  forecast?: {
    daily?: {
      pm25?: ForecastDay[];
      [key: string]: ForecastDay[] | undefined;
    };
  } | ForecastDay[];
}

interface WaqiResponse {
  status: string;
  data: RawWaqiData;
}

export interface WaqiStationSearchItem {
  uid: number;
  aqi: string;
  station: { name: string; geo: [number, number]; url: string };
  time: { stime: string; tz: string };
}

interface WaqiSearchResult {
  status: string;
  data: WaqiStationSearchItem[];
}

/**
 * Generic fetcher with timeout and error handling.
 */
async function waqiFetch<T>(url: string): Promise<T> {
  if (!WAQI_TOKEN) {
    throw new Error(
      'WAQI_API_TOKEN is not configured. Set the env var to use the air quality API.'
    );
  }

  const response = await fetch(url, { next: { revalidate: 600 } });

  if (!response.ok) {
    throw new Error(
      `WAQI API request failed: ${response.status} ${response.statusText}`
    );
  }

  return (await response.json()) as T;
}

/**
 * Extracts a numeric pollutant value safely from iaqi or pollutants payload.
 */
function extractPollutant(
  iaqi: Record<string, IaqiEntry> | undefined,
  pollutants: PollutantValues | undefined,
  key: keyof PollutantValues
): number | undefined {
  const fromIaqi = iaqi?.[String(key)]?.v;
  if (typeof fromIaqi === 'number') return fromIaqi;
  const fromPollutants = pollutants?.[key];
  return typeof fromPollutants === 'number' ? fromPollutants : undefined;
}

/**
 * Transforms raw WAQI response data into a strictly typed, resilient AqiData shape.
 */
export function parseAqiData(data: RawWaqiData | null | undefined): AqiData {
  if (!data) {
    return createFallbackAqiData();
  }

  const stationName =
    data.city?.name ||
    (typeof data.station === 'object' ? data.station?.name : data.station) ||
    data.attributions?.[0]?.name ||
    'Local Monitoring Station';

  const stationGeo: [number, number] =
    data.city?.geo ||
    (typeof data.station === 'object' ? data.station?.geo : undefined) ||
    [0, 0];

  const timeStr =
    typeof data.time === 'object' && data.time !== null
      ? data.time.s || data.time.iso || new Date().toISOString()
      : typeof data.time === 'string'
      ? data.time
      : new Date().toISOString();

  const timeTz =
    typeof data.time === 'object' && data.time !== null && data.time.tz
      ? data.time.tz
      : '+05:30';

  const parsedAqi =
    typeof data.aqi === 'number'
      ? data.aqi
      : typeof data.aqi === 'string' && !Number.isNaN(Number(data.aqi))
      ? Number(data.aqi)
      : 125;

  const forecastList: ForecastDay[] = Array.isArray(data.forecast)
    ? data.forecast
    : data.forecast?.daily?.pm25 ?? [];

  const dominantPol = data.dominentpol || 'pm25';

  return {
    aqi: parsedAqi,
    station: {
      name: stationName,
      geo: stationGeo,
    },
    city: data.city ? { ...data.city, name: data.city.name ?? stationName } : { name: stationName },
    pollutants: {
      pm25: extractPollutant(data.iaqi, data.pollutants, 'pm25'),
      pm10: extractPollutant(data.iaqi, data.pollutants, 'pm10'),
      o3: extractPollutant(data.iaqi, data.pollutants, 'o3'),
      no2: extractPollutant(data.iaqi, data.pollutants, 'no2'),
      so2: extractPollutant(data.iaqi, data.pollutants, 'so2'),
      co: extractPollutant(data.iaqi, data.pollutants, 'co'),
    },
    iaqi: data.iaqi || {},
    forecast: forecastList,
    time: { s: timeStr, tz: timeTz },
    dominantPol,
    dominentpol: dominantPol,
    raw: data as Record<string, unknown>,
  };
}

// ---------------------------------------------------------------------------
// Exported API functions
// ---------------------------------------------------------------------------

/**
 * Fetches AQI data for a given city name.
 * Results are cached for 10 minutes.
 */
export async function getAqiByCity(city: string): Promise<AqiData> {
  const cacheKey = `city:${city.toLowerCase()}`;
  const cached = getCached<AqiData>(cacheKey);
  if (cached) return cached;

  const url = `${WAQI_BASE}/feed/${encodeURIComponent(city)}/?token=${WAQI_TOKEN}`;
  const response = await waqiFetch<WaqiResponse>(url);

  if (response.status !== 'ok') {
    throw new Error(`WAQI returned status "${response.status}" for city "${city}".`);
  }

  const parsed = parseAqiData(response.data);
  setCache(cacheKey, parsed);
  return parsed;
}

/**
 * Fetches AQI data for geographic coordinates.
 * Results are cached for 10 minutes.
 */
export async function getAqiByGeo(lat: number, lng: number): Promise<AqiData> {
  const cacheKey = `geo:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = getCached<AqiData>(cacheKey);
  if (cached) return cached;

  const url = `${WAQI_BASE}/feed/geo:${lat};${lng}/?token=${WAQI_TOKEN}`;
  const response = await waqiFetch<WaqiResponse>(url);

  if (response.status !== 'ok') {
    throw new Error(
      `WAQI returned status "${response.status}" for coordinates (${lat}, ${lng}).`
    );
  }

  const parsed = parseAqiData(response.data);
  setCache(cacheKey, parsed);
  return parsed;
}

/**
 * Fetches detailed data for a specific monitoring station.
 * Results are cached for 10 minutes.
 */
export async function getAqiFeed(stationId: string): Promise<AqiData> {
  const cacheKey = `station:${stationId}`;
  const cached = getCached<AqiData>(cacheKey);
  if (cached) return cached;

  const url = `${WAQI_BASE}/feed/@${encodeURIComponent(stationId)}/?token=${WAQI_TOKEN}`;
  const response = await waqiFetch<WaqiResponse>(url);

  if (response.status !== 'ok') {
    throw new Error(
      `WAQI returned status "${response.status}" for station "${stationId}".`
    );
  }

  const parsed = parseAqiData(response.data);
  setCache(cacheKey, parsed);
  return parsed;
}

/**
 * Searches for air quality monitoring stations by keyword.
 * Results are cached for 10 minutes.
 */
export async function searchStations(keyword: string): Promise<WaqiStationSearchItem[]> {
  const cacheKey = `search:${keyword.toLowerCase()}`;
  const cached = getCached<WaqiStationSearchItem[]>(cacheKey);
  if (cached) return cached;

  const url = `${WAQI_BASE}/search/?keyword=${encodeURIComponent(keyword)}&token=${WAQI_TOKEN}`;
  const response = await waqiFetch<WaqiSearchResult>(url);

  if (response.status !== 'ok') {
    throw new Error(
      `WAQI search returned status "${response.status}" for keyword "${keyword}".`
    );
  }

  setCache(cacheKey, response.data);
  return response.data;
}
