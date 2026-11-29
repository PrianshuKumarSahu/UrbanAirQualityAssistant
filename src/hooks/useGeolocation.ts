'use client';

// ============================================================================
// BreatheSafe - useGeolocation Hook
// ============================================================================
// Provides the user's geographic coordinates and reverse-geocoded city name
// using the browser Geolocation API and OpenStreetMap Nominatim.
// ============================================================================

import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseGeolocationReturn {
  latitude: number | null;
  longitude: number | null;
  coords: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
  /** Reverse-geocoded city / town name. */
  city: string | null;
  requestLocation: () => void;
}

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 300_000, // 5-minute cache
};

/**
 * Translates GeolocationPositionError codes into user-friendly guidance.
 */
function formatGeolocationError(geoError: GeolocationPositionError): string {
  switch (geoError.code) {
    case geoError.PERMISSION_DENIED:
      return 'Location permission denied. Please enable location access to get local AQI data.';
    case geoError.POSITION_UNAVAILABLE:
      return 'Location information is unavailable.';
    case geoError.TIMEOUT:
      return 'Location request timed out.';
    default:
      return 'An unknown geolocation error occurred.';
  }
}

/**
 * Reverse-geocodes coordinates to a city/town name via OpenStreetMap Nominatim.
 */
async function reverseGeocodeCity(lat: number, lng: number): Promise<string | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?` +
        `format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'BreatheSafe/1.0',
        },
      }
    );

    if (!response.ok) return null;

    const data = (await response.json()) as {
      address?: {
        city?: string;
        town?: string;
        village?: string;
        county?: string;
        state?: string;
      };
    };

    return (
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      data.address?.state ||
      null
    );
  } catch (geoErr) {
    console.warn('[useGeolocation] Reverse geocoding failed:', geoErr);
    return null;
  }
}

/**
 * React hook that requests the browser's geolocation and reverse-geocodes
 * the coordinates to a city name via Nominatim (OpenStreetMap).
 */
export function useGeolocation(): UseGeolocationReturn {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const fetchPositionAndCity = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (!isMountedRef.current) return;

        const { latitude: lat, longitude: lng } = position.coords;
        setLatitude(lat);
        setLongitude(lng);

        const resolvedCity = await reverseGeocodeCity(lat, lng);
        if (isMountedRef.current) {
          if (resolvedCity) setCity(resolvedCity);
          setLoading(false);
        }
      },
      (geoError) => {
        if (!isMountedRef.current) return;
        setError(formatGeolocationError(geoError));
        setLoading(false);
      },
      GEOLOCATION_OPTIONS
    );
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchPositionAndCity();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchPositionAndCity]);

  const coords =
    latitude !== null && longitude !== null ? { lat: latitude, lng: longitude } : null;

  return {
    latitude,
    longitude,
    coords,
    loading,
    error,
    city,
    requestLocation: fetchPositionAndCity,
  };
}
