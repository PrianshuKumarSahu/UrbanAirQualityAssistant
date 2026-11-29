import { NextRequest, NextResponse } from 'next/server';
import { generateDailyRoutine } from '@/lib/gemini';
import { sanitizeInput, getErrorMessage } from '@/lib/utils';
import { DEFAULT_DAILY_ROUTINE } from '@/data/routines';
import type { RoutineActivity } from '@/types';

export const dynamic = 'force-dynamic';

const ROUTINE_TIMEOUT_MS = 3500;

/**
 * POST /api/routines
 * Generates a low-emission daily schedule tailored to current AQI and user preferences.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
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
        generateDailyRoutine({ aqi, location, preferences }),
        timeoutPromise,
      ]);
    } catch (genErr: unknown) {
      console.warn(
        '[API /api/routines] Using default smog-adaptive schedule:',
        getErrorMessage(genErr)
      );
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
    } catch (parseErr: unknown) {
      console.warn(
        '[API /api/routines] Routine JSON parse fallback:',
        getErrorMessage(parseErr)
      );
      activities = [];
    }

    if (activities.length === 0) {
      activities = [...DEFAULT_DAILY_ROUTINE];
    }

    return NextResponse.json({ aqi, location, activities });
  } catch (error: unknown) {
    console.error('[API /api/routines] Error:', getErrorMessage(error));
    return NextResponse.json(
      { error: getErrorMessage(error, 'Failed to generate daily routine') },
      { status: 500 }
    );
  }
}
