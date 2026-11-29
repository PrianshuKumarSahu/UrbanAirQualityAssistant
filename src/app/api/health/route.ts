import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * Lightweight operational health probe for uptime and deployment verification.
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'BreatheSafe Urban Air Quality Assistant',
    timestamp: new Date().toISOString(),
  });
}
