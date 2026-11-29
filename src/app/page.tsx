'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Wind,
  Bot,
  Leaf,
  BarChart3,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
  Activity,
  Globe,
  Zap,
  Heart,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ParticleBackground } from '@/components/landing/ParticleBackground';
import { Footer } from '@/components/layout/Footer';

/* ─── Animated counter ─── */
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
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

/* ─── Live AQI preview widget ─── */
function AqiPreviewWidget() {
  const [aqi, setAqi] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/aqi?city=Delhi');
        if (res.ok) {
          const data = await res.json();
          setAqi(data.aqi ?? null);
        }
      } catch {
        /* ignore – decorative widget */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const getColor = (v: number) =>
    v <= 50
      ? 'text-green-400'
      : v <= 100
        ? 'text-yellow-400'
        : v <= 150
          ? 'text-orange-400'
          : v <= 200
            ? 'text-red-400'
            : 'text-purple-400';

  const getLabel = (v: number) =>
    v <= 50
      ? 'Good'
      : v <= 100
        ? 'Moderate'
        : v <= 150
          ? 'Unhealthy (Sensitive)'
          : v <= 200
            ? 'Unhealthy'
            : 'Very Unhealthy';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="glass-card p-4 inline-flex items-center gap-4 mt-6"
    >
      <Activity className="w-5 h-5 text-brand-400" />
      {loading ? (
        <span className="text-sm text-white/50 animate-pulse">Fetching live AQI…</span>
      ) : aqi !== null ? (
        <>
          <div className="flex flex-col">
            <span className="text-xs text-white/40 uppercase tracking-wider">Delhi AQI</span>
            <span className={cn('text-2xl font-display font-bold', getColor(aqi))}>{aqi}</span>
          </div>
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full bg-white/[0.06]', getColor(aqi))}>
            {getLabel(aqi)}
          </span>
        </>
      ) : (
        <span className="text-sm text-white/50">AQI unavailable</span>
      )}
    </motion.div>
  );
}

