// ============================================================================
// BreatheSafe - Next.js Middleware
// ============================================================================
// Enforces security headers (CSP, HSTS, X-Frame-Options, etc.) and
// sliding-window rate-limiting headers across all application routes.
// ============================================================================

import { NextResponse, type NextRequest } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/** Simple in-memory rate limit tracker (per-IP, per-minute). */
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 60; // requests per window

const SCRIPT_SRC =
  process.env.NODE_ENV === 'development'
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  SCRIPT_SRC,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co https://api.waqi.info https://nominatim.openstreetmap.org https://generativelanguage.googleapis.com",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/**
 * Applies security hardening headers and enforces per-IP rate limiting.
 */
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
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  );
  response.headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self), interest-cohort=()'
  );

  // --------------------------------------------------------------------------
  // Rate limiting
  // --------------------------------------------------------------------------
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.ip ??
    'unknown';

  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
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
          'Retry-After': String(Math.ceil((entry.resetTime - now) / 1000)),
          'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
          'X-RateLimit-Remaining': '0',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
  }

  return response;
}

/** Clears the rate-limit state (primarily used in automated tests). */
export function resetRateLimitStore(): void {
  rateLimitMap.clear();
}

// ---------------------------------------------------------------------------
// Route matcher — apply to everything except static assets
// ---------------------------------------------------------------------------
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
