'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leaf,
  Sparkles,
  TrendingDown,
  ShieldCheck,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SelectableOptionCard } from '@/components/impact/SelectableOptionCard';
import {
  HABITS,
  PROPOSED_ACTIONS,
  calculateImpactMetrics,
} from '@/data/impact';

function toggleSelection(prev: string[], id: string): string[] {
  return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
}

/**
 * Interactive impact calculator allowing families to toggle high-emission
 * habits and clean-air interventions, with Recharts projection & GenAI audit.
 */
export function ImpactCalculator() {
  const [selectedHabits, setSelectedHabits] = useState<string[]>([
    'solo_drive',
    'no_air_filtration',
    'gas_cooking_unvented',
  ]);
  const [selectedActions, setSelectedActions] = useState<string[]>([
    'metro_carpool',
    'hepa_purifier',
  ]);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const metrics = calculateImpactMetrics(selectedHabits, selectedActions);
  const { totalCo2Saved, avgPm25Reduction, totalCostSaved, healthScore, chartData } = metrics;

  const statCards = [
    {
      label: 'CO₂ Saved / Month',
      value: (
        <>
          {totalCo2Saved} <span className="text-sm font-normal text-white/60">kg</span>
        </>
      ),
      subtitle: 'Direct tailpipe & heating emissions',
      accent: 'text-brand-400',
      valueClass: 'text-white',
      icon: TrendingDown,
    },
    {
      label: 'PM2.5 Exposure Drop',
      value: `${avgPm25Reduction}%`,
      subtitle: 'Lower microscopic lung ingress',
      accent: 'text-emerald-400',
      valueClass: 'text-emerald-400',
      icon: ShieldCheck,
    },
    {
      label: 'Net Monthly Savings',
      value: `$${totalCostSaved}`,
      subtitle: 'Transit & fuel cost reductions',
      accent: 'text-amber-400',
      valueClass: 'text-white',
      icon: DollarSign,
    },
    {
      label: 'Clean Air Score',
      value: `${healthScore}/100`,
      subtitle: 'Household resilience rating',
      accent: 'text-teal-400',
      valueClass: 'text-teal-300',
      icon: Leaf,
    },
  ];

  const buildLocalSummary = () =>
    `### 🌿 AI Impact Summary\n\n- **Health Impact:** Your selected actions reduce household PM2.5 exposure by **${avgPm25Reduction}%**.\n- **Carbon Abatement:** You prevent **${totalCo2Saved} kg of CO₂** emissions every month.\n- **Financial Health:** Estimated monthly savings of **$${totalCostSaved}** on transit and energy.`;

  const handleGetAiAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);

    try {
      const res = await fetch('/api/impact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habitIds: selectedHabits,
          actionIds: selectedActions,
        }),
      });

      if (res.ok) {
        const payload = (await res.json()) as { summary?: string };
        setAiAnalysis(payload.summary || buildLocalSummary());
      } else {
        setAiAnalysis(buildLocalSummary());
      }
    } catch {
      setAiAnalysis(buildLocalSummary());
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" aria-live="polite">
        {statCards.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.08 }}
            className="glass-card p-4 relative overflow-hidden"
          >
            <div className={`flex items-center gap-2 text-xs font-medium uppercase tracking-wider mb-1 ${stat.accent}`}>
              <stat.icon className="w-4 h-4" aria-hidden="true" />
              {stat.label}
            </div>
            <div className={`text-2xl md:text-3xl font-bold font-display ${stat.valueClass}`}>
              {stat.value}
            </div>
            <p className="text-xs text-white/55 mt-1">{stat.subtitle}</p>
          </motion.div>
        ))}
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" aria-hidden="true" />
                  Your Current Habits &amp; Profile
                </h2>
                <p className="text-sm text-white/60">
                  Select common winter pollution sources in your routine
                </p>
              </div>
              <Badge variant="moderate">{selectedHabits.length} Selected</Badge>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Current winter pollution habits">
              {HABITS.map((habit) => (
                <SelectableOptionCard
                  key={habit.id}
                  id={habit.id}
                  label={habit.label}
                  checked={selectedHabits.includes(habit.id)}
                  onToggle={(id) => setSelectedHabits((prev) => toggleSelection(prev, id))}
                  tone="amber"
                  meta={
                    <div className="text-xs text-white/55 flex gap-3">
                      <span>+{habit.co2ImpactKg} kg CO₂</span>
                      <span aria-hidden="true">•</span>
                      <span>Exposure Index: {habit.pm25ImpactUg}</span>
                    </div>
                  }
                />
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-brand-400" aria-hidden="true" />
                  Low-Emission &amp; Clean-Air Actions
                </h2>
                <p className="text-sm text-white/60">
                  Select solutions you are ready to adopt
                </p>
              </div>
              <Badge variant="good">{selectedActions.length} Active</Badge>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Sustainable clean-air actions">
              {PROPOSED_ACTIONS.map((action) => (
                <SelectableOptionCard
                  key={action.id}
                  id={action.id}
                  label={action.label}
                  checked={selectedActions.includes(action.id)}
                  onToggle={(id) => setSelectedActions((prev) => toggleSelection(prev, id))}
                  tone="brand"
                  meta={
                    <div className="text-xs text-brand-300/90 flex flex-wrap gap-2">
                      {action.co2SavedKg > 0 && <span>-{action.co2SavedKg} kg CO₂</span>}
                      <span aria-hidden="true">•</span>
                      <span>-{action.pm25ReducedPct}% PM2.5</span>
                      <span aria-hidden="true">•</span>
                      <span>+{action.healthPoints} Resilience</span>
                    </div>
                  }
                />
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Comparative Chart & AI Analysis */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-semibold text-white mb-1">
              Before vs. After Projection
            </h2>
            <p className="text-xs text-white/55 mb-4">
              Estimated footprint comparison based on your active selections
            </p>

            <div
              className="h-64 w-full"
              role="img"
              aria-label="Bar chart comparing current footprint against sustainable alternatives"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Current" fill="#f97316" radius={[4, 4, 0, 0]} name="Current" />
                  <Bar dataKey="Optimized" fill="#10b981" radius={[4, 4, 0, 0]} name="Optimized" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center items-center gap-6 text-xs text-white/70 mt-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block" aria-hidden="true" />
                Current Routine
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" aria-hidden="true" />
                With Sustainable Alternatives
              </div>
            </div>
          </Card>

          <Card className="p-6 gradient-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-400" aria-hidden="true" />
                <h2 className="font-semibold text-white text-sm">
                  GenAI Personal Impact Audit
                </h2>
              </div>
              <Badge variant="good">AI Verified</Badge>
            </div>

            <p className="text-xs text-white/60 mb-4">
              Get an instant personalized report explaining the epidemiological and climate
              consequences of your selections.
            </p>

            <Button
              onClick={handleGetAiAnalysis}
              loading={isAnalyzing}
              className="w-full gap-2"
              variant="primary"
            >
              {isAnalyzing ? (
                'Consulting AI Engine...'
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Generate AI Impact Report
                </>
              )}
            </Button>

            <div aria-live="polite">
              <AnimatePresence>
                {aiAnalysis && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-white/10 text-xs text-white/85 leading-relaxed whitespace-pre-line"
                  >
                    {aiAnalysis}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ImpactCalculator;
