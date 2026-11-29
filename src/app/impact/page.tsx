'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Globe2,
  Users,
  Award,
  Sparkles,
  TreePine,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { ImpactCalculator } from '@/components/impact/ImpactCalculator';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function ImpactPage() {
  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-16 pt-28 pb-20">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Empowering Clean-Air Decision Making
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Personal & Community <span className="gradient-text">Impact Calculator</span>
          </h1>
          <p className="text-white/60 text-base max-w-2xl leading-relaxed">
            Quantify how everyday lifestyle choices—from commute decisions to indoor ventilation—directly
            reduce harmful airborne emissions and safeguard family health.
          </p>
        </motion.div>

        {/* Main Interactive Tool */}
        <ImpactCalculator />

        {/* Community Collective Impact Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-6 pt-8"
        >
          <div>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-teal-400" />
              Collective Community Progress
            </h2>
            <p className="text-sm text-white/50">
              When thousands of households coordinate smog-reduction routines during severe winter episodes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
                <TreePine className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-bold text-white mb-1">
                42,850 kg
              </div>
              <div className="text-sm font-semibold text-white/80">Monthly CO₂ Avoided</div>
              <p className="text-xs text-white/50 mt-2 leading-relaxed">
                Aggregated across our community members utilizing public transit and electric heat options.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <Wind className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-bold text-emerald-400 mb-1">
                -38.4%
              </div>
              <div className="text-sm font-semibold text-white/80">Average Indoor PM2.5</div>
              <p className="text-xs text-white/50 mt-2 leading-relaxed">
                Observed decrease in indoor particulate concentration via proper HEPA usage and sealing hacks.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-bold text-purple-300 mb-1">
                18,200+
              </div>
              <div className="text-sm font-semibold text-white/80">Active Smog Safeguards</div>
              <p className="text-xs text-white/50 mt-2 leading-relaxed">
                Daily routines generated and active health protections logged by participating families.
              </p>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
