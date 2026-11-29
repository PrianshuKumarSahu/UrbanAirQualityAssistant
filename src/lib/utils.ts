// ============================================================================
// BreatheSafe - Utility Functions
// ============================================================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AqiBadgeVariant, AqiLevel } from '@/types';

/**
 * Merges Tailwind CSS classes intelligently, resolving conflicts.
 * Combines clsx (conditional classes) with tailwind-merge (conflict resolution).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns the primary hex color associated with a given AQI value.
 */
export function getAqiColor(aqi: number): string {
  return getAqiLevel(aqi).color;
}

/**
 * Returns the human-readable category label for a given AQI value.
 */
export function getAqiLabel(aqi: number): string {
  return getAqiLevel(aqi).level;
}

/**
 * Maps an AQI value to a UI Badge variant.
 */
export function getAqiBadgeVariant(aqi: number): AqiBadgeVariant {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'veryUnhealthy';
  return 'hazardous';
}

/**
 * Maps an AQI value to a semantic Tailwind text color class.
 */
export function getAqiTextClass(aqi: number): string {
  if (aqi <= 50) return 'text-green-400';
  if (aqi <= 100) return 'text-yellow-400';
  if (aqi <= 150) return 'text-orange-400';
  if (aqi <= 200) return 'text-red-400';
  return 'text-purple-400';
}

/**
 * Returns categorized AQI level information with display colors,
 * health implications, and an emoji icon.
 */
export function getAqiLevel(aqi: number): AqiLevel {
  if (aqi <= 50) {
    return {
      level: 'Good',
      color: '#22c55e',
      bgColor: 'bg-green-500',
      textColor: 'text-green-500',
      description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
      healthImplication:
        'Air quality is considered satisfactory, and air pollution poses little or no risk.',
      icon: '😊',
    };
  }

  if (aqi <= 100) {
    return {
      level: 'Moderate',
      color: '#eab308',
      bgColor: 'bg-yellow-500',
      textColor: 'text-yellow-500',
      description:
        'Air quality is acceptable. However, there may be a risk for some people.',
      healthImplication:
        'Air quality is acceptable; however, some pollutants may be a moderate health concern for a very small number of people who are unusually sensitive to air pollution.',
      icon: '😐',
    };
  }

  if (aqi <= 150) {
    return {
      level: 'Unhealthy for Sensitive Groups',
      color: '#f97316',
      bgColor: 'bg-orange-500',
      textColor: 'text-orange-500',
      description:
        'Members of sensitive groups may experience health effects.',
      healthImplication:
        'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
      icon: '😷',
    };
  }

  if (aqi <= 200) {
    return {
      level: 'Unhealthy',
      color: '#ef4444',
      bgColor: 'bg-red-500',
      textColor: 'text-red-500',
      description:
        'Some members of the general public may experience health effects.',
      healthImplication:
        'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
      icon: '🤢',
    };
  }

  if (aqi <= 300) {
    return {
      level: 'Very Unhealthy',
      color: '#a855f7',
      bgColor: 'bg-purple-500',
      textColor: 'text-purple-500',
      description: 'Health alert: The risk of health effects is increased for everyone.',
      healthImplication:
        'Health alert: everyone may experience more serious health effects.',
      icon: '⚠️',
    };
  }

  // 301+
  return {
    level: 'Hazardous',
    color: '#7f1d1d',
    bgColor: 'bg-rose-900',
    textColor: 'text-rose-900',
    description:
      'Health warning of emergency conditions: everyone is more likely to be affected.',
    healthImplication:
      'Health warnings of emergency conditions. The entire population is more likely to be affected.',
    icon: '☠️',
  };
}

/**
 * Returns a CSS gradient string that visually represents the given AQI value.
 */
export function getAqiGradient(aqi: number): string {
  if (aqi <= 50) {
    return 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
  }
  if (aqi <= 100) {
    return 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)';
  }
  if (aqi <= 150) {
    return 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)';
  }
  if (aqi <= 200) {
    return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
  }
  if (aqi <= 300) {
    return 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)';
  }
  return 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)';
}

/**
 * Formats a number with comma separators for readability.
 * Example: 1234567 → "1,234,567"
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Sanitizes user input by stripping HTML tags, control characters,
 * and limiting length to prevent XSS and excessively long payloads.
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  // Strip HTML tags and non-printable control chars (except newlines/tabs)
  const stripped = input
    .replace(/<[^>]*>/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return stripped.trim().slice(0, 1000);
}

/**
 * Validates that a redirect target is a safe relative internal path,
 * preventing open-redirect vulnerabilities (e.g. `//evil.com`).
 */
export function sanitizeSafeRedirect(
  path: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (!path || typeof path !== 'string') return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  return trimmed;
}

/**
 * Safely extracts an error message from an unknown thrown value.
 */
export function getErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred'
): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim()) {
    return error;
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

/**
 * Creates a debounced version of a function that delays invocation
 * until `ms` milliseconds have elapsed since the last call.
 */
export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), ms);
  };
}