/* ─── Decorative gauge ─── */
function AqiGaugeIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
      className="relative w-full max-w-md aspect-square hidden lg:flex items-center justify-center"
    >
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-500/20 via-transparent to-teal-500/10 blur-3xl" />
      {/* Ring */}
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
          stroke="url(#gaugeGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 85}
          initial={{ strokeDashoffset: 2 * Math.PI * 85 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 85 * 0.3 }}
          transition={{ delay: 0.8, duration: 1.6, ease: 'easeOut' }}
          transform="rotate(-90 100 100)"
        />
        <text x="100" y="92" textAnchor="middle" className="fill-white font-display text-4xl font-bold" fontSize="36">
          AQI
        </text>
        <text x="100" y="118" textAnchor="middle" className="fill-brand-400 font-body" fontSize="14">
          Real-time
        </text>
      </svg>
      {/* Floating particles */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-brand-400/40"
          style={{ top: `${20 + i * 15}%`, left: `${10 + i * 18}%` }}
          animate={{ y: [0, -12, 0], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </motion.div>
  );
}

/* ─── Feature card data ─── */
const features = [
  {
    icon: Wind,
    title: 'Real-Time Air Quality Monitoring',
    desc: 'Live AQI data from 500+ cities worldwide. Track PM2.5, PM10, O₃, NO₂, SO₂, and CO levels with minute-by-minute updates.',
    span: 'md:col-span-2',
    preview: 'gauge',
  },
  {
    icon: Bot,
    title: 'AI Health Assistant',
    desc: 'Get personalized health advice powered by Gemini AI based on your local air quality conditions.',
    span: '',
    preview: 'chat',
  },
  {
    icon: Leaf,
    title: 'Indoor Air Hacks',
    desc: 'Science-backed tips to purify your indoor air using plants, ventilation, and affordable purifiers.',
    span: '',
    preview: 'plants',
  },
  {
    icon: BarChart3,
    title: 'Impact Calculator',
    desc: 'Quantify how your daily choices—commuting, cooking, exercise—affect the air you breathe and your long-term health.',
    span: 'md:col-span-2',
    preview: 'chart',
  },
  {
    icon: Clock,
    title: 'Daily Routine Planner',
    desc: 'AI-generated schedules that minimise pollution exposure while keeping your day productive.',
    span: '',
    preview: null,
  },
];

/* ─── Steps ─── */
const steps = [
  {
    num: 1,
    icon: MapPin,
    title: 'Share Your Location',
    desc: 'Allow location access or search for your city to get hyper-local air quality data.',
  },
  {
    num: 2,
    icon: Sparkles,
    title: 'Get Personalized Insights',
    desc: 'Our AI analyses real-time data and your health profile to give tailored recommendations.',
  },
  {
    num: 3,
    icon: TrendingUp,
    title: 'Take Action, Track Impact',
    desc: 'Follow low-emission routines, track improvements, and see the real difference you make.',
  },
];

/* ─── Page ─── */
export default function LandingPage() {
  const featuresRef = useRef<HTMLDivElement>(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: '-100px' });
  const stepsRef = useRef<HTMLDivElement>(null);
  const stepsInView = useInView(stepsRef, { once: true, margin: '-80px' });

  return (
    <div className="relative overflow-hidden">
      <ParticleBackground />

      {/* ━━━ Hero ━━━ */}
      <section className="relative min-h-screen flex items-center px-6 lg:px-16 pt-24 pb-16">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-400 bg-brand-500/10 px-3 py-1 rounded-full mb-6">
                <Zap className="w-3.5 h-3.5" /> AI-Powered Air Intelligence
              </span>
            </motion.div>

            <motion.h1
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight text-balance"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              Breathe Smarter,{' '}
              <span className="gradient-text">Live Healthier</span>
            </motion.h1>

            <motion.p
              className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
            >
              AI-powered air quality intelligence for your family. Real-time smog monitoring,
              personalized health advice, and sustainable daily routines.
            </motion.p>

            <motion.div
              className="flex flex-wrap gap-4 mt-8"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 }}
            >
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40"
              >
                Check Your Air Quality
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/assistant"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-white font-semibold rounded-xl transition-all duration-300"
              >
                Talk to AI Assistant
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </motion.div>

            <AqiPreviewWidget />
          </div>

          {/* Right – Gauge */}
          <AqiGaugeIllustration />
        </div>

        {/* Background gradient orbs */}
        <div className="absolute top-1/4 -right-32 w-96 h-96 bg-brand-500/10 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-[128px] pointer-events-none" />
      </section>

      {/* ━━━ Stats Bar ━━━ */}
      <section className="relative z-10 px-6 lg:px-16 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card max-w-5xl mx-auto p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        >
          {[
            { value: 500, suffix: '+', label: 'Cities Monitored', icon: Globe },
            { value: 24, suffix: '/7', label: 'Real-time AQI Data', icon: Activity },
            { value: 100, suffix: '%', label: 'AI-Powered Insights', icon: Sparkles },
            { value: 100, suffix: '%', label: 'Free Forever', icon: Heart },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className="flex flex-col items-center gap-1"
            >
              <s.icon className="w-5 h-5 text-brand-400 mb-1" />
              <span className="text-2xl sm:text-3xl font-display font-bold text-white">
                <AnimatedCounter target={s.value} suffix={s.suffix} />
              </span>
              <span className="text-xs text-white/40">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ━━━ Features (Bento) ━━━ */}
      <section ref={featuresRef} className="relative z-10 px-6 lg:px-16 py-24">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Everything you need to{' '}
              <span className="gradient-text">fight urban pollution</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                animate={featuresInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.1 * i, duration: 0.5 }}
                className={cn('glass-card-hover p-6 flex flex-col gap-3', f.span)}
              >
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-brand-400" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>

                {/* Mini previews */}
                {f.preview === 'gauge' && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-full border-4 border-brand-400/40 flex items-center justify-center">
                      <span className="text-sm font-bold text-brand-400">156</span>
                    </div>
                    <div className="text-xs text-white/40">
                      <div>PM2.5 <span className="text-red-400">78 µg/m³</span></div>
                      <div>PM10 <span className="text-orange-400">120 µg/m³</span></div>
                      <div>O₃ <span className="text-green-400">32 ppb</span></div>
                    </div>
                  </div>
                )}
                {f.preview === 'chat' && (
                  <div className="mt-2 space-y-2">
                    <div className="glass-card px-3 py-2 text-xs text-white/60 max-w-[80%]">
                      Is it safe to jog today?
                    </div>
                    <div className="glass-card px-3 py-2 text-xs text-brand-300 max-w-[80%] ml-auto">
                      AQI is 162. I&apos;d suggest indoor exercise today…
                    </div>
                  </div>
                )}
                {f.preview === 'chart' && (
                  <div className="mt-2 flex items-end gap-1 h-12">
                    {[40, 65, 50, 80, 35, 55, 70].map((h, j) => (
                      <motion.div
                        key={j}
                        className="flex-1 rounded-t bg-gradient-to-t from-brand-500/40 to-brand-400/20"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 * j, duration: 0.5 }}
                      />
                    ))}
                  </div>
                )}
                {f.preview === 'plants' && (
                  <div className="mt-2 flex gap-2">
                    {['🌿', '🪴', '🍃'].map((e, j) => (
                      <span key={j} className="text-2xl">{e}</span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ How It Works ━━━ */}
      <section ref={stepsRef} className="relative z-10 px-6 lg:px-16 py-24">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-3xl sm:text-4xl font-bold text-center mb-16"
          >
            How it <span className="gradient-text">works</span>
          </motion.h2>

          <div className="relative grid md:grid-cols-3 gap-10">
            {/* Connecting line (desktop) */}
            <div className="hidden md:block absolute top-14 left-[16.6%] right-[16.6%] h-px bg-gradient-to-r from-brand-500/40 via-brand-400/20 to-brand-500/40" />

            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 24 }}
                animate={stepsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 * i, duration: 0.5 }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-4 relative z-10">
                  <s.icon className="w-6 h-6 text-brand-400" />
                </div>
                <span className="text-xs text-brand-400 font-semibold mb-2">Step {s.num}</span>
                <h3 className="font-display text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed max-w-xs">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ CTA ━━━ */}
      <section className="relative z-10 px-6 lg:px-16 py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto glass-card gradient-border p-12 sm:p-16 text-center relative overflow-hidden"
        >
          {/* Decorative orbs */}
          <div className="absolute -top-20 -left-20 w-60 h-60 bg-brand-500/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-teal-500/15 rounded-full blur-[80px] pointer-events-none" />

          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4 relative z-10">
            Start Breathing <span className="gradient-text">Safer Today</span>
          </h2>
          <p className="text-white/50 mb-8 max-w-md mx-auto relative z-10">
            Join thousands of families making healthier choices with real-time air quality intelligence.
          </p>
          <Link
            href="/dashboard"
            className="group relative z-10 inline-flex items-center gap-2 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 text-lg"
          >
            Get Started — It&apos;s Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </section>

      {/* ━━━ Footer ━━━ */}
      <Footer />
    </div>
  );
}
