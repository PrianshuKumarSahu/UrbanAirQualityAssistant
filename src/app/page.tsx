'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Activity,
  Globe,
  Sparkles,
  Zap,
  Heart,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { ParticleBackground } from '@/components/landing/ParticleBackground';
import {
  AnimatedCounter,
  AqiGaugeIllustration,
  AqiPreviewWidget,
} from '@/components/landing/LandingHeroWidgets';
import {
  CtaSection,
  FeaturesSection,
  HowItWorksSection,
} from '@/components/landing/LandingSections';
import { Footer } from '@/components/layout/Footer';

const LANDING_STATS = [
  { value: 500, suffix: '+', label: 'Cities Monitored', icon: Globe },
  { value: 24, suffix: '/7', label: 'Real-time AQI Data', icon: Activity },
  { value: 100, suffix: '%', label: 'AI-Powered Insights', icon: Sparkles },
  { value: 100, suffix: '%', label: 'Free Forever', icon: Heart },
] as const;

/**
 * BreatheSafe landing page presenting real-time air quality intelligence,
 * feature bento grid, onboarding workflow, and quick links to live tools.
 */
export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleBackground />

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex items-center px-6 lg:px-16 pt-20">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card text-xs text-brand-300 mb-6"
            >
              <Zap className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
              Powered by Google Gemini &amp; Live WAQI Data
            </motion.div>

            <motion.h1
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight text-balance"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              Breathe Smarter, <span className="gradient-text">Live Healthier</span>
            </motion.h1>

            <motion.p
              className="mt-6 text-lg text-white/65 max-w-xl leading-relaxed"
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
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                href="/assistant"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-white font-semibold rounded-xl transition-all duration-300"
              >
                Talk to AI Assistant
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </Link>
            </motion.div>

            <AqiPreviewWidget />
          </div>

          <AqiGaugeIllustration />
        </div>

        <div
          className="absolute top-1/4 -right-32 w-96 h-96 bg-brand-500/10 rounded-full blur-[128px] pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-[128px] pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 px-6 lg:px-16 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card max-w-5xl mx-auto p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        >
          {LANDING_STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className="flex flex-col items-center gap-1"
            >
              <s.icon className="w-5 h-5 text-brand-400 mb-1" aria-hidden="true" />
              <span className="text-2xl sm:text-3xl font-display font-bold text-white">
                <AnimatedCounter target={s.value} suffix={s.suffix} />
              </span>
              <span className="text-xs text-white/55">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
      <Footer />
    </div>
  );
}
