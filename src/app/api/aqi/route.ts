import { NextRequest, NextResponse } from 'next/server';
import { getAqiByCity, getAqiByGeo } from '@/lib/waqi';
import { createFallbackAqiData } from '@/lib/aqi-fallback';
import { sanitizeInput, getErrorMessage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * GET /api/aqi
 * Fetches real-time air quality data by city name or geographic coordinates.
 */
export async function GET(request: NextRequest) {
  let requestedCity: string | undefined;

  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');

    if (latStr && lngStr) {
      const lat = parseFloat(latStr);
      const lng = parseFloat(lngStr);

      if (
        Number.isNaN(lat) ||
        Number.isNaN(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        return NextResponse.json(
          { error: 'Invalid latitude or longitude coordinates' },
          { status: 400 }
        );
      }

      try {
        const data = await getAqiByGeo(lat, lng);
        return NextResponse.json(data);
      } catch (geoError: unknown) {
        console.warn(
          '[API /api/aqi] Geo lookup failed, falling back to city station:',
          getErrorMessage(geoError)
        );
        const fallbackCity = sanitizeInput(city || 'Delhi').trim() || 'Delhi';
        const data = await getAqiByCity(fallbackCity);
        return NextResponse.json(data);
      }
    }

    // Default to Delhi or user-provided city
    const rawCity = city ?? 'Delhi';
    const targetCity = sanitizeInput(rawCity).slice(0, 100).trim();
    if (!targetCity) {
      return NextResponse.json(
        { error: 'City name cannot be empty' },
        { status: 400 }
      );
    }

    requestedCity = targetCity;
    const data = await getAqiByCity(targetCity);
    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error(
      '[API /api/aqi] Error fetching AQI, serving regional fallback:',
      getErrorMessage(error)
    );
    return NextResponse.json(createFallbackAqiData(requestedCity));
  }
}
