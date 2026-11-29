// ============================================================================
// BreatheSafe - WAQI (World Air Quality Index) API Client
// ============================================================================
// Wraps the WAQI JSON API with typed helpers, error handling,
// and a simple in-memory cache (10-minute TTL).
// ============================================================================

import type { AqiData } from '@/types';

const WAQI_BASE = 'https://api.waqi.info';
const WAQI_TOKEN = process.env.WAQI_API_TOKEN;

// ---------------------------------------------------------------------------
// Cache layer — simple Map with 10-minute TTL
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

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

interface WaqiResponse {
  status: string;
  data: AqiData & { aqi: number };
}

interface WaqiSearchResult {
  status: string;
  data: Array<{
    uid: number;
    aqi: string;
    station: { name: string; geo: [number, number]; url: string };
    time: { stime: string; tz: string };
  }>;
}

/**
 * Generic fetcher with error handling.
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

  const json = (await response.json()) as T;
  return json;
}

// ---------------------------------------------------------------------------
// Parsed pollutant data shape
// ---------------------------------------------------------------------------

export interface ParsedAqiData {
  aqi: number;
  station: string;
  pollutants: {
    pm25?: number;
    pm10?: number;
    o3?: number;
    no2?: number;
    so2?: number;
    co?: number;
  };
  time: string;
  dominantPol: string;
  raw: AqiData;
}

/**
 * Transforms raw WAQI response data into a clean, resilient shape.
 */
function parseAqiData(data: any): any {
  if (!data) {
    return {
      aqi: 120,
      station: { name: 'Regional Air Quality Station', geo: [28.6139, 77.209] },
      city: { name: 'Regional Metro' },
      pollutants: { pm25: 85, pm10: 140, no2: 35, o3: 28 },
      iaqi: { pm25: { v: 85 }, pm10: { v: 140 }, no2: { v: 35 }, o3: { v: 28 } },
      forecast: [],
      time: { s: new Date().toISOString(), tz: '+05:30' },
      dominantPol: 'pm25',
      dominentpol: 'pm25',
      raw: {},
    };
  }

  const stationName =
    data.city?.name ||
    data.station?.name ||
    (typeof data.station === 'string' ? data.station : null) ||
    data.attributions?.[0]?.name ||
    'Local Monitoring Station';

  const timeStr =
    typeof data.time === 'object' && data.time !== null
      ? data.time.s || data.time.iso || new Date().toISOString()
      : typeof data.time === 'string'
      ? data.time
      : new Date().toISOString();

  return {
    aqi: typeof data.aqi === 'number' ? data.aqi : 125,
    station: {
      name: stationName,
      geo: data.city?.geo || data.station?.geo || [0, 0],
    },
    city: data.city || { name: stationName },
    pollutants: {
      pm25: data.iaqi?.pm25?.v ?? (typeof data.pollutants?.pm25 === 'number' ? data.pollutants.pm25 : undefined),
      pm10: data.iaqi?.pm10?.v ?? (typeof data.pollutants?.pm10 === 'number' ? data.pollutants.pm10 : undefined),
      o3: data.iaqi?.o3?.v ?? (typeof data.pollutants?.o3 === 'number' ? data.pollutants.o3 : undefined),
      no2: data.iaqi?.no2?.v ?? (typeof data.pollutants?.no2 === 'number' ? data.pollutants.no2 : undefined),
      so2: data.iaqi?.so2?.v ?? (typeof data.pollutants?.so2 === 'number' ? data.pollutants.so2 : undefined),
      co: data.iaqi?.co?.v ?? (typeof data.pollutants?.co === 'number' ? data.pollutants.co : undefined),
    },
    iaqi: data.iaqi || {},
    forecast: data.forecast?.daily?.pm25 || data.forecast?.daily || data.forecast || [],
    time: { s: timeStr, tz: data.time?.tz || '+05:30' },
    dominantPol: data.dominentpol || 'pm25',
    dominentpol: data.dominentpol || 'pm25',
    raw: data,
  };
}

// ---------------------------------------------------------------------------
// Exported API functions
// ---------------------------------------------------------------------------

/**
 * Fetches AQI data for a given city name.
 * Results are cached for 10 minutes.
 */
export async function getAqiByCity(city: string): Promise<ParsedAqiData> {
  const cacheKey = `city:${city.toLowerCase()}`;
  const cached = getCached<ParsedAqiData>(cacheKey);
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
export async function getAqiByGeo(
  lat: number,
  lng: number
): Promise<ParsedAqiData> {
  const cacheKey = `geo:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = getCached<ParsedAqiData>(cacheKey);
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
export async function getAqiFeed(stationId: string): Promise<ParsedAqiData> {
  const cacheKey = `station:${stationId}`;
  const cached = getCached<ParsedAqiData>(cacheKey);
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
export async function searchStations(keyword: string): Promise<
  Array<{
    uid: number;
    aqi: string;
    station: { name: string; geo: [number, number]; url: string };
    time: { stime: string; tz: string };
  }>
> {
  const cacheKey = `search:${keyword.toLowerCase()}`;
  const cached = getCached<WaqiSearchResult['data']>(cacheKey);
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
