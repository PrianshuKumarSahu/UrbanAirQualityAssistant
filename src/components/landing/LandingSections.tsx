'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import {
  Wind,
  Bot,
  Leaf,
  BarChart3,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  desc: string;
  span: string;
  preview: 'gauge' | 'chat' | 'plants' | 'chart' | null;
}

const FEATURES: readonly FeatureItem[] = [
  {
    icon: Wind,
    title: 'Real-Time AQI Monitoring',
    desc: 'Hyper-local air quality tracking with live PM2.5, PM10, O₃, and NO₂ levels and health risk classification.',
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

const STEPS = [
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
] as const;

const CHART_PREVIEW_BARS = [
  { id: 'mon', height: 40 },
  { id: 'tue', height: 65 },
  { id: 'wed', height: 50 },
  { id: 'thu', height: 80 },
  { id: 'fri', height: 35 },
  { id: 'sat', height: 55 },
  { id: 'sun', height: 70 },
] as const;

/**
 * Bento feature showcase grid highlighting core BreatheSafe modules.
 */
export function FeaturesSection() {
  const featuresRef = useRef<HTMLDivElement>(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: '-100px' });

  return (
    <section id="features" ref={featuresRef} className="relative z-10 px-6 lg:px-16 py-24 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Everything you need to <span className="gradient-text">fight urban pollution</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              animate={featuresInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className={cn('glass-card-hover p-6 flex flex-col gap-3', f.span)}
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center">
                <f.icon className="w-5 h-5 text-brand-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-white/60 leading-relaxed">{f.desc}</p>

              {f.preview === 'gauge' && (
                <div className="mt-2 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full border-4 border-brand-400/40 flex items-center justify-center">
                    <span className="text-sm font-bold text-brand-400">156</span>
                  </div>
                  <div className="text-xs text-white/55">
                    <div>
                      PM2.5 <span className="text-red-400">78 µg/m³</span>
                    </div>
                    <div>
                      PM10 <span className="text-orange-400">120 µg/m³</span>
                    </div>
                    <div>
                      O₃ <span className="text-green-400">32 ppb</span>
                    </div>
                  </div>
                </div>
              )}

              {f.preview === 'chat' && (
                <div className="mt-2 space-y-2">
                  <div className="glass-card px-3 py-2 text-xs text-white/70 max-w-[80%]">
                    Is it safe to jog today?
                  </div>
                  <div className="glass-card px-3 py-2 text-xs text-brand-300 max-w-[80%] ml-auto">
                    AQI is 162. I&apos;d suggest indoor exercise today…
                  </div>
                </div>
              )}

              {f.preview === 'chart' && (
                <div className="mt-2 flex items-end gap-1 h-12" aria-hidden="true">
                  {CHART_PREVIEW_BARS.map((bar, j) => (
                    <motion.div
                      key={bar.id}
                      className="flex-1 rounded-t bg-gradient-to-t from-brand-500/40 to-brand-400/20"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${bar.height}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 * j, duration: 0.5 }}
                    />
                  ))}
                </div>
              )}

              {f.preview === 'plants' && (
                <div className="mt-2 flex gap-2" aria-hidden="true">
                  <span className="text-2xl">🌿</span>
                  <span className="text-2xl">🪴</span>
                  <span className="text-2xl">🍃</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Three-step onboarding overview explaining how BreatheSafe turns local AQI into action.
 */
export function HowItWorksSection() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const stepsInView = useInView(stepsRef, { once: true, margin: '-80px' });

  return (
    <section id="how-it-works" ref={stepsRef} className="relative z-10 px-6 lg:px-16 py-24 scroll-mt-16">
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
          <div className="hidden md:block absolute top-14 left-[16.6%] right-[16.6%] h-px bg-gradient-to-r from-brand-500/40 via-brand-400/20 to-brand-500/40" />

          {STEPS.map((s, i) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, y: 24 }}
              animate={stepsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 * i, duration: 0.5 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-4 relative z-10">
                <s.icon className="w-6 h-6 text-brand-400" aria-hidden="true" />
              </div>
              <span className="text-xs text-brand-400 font-semibold mb-2">Step {s.num}</span>
              <h3 className="font-display text-lg font-semibold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-white/60 leading-relaxed max-w-xs">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Final call-to-action banner linking to the interactive dashboard.
 */
export function CtaSection() {
  return (
    <section className="relative z-10 px-6 lg:px-16 py-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto glass-card gradient-border p-12 sm:p-16 text-center relative overflow-hidden"
      >
        <div
          className="absolute -top-20 -left-20 w-60 h-60 bg-brand-500/20 rounded-full blur-[80px] pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-20 -right-20 w-60 h-60 bg-teal-500/15 rounded-full blur-[80px] pointer-events-none"
          aria-hidden="true"
        />

        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4 relative z-10">
          Start Breathing <span className="gradient-text">Safer Today</span>
        </h2>
        <p className="text-white/60 mb-8 max-w-md mx-auto relative z-10">
          Join families making healthier choices with real-time air quality intelligence.
        </p>
        <Link
          href="/dashboard"
          className="group relative z-10 inline-flex items-center gap-2 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 text-lg"
        >
          Get Started — It&apos;s Free
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </Link>
      </motion.div>
    </section>
  );
}
