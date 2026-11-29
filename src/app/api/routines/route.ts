import { NextRequest, NextResponse } from 'next/server';
import { generateDailyRoutine } from '@/lib/gemini';
import { sanitizeInput, getErrorMessage } from '@/lib/utils';
import type { RoutineActivity } from '@/types';

export const dynamic = 'force-dynamic';

const ROUTINE_TIMEOUT_MS = 3500;

function getDefaultStructuredRoutine(): RoutineActivity[] {
  return [
    {
      time: '06:30 - 07:30',
      activity: 'Indoor Yoga & Breathing Exercise',
      location: 'indoor',
      emission_level: 'low',
      alternative: 'Avoid morning outdoor jogging during thermal smog peaks',
      impact_note:
        'Protects alveolar tissue from high early morning PM2.5 concentrations.',
    },
    {
      time: '08:15 - 09:00',
      activity: 'Clean Commute via Metro / Electric Bus',
      location: 'outdoor',
      emission_level: 'low',
      alternative: 'Car-pool or work from home if AQI exceeds 250',
      impact_note:
        'Cuts 3.2 kg of CO2 and 18g of NOx compared to single-occupant petrol car.',
    },
    {
      time: '12:30 - 13:30',
      activity: 'Lunch & 15-Minute Sunlight Walk in Filtered Green Courtyard',
      location: 'indoor',
      emission_level: 'low',
      alternative: 'Stay in office atrium if outdoor AQI is Very Unhealthy',
      impact_note:
        'Maintains circadian rhythm and Vitamin D without particulate overload.',
    },
    {
      time: '17:30 - 18:30',
      activity: 'Return Commute with N95 Protection',
      location: 'outdoor',
      emission_level: 'low',
      alternative: 'Avoid rush-hour road idling; take designated transit corridors',
      impact_note:
        'Reduces direct inhalation of toxic volatile organic compounds and black carbon.',
    },
    {
      time: '19:30 - 20:30',
      activity: 'Low-Emission Home Cooking with Range Hood Active',
      location: 'indoor',
      emission_level: 'low',
      alternative:
        'Use induction stove or pressure cooker rather than open flame frying',
      impact_note:
        'Prevents indoor ultrafine particle spikes that linger overnight in living spaces.',
    },
    {
      time: '21:30 - 22:30',
      activity: 'Bedroom Pre-filtration & Air Quality Check',
      location: 'indoor',
      emission_level: 'low',
      alternative: 'Run HEPA filter on whisper mode with doors and windows latched',
      impact_note:
        'Ensures overnight resting heart rate and deep sleep are not disturbed by smog.',
    },
  ];
}

/**
 * POST /api/routines
 * Generates a low-emission daily schedule tailored to current AQI and user preferences.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const rawAqi = Number(body.aqi);
    const aqi =
      Number.isFinite(rawAqi) && rawAqi >= 0
        ? Math.min(500, Math.round(rawAqi))
        : 150;

    const location =
      typeof body.location === 'string'
        ? sanitizeInput(body.location) || 'Urban Metro'
        : 'Urban Metro';

    const preferences = Array.isArray(body.preferences)
      ? body.preferences
          .slice(0, 10)
          .map((p) => sanitizeInput(String(p)))
          .filter(Boolean)
      : [];

    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Routine generation timeout')), ROUTINE_TIMEOUT_MS)
    );

    let rawRoutine = '[]';
    try {
      rawRoutine = await Promise.race([
        generateDailyRoutine({
          aqi,
          location,
          preferences,
        }),
        timeoutPromise,
      ]);
    } catch {
      // Timeout or API error gracefully uses structured local schedule
    }

    let activities: RoutineActivity[] = [];
    try {
      const cleaned = rawRoutine
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
      const parsed: unknown = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        activities = parsed as RoutineActivity[];
      }
    } catch {
      activities = [];
    }

    if (activities.length === 0) {
      activities = getDefaultStructuredRoutine();
    }

    return NextResponse.json({
      aqi,
      location,
      activities,
    });
  } catch (error: unknown) {
    console.error('[API /api/routines] Error:', getErrorMessage(error));
    return NextResponse.json(
      { error: getErrorMessage(error, 'Failed to generate daily routine') },
      { status: 500 }
    );
  }
}
