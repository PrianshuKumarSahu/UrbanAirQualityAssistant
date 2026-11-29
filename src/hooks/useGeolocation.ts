'use client';

// ============================================================================
// BreatheSafe - useGeolocation Hook
// ============================================================================
// Provides the user's geographic coordinates and reverse-geocoded city name
// using the browser Geolocation API and OpenStreetMap Nominatim.
// ============================================================================

import { useState, useEffect } from 'react';

interface UseGeolocationReturn {
  latitude: number | null;
  longitude: number | null;
  coords: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
  /** Reverse-geocoded city / town name. */
  city: string | null;
  requestLocation: () => void;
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

  useEffect(() => {
    // Guard against SSR and missing API
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setLoading(false);
      return;
    }

    let cancelled = false;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (cancelled) return;

        const { latitude: lat, longitude: lng } = position.coords;
        setLatitude(lat);
        setLongitude(lng);

        // Reverse-geocode to get city name
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?` +
              `format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`,
            {
              headers: {
                // Nominatim requires a User-Agent for their usage policy
                'User-Agent': 'BreatheSafe/1.0',
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            const resolvedCity =
              data.address?.city ||
              data.address?.town ||
              data.address?.village ||
              data.address?.county ||
              data.address?.state ||
              null;

            if (!cancelled) setCity(resolvedCity);
          }
        } catch (geoErr) {
          // Non-critical — coordinates are still available
          console.warn('[useGeolocation] Reverse geocoding failed:', geoErr);
        } finally {
          if (!cancelled) setLoading(false);
        }
      },
      (geoError) => {
        if (cancelled) return;

        let message: string;
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            message =
              'Location permission denied. Please enable location access to get local AQI data.';
            break;
          case geoError.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable.';
            break;
          case geoError.TIMEOUT:
            message = 'Location request timed out.';
            break;
          default:
            message = 'An unknown geolocation error occurred.';
        }

        setError(message);
        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: 300_000, // 5-minute cache
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  const coords =
    latitude !== null && longitude !== null ? { lat: latitude, lng: longitude } : null;

  const requestLocation = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setLoading(true);
      setError(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );
    }
  };

  return { latitude, longitude, coords, loading, error, city, requestLocation };
}
