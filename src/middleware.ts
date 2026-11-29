// ============================================================================
// BreatheSafe - Next.js Middleware
// ============================================================================
// Applies security headers and basic rate-limiting headers to all
// matched routes. Runs at the edge before every request.
// ============================================================================

import { NextResponse, type NextRequest } from 'next/server';

/** Simple in-memory rate limit tracker (per-IP, per-minute). */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 60; // requests per window

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // --------------------------------------------------------------------------
  // Security headers
  // --------------------------------------------------------------------------
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self), interest-cohort=()'
  );

  // --------------------------------------------------------------------------
  // Rate limiting headers (informational — enforcement is best done at the
  // edge / gateway level, but we set headers for downstream visibility)
  // --------------------------------------------------------------------------
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.ip ??
    'unknown';

  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    // New window
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    response.headers.set('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
    response.headers.set('X-RateLimit-Remaining', String(RATE_LIMIT_MAX - 1));
  } else {
    entry.count += 1;
    const remaining = Math.max(0, RATE_LIMIT_MAX - entry.count);
    response.headers.set('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
    response.headers.set('X-RateLimit-Remaining', String(remaining));

    if (entry.count > RATE_LIMIT_MAX) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: {
          'Retry-After': String(
            Math.ceil((entry.resetTime - now) / 1000)
          ),
          'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
          'X-RateLimit-Remaining': '0',
        },
      });
    }
  }

  return response;
}

// ---------------------------------------------------------------------------
// Route matcher — apply to everything except static assets
// ---------------------------------------------------------------------------
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
