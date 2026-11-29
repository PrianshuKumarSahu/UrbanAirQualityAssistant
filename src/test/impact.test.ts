import { describe, it, expect } from 'vitest';
import { calculateImpactMetrics, HABITS, PROPOSED_ACTIONS } from '@/data/impact';
import { INDOOR_HACKS, filterHacks } from '@/data/hacks';
import { createFallbackAqiData } from '@/lib/aqi-fallback';
import { parseAqiData } from '@/lib/waqi';

describe('BreatheSafe Domain Data & Calculations', () => {
  describe('Impact Calculator Model', () => {
    it('calculates zero savings when no actions are selected', () => {
      const result = calculateImpactMetrics(['solo_drive'], []);
      expect(result.totalCo2Saved).toBe(0);
      expect(result.avgPm25Reduction).toBe(0);
      expect(result.totalCostSaved).toBe(0);
      expect(result.healthScore).toBe(15);
    });

    it('accurately aggregates CO2, PM2.5 drop, cost savings, and chart series', () => {
      const result = calculateImpactMetrics(
        ['solo_drive', 'inefficient_heating'],
        ['metro_carpool', 'clean_heating']
      );

      expect(result.totalCo2Saved).toBe(85 + 130);
      expect(result.avgPm25Reduction).toBe(Math.round((35 + 60) / 2));
      expect(result.totalCostSaved).toBe(65 + 35);
      expect(result.healthScore).toBe(15 + 25 + 30);
      expect(result.chartData).toHaveLength(3);
      expect(result.chartData[0].Current).toBe(140 + 210);
      expect(result.chartData[0].Optimized).toBe(350 - 215);
    });

    it('caps PM2.5 reduction at 92% and healthScore at 100', () => {
      const allActionIds = PROPOSED_ACTIONS.map((a) => a.id);
      const allHabitIds = HABITS.map((h) => h.id);
      const result = calculateImpactMetrics(allHabitIds, allActionIds);
      expect(result.avgPm25Reduction).toBeLessThanOrEqual(92);
      expect(result.healthScore).toBe(100);
    });
  });

  describe('Indoor Hacks Catalog & Filtering', () => {
    it('contains 15 validated indoor air hacks', () => {
      expect(INDOOR_HACKS).toHaveLength(15);
    });

    it('filters hacks by category and case-insensitive keyword', () => {
      const plants = filterHacks(INDOOR_HACKS, 'Plants', '');
      expect(plants.length).toBeGreaterThan(0);
      expect(plants.every((h) => h.category === 'Plants')).toBe(true);

      const merv = filterHacks(INDOOR_HACKS, 'All', 'merv-13');
      expect(merv).toHaveLength(1);
      expect(merv[0].title).toContain('DIY Box Fan Filter');
    });
  });

  describe('WAQI Data Normalization & Fallback', () => {
    it('creates valid fallback telemetry with city name', () => {
      const fallback = createFallbackAqiData('Delhi');
      expect(fallback.aqi).toBe(168);
      expect(fallback.station.name).toBe('Delhi Monitoring Station');
      expect(fallback.pollutants?.pm25).toBe(88);
    });

    it('normalizes raw WAQI payloads with missing fields gracefully', () => {
      const parsed = parseAqiData({
        aqi: 210,
        city: { name: 'Anand Vihar, Delhi', geo: [28.65, 77.31] },
        dominentpol: 'pm25',
        iaqi: { pm25: { v: 185 }, pm10: { v: 220 } },
      });

      expect(parsed.aqi).toBe(210);
      expect(parsed.station.name).toBe('Anand Vihar, Delhi');
      expect(parsed.pollutants?.pm25).toBe(185);
      expect(parsed.pollutants?.pm10).toBe(220);
    });

    it('returns canonical fallback when raw payload is null', () => {
      const parsed = parseAqiData(null);
      expect(parsed.aqi).toBe(168);
      expect(parsed.station.name).toBe('Regional Urban Monitoring Station');
    });
  });
});
