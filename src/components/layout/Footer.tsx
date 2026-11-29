'use client';

import React from 'react';
import Link from 'next/link';
import { Leaf, Github, Heart, ExternalLink } from 'lucide-react';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const PRODUCT_LINKS = [
  { label: 'AQI Dashboard', href: '/dashboard' },
  { label: 'AI Assistant', href: '/assistant' },
  { label: 'Routine Planner', href: '/routines' },
  { label: 'Indoor Hacks', href: '/hacks' },
  { label: 'Impact Calculator', href: '/impact' },
] as const;

const RESOURCE_LINKS = [
  {
    label: 'WHO Air Quality Guidelines',
    href: 'https://www.who.int/news-room/feature-stories/detail/what-are-the-who-air-quality-guidelines',
    external: true,
  },
  {
    label: 'WAQI Real-Time Feed',
    href: 'https://aqicn.org/',
    external: true,
  },
  {
    label: 'AQI Health Probe API',
    href: '/api/health',
    external: false,
  },
  {
    label: 'How BreatheSafe Works',
    href: '/#how-it-works',
    external: false,
  },
] as const;

const ABOUT_LINKS = [
  { label: 'Platform Features', href: '/#features' },
  { label: 'Sign In / Demo', href: '/auth/login' },
  { label: 'Health Impact Audit', href: '/impact' },
  { label: 'GitHub Repository', href: 'https://github.com/PrianshuKumarSahu/UrbanAirQualityAssistant' },
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Site-wide footer with working product, WHO resource, and repository navigation.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface-950 border-t border-white/5" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <Leaf size={22} className="text-brand-400" aria-hidden="true" />
              <span className="font-display font-bold text-lg text-white">
                Breathe<span className="text-brand-400">Safe</span>
              </span>
            </Link>
            <p className="text-sm text-white/55 leading-relaxed">
              Empowering families and communities with real-time smog telemetry and GenAI clean-air guidance.
            </p>
            <div className="flex gap-3 pt-1">
              <a
                href="https://github.com/PrianshuKumarSahu/UrbanAirQualityAssistant"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BreatheSafe on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Github size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h2 className="text-sm font-display font-semibold text-white/85 mb-4">
              Features
            </h2>
            <ul className="space-y-2.5">
              {PRODUCT_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-white/55 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h2 className="text-sm font-display font-semibold text-white/85 mb-4">
              Resources
            </h2>
            <ul className="space-y-2.5">
              {RESOURCE_LINKS.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-white/55 hover:text-white transition-colors"
                    >
                      {l.label}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="text-sm text-white/55 hover:text-white transition-colors"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h2 className="text-sm font-display font-semibold text-white/85 mb-4">
              Project
            </h2>
            <ul className="space-y-2.5">
              {ABOUT_LINKS.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith('http') ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-white/55 hover:text-white transition-colors"
                    >
                      {l.label}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="text-sm text-white/55 hover:text-white transition-colors"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/45">
            © {year} BreatheSafe. Built for cleaner winter air.
          </p>
          <p className="flex items-center gap-1 text-xs text-white/45">
            Made with{' '}
            <Heart size={12} className="text-brand-400" aria-hidden="true" />{' '}
            for a healthier tomorrow
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
