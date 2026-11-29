import { describe, it, expect } from 'vitest';
import {
  cn,
  getAqiLevel,
  getAqiColor,
  getAqiGradient,
  formatNumber,
  sanitizeInput,
} from '@/lib/utils';

describe('BreatheSafe Utilities', () => {
  describe('cn (Tailwind class merger)', () => {
    it('merges multiple class strings correctly', () => {
      const result = cn('bg-red-500', 'text-white', 'p-4');
      expect(result).toBe('bg-red-500 text-white p-4');
    });

    it('resolves conflicting tailwind classes', () => {
      const result = cn('p-2', 'p-4');
      expect(result).toBe('p-4');
    });

    it('handles falsy and conditional values', () => {
      const condition = false;
      const result = cn('base-class', condition && 'hidden', undefined, null);
      expect(result).toBe('base-class');
    });
  });

  describe('getAqiLevel & getAqiColor', () => {
    it('correctly categorizes Good AQI (0-50)', () => {
      const level = getAqiLevel(25);
      expect(level.level).toBe('Good');
      expect(level.color).toBe('#22c55e');
      expect(getAqiColor(25)).toBe('#22c55e');
    });

    it('correctly categorizes Moderate AQI (51-100)', () => {
      const level = getAqiLevel(75);
      expect(level.level).toBe('Moderate');
      expect(level.color).toBe('#eab308');
    });

    it('correctly categorizes Unhealthy for Sensitive Groups (101-150)', () => {
      const level = getAqiLevel(130);
      expect(level.level).toBe('Unhealthy for Sensitive Groups');
      expect(level.color).toBe('#f97316');
    });

    it('correctly categorizes Unhealthy AQI (151-200)', () => {
      const level = getAqiLevel(175);
      expect(level.level).toBe('Unhealthy');
      expect(level.color).toBe('#ef4444');
    });

    it('correctly categorizes Very Unhealthy AQI (201-300)', () => {
      const level = getAqiLevel(250);
      expect(level.level).toBe('Very Unhealthy');
      expect(level.color).toBe('#a855f7');
    });

    it('correctly categorizes Hazardous AQI (301+)', () => {
      const level = getAqiLevel(420);
      expect(level.level).toBe('Hazardous');
      expect(level.color).toBe('#7f1d1d');
    });
  });

  describe('getAqiGradient', () => {
    it('returns a valid CSS linear-gradient string', () => {
      const grad = getAqiGradient(180);
      expect(grad).toContain('linear-gradient');
      expect(grad).toContain('#ef4444');
    });
  });

  describe('formatNumber', () => {
    it('formats large numbers with commas', () => {
      expect(formatNumber(1250000)).toBe('1,250,000');
      expect(formatNumber(42)).toBe('42');
    });
  });

  describe('sanitizeInput (Security)', () => {
    it('strips HTML and script tags to prevent XSS injection', () => {
      const malicious = '<script>alert("XSS")</script>Clean Air Plan';
      expect(sanitizeInput(malicious)).toBe('alert("XSS")Clean Air Plan');
    });

    it('strips nested HTML tags', () => {
      const html = '<div class="banner"><b>Pollution Alert</b></div>';
      expect(sanitizeInput(html)).toBe('Pollution Alert');
    });

    it('caps strings to 1000 characters to prevent buffer issues', () => {
      const longInput = 'A'.repeat(1500);
      expect(sanitizeInput(longInput).length).toBe(1000);
    });
  });
});
