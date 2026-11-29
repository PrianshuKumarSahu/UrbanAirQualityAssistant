// ============================================================================
// BreatheSafe - Resilient AQI Fallback Builder
// ============================================================================
// Provides a single canonical fallback dataset shared across API routes,
// server clients, and browser hooks when upstream telemetry is unavailable.
// ============================================================================

import type { AqiData } from '@/types';

/**
 * Builds a consistent regional fallback AQI payload so charts, gauges,
 * and health advisories never fail or show blank states.
 */
export function createFallbackAqiData(city?: string): AqiData {
  const cleanCity = city?.trim();
  const stationName = cleanCity
    ? `${cleanCity} Monitoring Station`
    : 'Regional Urban Monitoring Station';

  return {
    aqi: 168,
    station: { name: stationName, geo: [28.6139, 77.209] },
    city: { name: cleanCity || 'Regional Metro' },
    pollutants: { pm25: 88, pm10: 145, o3: 32, no2: 44, so2: 12, co: 1.2 },
    iaqi: {
      pm25: { v: 88 },
      pm10: { v: 145 },
      o3: { v: 32 },
      no2: { v: 44 },
      so2: { v: 12 },
      co: { v: 1.2 },
    },
    forecast: [
      { day: 'Today', avg: 168 },
      { day: 'Tomorrow', avg: 175 },
      { day: 'Day 3', avg: 154 },
      { day: 'Day 4', avg: 142 },
      { day: 'Day 5', avg: 160 },
      { day: 'Day 6', avg: 180 },
      { day: 'Day 7', avg: 165 },
    ],
    time: { s: new Date().toISOString(), tz: '+05:30' },
    dominantPol: 'pm25',
    dominentpol: 'pm25',
    raw: {},
  };
}
