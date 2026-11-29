'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Activity } from 'lucide-react';
import { cn, getAqiLabel, getAqiTextClass } from '@/lib/utils';

/**
 * Smoothly counts from 0 up to target when scrolled into view.
 */
export function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

/**
 * Compact live AQI preview pill shown inside the landing page hero.
 */
export function AqiPreviewWidget() {
  const [aqi, setAqi] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/aqi?city=Delhi');
        if (res.ok && active) {
          const data = (await res.json()) as { aqi?: number };
          setAqi(data.aqi ?? null);
        }
      } catch (err) {
        console.warn('[AqiPreviewWidget] Preview fetch failed:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="glass-card p-4 inline-flex items-center gap-4 mt-6"
    >
      <Activity className="w-5 h-5 text-brand-400" aria-hidden="true" />
      {loading ? (
        <span className="text-sm text-white/55 animate-pulse">Fetching live AQI…</span>
      ) : aqi !== null ? (
        <>
          <div className="flex flex-col">
            <span className="text-xs text-white/55 uppercase tracking-wider">Delhi AQI</span>
            <span className={cn('text-2xl font-display font-bold', getAqiTextClass(aqi))}>
              {aqi}
            </span>
          </div>
          <span
            className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full bg-white/[0.06]',
              getAqiTextClass(aqi)
            )}
          >
            {getAqiLabel(aqi)}
          </span>
        </>
      ) : (
        <span className="text-sm text-white/55">AQI unavailable</span>
      )}
    </motion.div>
  );
}

/**
 * Decorative animated ring illustration displayed on the hero right column.
 */
export function AqiGaugeIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
      className="relative w-full max-w-md aspect-square hidden lg:flex items-center justify-center"
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-500/20 via-transparent to-teal-500/10 blur-3xl" />
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
        <defs>
          <linearGradient id="landingGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="12" />
        <motion.circle
          cx="100"
          cy="100"
          r="85"
          fill="none"
          stroke="url(#landingGaugeGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 85}
          initial={{ strokeDashoffset: 2 * Math.PI * 85 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 85 * 0.3 }}
          transition={{ delay: 0.8, duration: 1.6, ease: 'easeOut' }}
          transform="rotate(-90 100 100)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs uppercase tracking-widest text-white/50">Live Index</span>
        <span className="text-6xl font-display font-extrabold gradient-text mt-1">162</span>
        <span className="mt-2 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/20">
          Moderate Smog
        </span>
      </div>
    </motion.div>
  );
}
