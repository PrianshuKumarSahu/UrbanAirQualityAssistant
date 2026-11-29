import { NextRequest, NextResponse } from 'next/server';
import { generateDailyRoutine } from '@/lib/gemini';
import { sanitizeInput } from '@/lib/utils';
import type { RoutineActivity } from '@/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const aqi = Number(body.aqi) || 150;
    const location = sanitizeInput(body.location || 'Urban Metro');
    const preferences = Array.isArray(body.preferences)
      ? body.preferences.map((p: string) => sanitizeInput(String(p)))
      : [];

    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Routine generation timeout')), 3500)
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
      // timeout or API error, gracefully proceed to structured routine
    }

    // Try parsing the JSON from Gemini
    let activities: RoutineActivity[] = [];
    try {
      // Strip markdown code fences if present
      const cleaned = rawRoutine
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
      activities = JSON.parse(cleaned);
    } catch {
      activities = [];
    }

    if (!Array.isArray(activities) || activities.length === 0) {
      // Fallback structured routine
      activities = [
        {
          time: '06:30 - 07:30',
          activity: 'Indoor Yoga & Breathing Exercise',
          location: 'indoor',
          emission_level: 'low',
          alternative: 'Avoid morning outdoor jogging during thermal smog peaks',
          impact_note: 'Protects alveolar tissue from high early morning PM2.5 concentrations.',
        },
        {
          time: '08:15 - 09:00',
          activity: 'Clean Commute via Metro / Electric Bus',
          location: 'outdoor',
          emission_level: 'low',
          alternative: 'Car-pool or work from home if AQI exceeds 250',
          impact_note: 'Cuts 3.2 kg of CO2 and 18g of NOx compared to single-occupant petrol car.',
        },
        {
          time: '12:30 - 13:30',
          activity: 'Lunch & 15-Minute Sunlight Walk in Filtered Green Courtyard',
          location: 'indoor',
          emission_level: 'low',
          alternative: 'Stay in office atrium if outdoor AQI is Very Unhealthy',
          impact_note: 'Maintains circadian rhythm and Vitamin D without particulate overload.',
        },
        {
          time: '17:30 - 18:30',
          activity: 'Return Commute with N95 Protection',
          location: 'outdoor',
          emission_level: 'low',
          alternative: 'Avoid rush-hour road idling; take designated transit corridors',
          impact_note: 'Reduces direct inhalation of toxic volatile organic compounds and black carbon.',
        },
        {
          time: '19:30 - 20:30',
          activity: 'Low-Emission Home Cooking with Range Hood Active',
          location: 'indoor',
          emission_level: 'low',
          alternative: 'Use induction stove or pressure cooker rather than open flame frying',
          impact_note: 'Prevents indoor ultrafine particle spikes that linger overnight in living spaces.',
        },
        {
          time: '21:30 - 22:30',
          activity: 'Bedroom Pre-filtration & Air Quality Check',
          location: 'indoor',
          emission_level: 'low',
          alternative: 'Run HEPA filter on whisper mode with doors and windows latched',
          impact_note: 'Ensures overnight resting heart rate and deep sleep are not disturbed by smog.',
        },
      ];
    }

    return NextResponse.json({
      aqi,
      location,
      activities,
    });
  } catch (error: any) {
    console.error('[API /api/routines] Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to generate daily routine' },
      { status: 500 }
    );
  }
}
