import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  cn,
  getAqiLevel,
  getAqiColor,
  getAqiLabel,
  getAqiBadgeVariant,
  getAqiTextClass,
  getAqiGradient,
  formatNumber,
  sanitizeInput,
  sanitizeSafeRedirect,
  getErrorMessage,
  debounce,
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

  describe('getAqiLevel, getAqiColor, getAqiLabel, getAqiBadgeVariant, getAqiTextClass', () => {
    it('correctly categorizes Good AQI (0-50)', () => {
      const level = getAqiLevel(25);
      expect(level.level).toBe('Good');
      expect(level.color).toBe('#22c55e');
      expect(getAqiColor(50)).toBe('#22c55e');
      expect(getAqiLabel(0)).toBe('Good');
      expect(getAqiBadgeVariant(25)).toBe('good');
      expect(getAqiTextClass(25)).toBe('text-green-400');
    });

    it('correctly categorizes Moderate AQI (51-100)', () => {
      const level = getAqiLevel(75);
      expect(level.level).toBe('Moderate');
      expect(level.color).toBe('#eab308');
      expect(getAqiBadgeVariant(100)).toBe('moderate');
      expect(getAqiTextClass(75)).toBe('text-yellow-400');
    });

    it('correctly categorizes Unhealthy for Sensitive Groups (101-150)', () => {
      const level = getAqiLevel(130);
      expect(level.level).toBe('Unhealthy for Sensitive Groups');
      expect(level.color).toBe('#f97316');
      expect(getAqiBadgeVariant(130)).toBe('unhealthy');
      expect(getAqiTextClass(130)).toBe('text-orange-400');
    });

    it('correctly categorizes Unhealthy AQI (151-200)', () => {
      const level = getAqiLevel(175);
      expect(level.level).toBe('Unhealthy');
      expect(level.color).toBe('#ef4444');
      expect(getAqiBadgeVariant(175)).toBe('unhealthy');
      expect(getAqiTextClass(175)).toBe('text-red-400');
    });

    it('correctly categorizes Very Unhealthy AQI (201-300)', () => {
      const level = getAqiLevel(250);
      expect(level.level).toBe('Very Unhealthy');
      expect(level.color).toBe('#a855f7');
      expect(getAqiBadgeVariant(250)).toBe('veryUnhealthy');
      expect(getAqiTextClass(250)).toBe('text-purple-400');
    });

    it('correctly categorizes Hazardous AQI (301+)', () => {
      const level = getAqiLevel(420);
      expect(level.level).toBe('Hazardous');
      expect(level.color).toBe('#7f1d1d');
      expect(getAqiBadgeVariant(420)).toBe('hazardous');
    });
  });

  describe('getAqiGradient', () => {
    it('returns valid CSS linear-gradient strings across severity tiers', () => {
      expect(getAqiGradient(30)).toContain('#22c55e');
      expect(getAqiGradient(80)).toContain('#eab308');
      expect(getAqiGradient(130)).toContain('#f97316');
      expect(getAqiGradient(180)).toContain('#ef4444');
      expect(getAqiGradient(260)).toContain('#a855f7');
      expect(getAqiGradient(380)).toContain('#7f1d1d');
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

    it('strips nested HTML tags and control characters', () => {
      const html = '<div class="banner"><b>Pollution\x00 Alert</b></div>';
      expect(sanitizeInput(html)).toBe('Pollution Alert');
    });

    it('caps strings to 1000 characters to prevent buffer issues', () => {
      const longInput = 'A'.repeat(1500);
      expect(sanitizeInput(longInput).length).toBe(1000);
    });
  });

  describe('sanitizeSafeRedirect (Open Redirect Prevention)', () => {
    it('permits valid internal paths', () => {
      expect(sanitizeSafeRedirect('/dashboard')).toBe('/dashboard');
      expect(sanitizeSafeRedirect('/routines?aqi=200')).toBe('/routines?aqi=200');
    });

    it('blocks protocol-relative, backslash, and external URLs', () => {
      expect(sanitizeSafeRedirect('//evil.com')).toBe('/dashboard');
      expect(sanitizeSafeRedirect('/\\evil.com')).toBe('/dashboard');
      expect(sanitizeSafeRedirect('https://evil.com')).toBe('/dashboard');
      expect(sanitizeSafeRedirect(null, '/')).toBe('/');
    });
  });

  describe('getErrorMessage', () => {
    it('extracts error messages safely from Error, strings, objects, and unknown values', () => {
      expect(getErrorMessage(new Error('API down'))).toBe('API down');
      expect(getErrorMessage('Direct failure')).toBe('Direct failure');
      expect(getErrorMessage({ message: 'Object error' })).toBe('Object error');
      expect(getErrorMessage(42, 'Fallback msg')).toBe('Fallback msg');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('delays invocation until wait duration elapses', () => {
      const spy = vi.fn();
      const debounced = debounce(spy, 200);

      debounced('a');
      debounced('b');
      debounced('c');
      expect(spy).not.toHaveBeenCalled();

      vi.advanceTimersByTime(200);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('c');
    });
  });
});
