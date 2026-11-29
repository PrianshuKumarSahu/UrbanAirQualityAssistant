// ============================================================================
// BreatheSafe - Utility Functions & Declarative AQI Severity Table
// ============================================================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AqiBadgeVariant, AqiLevel } from '@/types';

interface AqiTierDefinition extends AqiLevel {
  maxAqi: number;
  gradient: string;
  badgeVariant: AqiBadgeVariant;
  accentTextClass: string;
}

/**
 * Single source of truth for EPA/WAQI air quality severity bands,
 * colors, gradients, badge variants, and health implications.
 */
const AQI_TIERS: readonly AqiTierDefinition[] = [
  {
    maxAqi: 50,
    level: 'Good',
    color: '#22c55e',
    bgColor: 'bg-green-500',
    textColor: 'text-green-500',
    accentTextClass: 'text-green-400',
    badgeVariant: 'good',
    gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    healthImplication:
      'Air quality is considered satisfactory, and air pollution poses little or no risk.',
    icon: '😊',
  },
  {
    maxAqi: 100,
    level: 'Moderate',
    color: '#eab308',
    bgColor: 'bg-yellow-500',
    textColor: 'text-yellow-500',
    accentTextClass: 'text-yellow-400',
    badgeVariant: 'moderate',
    gradient: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
    description: 'Air quality is acceptable. However, there may be a risk for some people.',
    healthImplication:
      'Air quality is acceptable; however, some pollutants may be a moderate health concern for a very small number of people who are unusually sensitive to air pollution.',
    icon: '😐',
  },
  {
    maxAqi: 150,
    level: 'Unhealthy for Sensitive Groups',
    color: '#f97316',
    bgColor: 'bg-orange-500',
    textColor: 'text-orange-500',
    accentTextClass: 'text-orange-400',
    badgeVariant: 'unhealthy',
    gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    description: 'Members of sensitive groups may experience health effects.',
    healthImplication:
      'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
    icon: '😷',
  },
  {
    maxAqi: 200,
    level: 'Unhealthy',
    color: '#ef4444',
    bgColor: 'bg-red-500',
    textColor: 'text-red-500',
    accentTextClass: 'text-red-400',
    badgeVariant: 'unhealthy',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    description: 'Some members of the general public may experience health effects.',
    healthImplication:
      'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
    icon: '🤢',
  },
  {
    maxAqi: 300,
    level: 'Very Unhealthy',
    color: '#a855f7',
    bgColor: 'bg-purple-500',
    textColor: 'text-purple-500',
    accentTextClass: 'text-purple-400',
    badgeVariant: 'veryUnhealthy',
    gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
    description: 'Health alert: The risk of health effects is increased for everyone.',
    healthImplication: 'Health alert: everyone may experience more serious health effects.',
    icon: '⚠️',
  },
  {
    maxAqi: Number.POSITIVE_INFINITY,
    level: 'Hazardous',
    color: '#7f1d1d',
    bgColor: 'bg-rose-900',
    textColor: 'text-rose-900',
    accentTextClass: 'text-purple-400',
    badgeVariant: 'hazardous',
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)',
    description:
      'Health warning of emergency conditions: everyone is more likely to be affected.',
    healthImplication:
      'Health warnings of emergency conditions. The entire population is more likely to be affected.',
    icon: '☠️',
  },
];

function findAqiTier(aqi: number): AqiTierDefinition {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, aqi) : 0;
  return AQI_TIERS.find((tier) => safeAqi <= tier.maxAqi) ?? AQI_TIERS[AQI_TIERS.length - 1];
}

/**
 * Merges Tailwind CSS classes intelligently, resolving conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Returns categorized AQI level metadata for the specified index value.
 */
export function getAqiLevel(aqi: number): AqiLevel {
  const { level, color, bgColor, textColor, description, healthImplication, icon } =
    findAqiTier(aqi);
  return { level, color, bgColor, textColor, description, healthImplication, icon };
}

/**
 * Returns the primary hex color associated with a given AQI value.
 */
export function getAqiColor(aqi: number): string {
  return findAqiTier(aqi).color;
}

/**
 * Returns the human-readable category label for a given AQI value.
 */
export function getAqiLabel(aqi: number): string {
  return findAqiTier(aqi).level;
}

/**
 * Maps an AQI value to a UI Badge variant.
 */
export function getAqiBadgeVariant(aqi: number): AqiBadgeVariant {
  return findAqiTier(aqi).badgeVariant;
}

/**
 * Maps an AQI value to a semantic Tailwind text color class.
 */
export function getAqiTextClass(aqi: number): string {
  return findAqiTier(aqi).accentTextClass;
}

/**
 * Returns a CSS gradient string visually representing the given AQI value.
 */
export function getAqiGradient(aqi: number): string {
  return findAqiTier(aqi).gradient;
}

/**
 * Formats a number with comma separators for readability.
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
