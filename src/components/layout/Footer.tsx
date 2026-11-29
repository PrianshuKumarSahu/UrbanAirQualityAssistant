'use client';

import React from 'react';
import Link from 'next/link';
import { Leaf, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const PRODUCT_LINKS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'AI Assistant', href: '/assistant' },
  { label: 'Indoor Hacks', href: '/indoor-hacks' },
  { label: 'Impact Calculator', href: '/impact' },
] as const;

const RESOURCE_LINKS = [
  { label: 'API Documentation', href: '#' },
  { label: 'WHO Air Quality Guidelines', href: 'https://www.who.int/news-room/feature-stories/detail/what-are-the-who-air-quality-guidelines' },
  { label: 'AQI Scale Explained', href: '#' },
  { label: 'Open Source', href: '#' },
] as const;

const ABOUT_LINKS = [
  { label: 'Our Mission', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
  { label: 'Contact', href: '#' },
] as const;

const SOCIAL_LINKS = [
  { label: 'GitHub', href: '#', icon: Github },
  { label: 'Twitter', href: '#', icon: Twitter },
  { label: 'LinkedIn', href: '#', icon: Linkedin },
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface-950 border-t border-white/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        {/* ---- Columns ---- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Leaf size={20} className="text-brand-400" aria-hidden="true" />
              <span className="font-display font-bold text-lg bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">
                BreatheSafe
              </span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed max-w-xs">
              Your AI-powered urban air quality assistant — helping families and
              communities breathe cleaner air every day.
            </p>

            {/* Social icons */}
            <div className="flex gap-3 mt-5">
              {SOCIAL_LINKS.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex items-center justify-center h-9 w-9 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-display font-semibold text-white/80 mb-4">Product</h4>
            <ul className="space-y-2.5">
              {PRODUCT_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-display font-semibold text-white/80 mb-4">Resources</h4>
            <ul className="space-y-2.5">
              {RESOURCE_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel={l.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="text-sm font-display font-semibold text-white/80 mb-4">About</h4>
            <ul className="space-y-2.5">
              {ABOUT_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---- Bottom bar ---- */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/30">
            © {year} BreatheSafe. All rights reserved.
          </p>
          <p className="flex items-center gap-1 text-xs text-white/30">
            Made with <Heart size={12} className="text-brand-400" aria-hidden="true" /> for a healthier tomorrow
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
