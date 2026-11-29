import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as healthGet } from '@/app/api/health/route';
import { GET as aqiGet } from '@/app/api/aqi/route';
import { POST as chatPost } from '@/app/api/chat/route';
import { POST as routinesPost } from '@/app/api/routines/route';
import { POST as impactPost } from '@/app/api/impact/route';
import { GET as authCallbackGet } from '@/app/auth/callback/route';
import { middleware, resetRateLimitStore } from '@/middleware';

describe('BreatheSafe API Routes, Auth Callback & Security Middleware', () => {
  describe('GET /api/health', () => {
    it('returns operational status 200', async () => {
      const res = await healthGet();
      expect(res.status).toBe(200);
      const body = (await res.json()) as { status: string; service: string };
      expect(body.status).toBe('ok');
      expect(body.service).toContain('BreatheSafe');
    });
  });

  describe('GET /api/aqi', () => {
    it('rejects invalid coordinates with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi?lat=999&lng=50');
      const res = await aqiGet(req);
      expect(res.status).toBe(400);
      const body = (await res.json()) as { error: string };
      expect(body.error).toContain('Invalid latitude or longitude');
    });

    it('rejects empty city string after sanitization with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi?city=%3Cscript%3E%3C/script%3E');
      const res = await aqiGet(req);
      expect(res.status).toBe(400);
    });

    it('returns AQI payload (live or resilient fallback) for valid city', async () => {
      const req = new NextRequest('http://localhost:3000/api/aqi?city=Delhi');
      const res = await aqiGet(req);
      expect(res.status).toBe(200);
      const body = (await res.json()) as { aqi: number; station: { name: string } };
      expect(typeof body.aqi).toBe('number');
      expect(body.station.name).toBeTruthy();
    });
  });

  describe('POST /api/chat', () => {
    it('rejects malformed JSON with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        body: '{invalid-json',
      });
      const res = await chatPost(req);
      expect(res.status).toBe(400);
    });

    it('rejects empty or tag-only messages with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: '   <b></b>   ' }),
      });
      const res = await chatPost(req);
      expect(res.status).toBe(400);
    });

    it('streams contextual guidance for valid air quality queries', async () => {
      const req = new NextRequest('http://localhost:3000/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: 'How do I improve indoor air quality?',
          context: { location: 'Delhi', aqi: 240 },
        }),
      });
      const res = await chatPost(req);
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text.length).toBeGreaterThan(40);
    });
  });

  describe('POST /api/routines', () => {
    it('rejects malformed JSON with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/routines', {
        method: 'POST',
        body: '{not-valid',
      });
      const res = await routinesPost(req);
      expect(res.status).toBe(400);
    });

    it('generates structured routine activities and clamps AQI bounds', async () => {
      const req = new NextRequest('http://localhost:3000/api/routines', {
        method: 'POST',
        body: JSON.stringify({
          aqi: 9999,
          location: '<b>Delhi</b>',
          preferences: ['Young children in home'],
        }),
      });
      const res = await routinesPost(req);
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        aqi: number;
        location: string;
        activities: Array<{ time: string; activity: string }>;
      };
      expect(body.aqi).toBe(500);
      expect(body.location).toBe('Delhi');
      expect(body.activities.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/impact', () => {
    it('rejects malformed JSON with 400 Bad Request', async () => {
      const req = new NextRequest('http://localhost:3000/api/impact', {
        method: 'POST',
        body: '{broken',
      });
      const res = await impactPost(req);
      expect(res.status).toBe(400);
    });

    it('computes environmental metrics and summary report', async () => {
      const req = new NextRequest('http://localhost:3000/api/impact', {
        method: 'POST',
        body: JSON.stringify({
          habitIds: ['solo_drive'],
          actionIds: ['metro_carpool', 'hepa_purifier'],
        }),
      });
      const res = await impactPost(req);
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        metrics: { totalCo2Saved: number; healthScore: number };
        summary: string;
      };
      expect(body.metrics.totalCo2Saved).toBe(85);
      expect(body.metrics.healthScore).toBe(80);
      expect(body.summary).toContain('Impact');
    });
  });

  describe('GET /auth/callback (Open Redirect Guard)', () => {
    it('blocks external protocol-relative redirects and defaults to /dashboard', async () => {
      const req = new NextRequest('http://localhost:3000/auth/callback?next=//evil.com');
      const res = await authCallbackGet(req);
      expect(res.headers.get('location')).toBe('http://localhost:3000/dashboard');
    });

    it('allows safe internal redirect paths', async () => {
      const req = new NextRequest('http://localhost:3000/auth/callback?next=/routines');
      const res = await authCallbackGet(req);
      expect(res.headers.get('location')).toBe('http://localhost:3000/routines');
    });
  });

  describe('Security Middleware', () => {
    beforeEach(() => {
      resetRateLimitStore();
    });

    it('enforces CSP, HSTS, X-Frame-Options, and XSS protection headers', () => {
      const req = new NextRequest('http://localhost:3000/dashboard', {
        headers: { 'x-forwarded-for': '192.0.2.10' },
      });
      const res = middleware(req);
      expect(res.status).toBe(200);
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
      expect(res.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");
      expect(res.headers.get('Content-Security-Policy')).toContain("object-src 'none'");
    });

    it('returns HTTP 429 when per-IP rate limit exceeds 60 requests/min', () => {
      const ip = '198.51.100.77';
      for (let i = 0; i < 60; i++) {
        const res = middleware(
          new NextRequest('http://localhost:3000/api/health', {
            headers: { 'x-forwarded-for': ip },
          })
        );
        expect(res.status).toBe(200);
      }

      const blocked = middleware(
        new NextRequest('http://localhost:3000/api/health', {
          headers: { 'x-forwarded-for': ip },
        })
      );
      expect(blocked.status).toBe(429);
      expect(blocked.headers.get('X-RateLimit-Remaining')).toBe('0');
    });
  });
});
