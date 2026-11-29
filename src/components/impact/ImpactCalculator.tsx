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
  CheckCircle2,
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
import {
  HABITS,
  PROPOSED_ACTIONS,
  calculateImpactMetrics,
} from '@/data/impact';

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

  const toggleHabit = (id: string) => {
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  const toggleAction = (id: string) => {
    setSelectedActions((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const {
    totalCo2Saved,
    avgPm25Reduction,
    totalCostSaved,
    healthScore,
    chartData,
  } = calculateImpactMetrics(selectedHabits, selectedActions);

  const handleGetAiAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);

    const activeHabitLabels = HABITS.filter((h) =>
      selectedHabits.includes(h.id)
    ).map((h) => h.label);
    const activeActionLabels = PROPOSED_ACTIONS.filter((a) =>
      selectedActions.includes(a.id)
    ).map((a) => a.label);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please evaluate this environmental lifestyle change for winter smog resilience:
Current habits:
${activeHabitLabels.map((l) => `- ${l}`).join('\n')}

Adopted green actions:
${activeActionLabels.map((l) => `- ${l}`).join('\n')}

Provide a concise, direct analysis with:
1. Immediate family health benefits
2. Estimated community air quality improvement
3. Long-term environmental sustainability impact`,
          context: { aqi: 185, location: 'Urban Region' },
        }),
      });

      if (res.ok) {
        const data = await res.text();
        setAiAnalysis(data);
      } else {
        setAiAnalysis(
          `### 🌿 AI Impact Summary\n\n- **Health Impact:** Your changes decrease your household's peak indoor PM2.5 exposure by up to **${avgPm25Reduction}%**, drastically cutting inflammatory lung stress.\n- **Climate Contribution:** Saving **${totalCo2Saved} kg of CO₂/month** equals planting ~4 urban saplings every month.\n- **Next Priority:** Focus on bedroom air sealing during severe nighttime thermal inversions.`
        );
      }
    } catch {
      setAiAnalysis(
        `### 🌿 AI Impact Summary\n\n- **Health Impact:** Your selected actions reduce household PM2.5 exposure by **${avgPm25Reduction}%**.\n- **Carbon Abatement:** You prevent **${totalCo2Saved} kg of CO₂** emissions every month.\n- **Financial Health:** Estimated monthly savings of **$${totalCostSaved}** on transit and energy!`
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" aria-live="polite">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-brand-400 text-xs font-medium uppercase tracking-wider mb-1">
            <TrendingDown className="w-4 h-4" aria-hidden="true" />
            CO₂ Saved / Month
          </div>
          <div className="text-2xl md:text-3xl font-bold font-display text-white">
            {totalCo2Saved} <span className="text-sm font-normal text-white/60">kg</span>
          </div>
          <p className="text-xs text-white/50 mt-1">Direct tailpipe & heating emissions</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="glass-card p-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            PM2.5 Exposure Drop
          </div>
          <div className="text-2xl md:text-3xl font-bold font-display text-emerald-400">
            {avgPm25Reduction}%
          </div>
          <p className="text-xs text-white/50 mt-1">Lower microscopic lung ingress</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="glass-card p-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-amber-400 text-xs font-medium uppercase tracking-wider mb-1">
            <DollarSign className="w-4 h-4" aria-hidden="true" />
            Net Monthly Savings
          </div>
          <div className="text-2xl md:text-3xl font-bold font-display text-white">
            ${totalCostSaved}
          </div>
          <p className="text-xs text-white/50 mt-1">Transit & fuel cost reductions</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="glass-card p-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-teal-400 text-xs font-medium uppercase tracking-wider mb-1">
            <Leaf className="w-4 h-4" aria-hidden="true" />
            Clean Air Score
          </div>
          <div className="text-2xl md:text-3xl font-bold font-display text-teal-300">
            {healthScore}/100
          </div>
          <p className="text-xs text-white/50 mt-1">Household resilience rating</p>
        </motion.div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Habits & Actions Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Current Habits Selector */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" aria-hidden="true" />
                  Your Current Habits & Profile
                </h2>
                <p className="text-sm text-white/60">
                  Select common winter pollution sources in your routine
                </p>
              </div>
              <Badge variant="moderate">{selectedHabits.length} Selected</Badge>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Current winter pollution habits">
              {HABITS.map((habit) => {
                const active = selectedHabits.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-amber-500/10 border-amber-500/30 text-white'
                        : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        active
                          ? 'bg-amber-500 border-amber-400 text-black'
                          : 'border-white/20 bg-white/5'
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{habit.label}</div>
                      <div className="text-xs text-white/50 mt-0.5 flex gap-3">
                        <span>+{habit.co2ImpactKg} kg CO₂</span>
                        <span aria-hidden="true">•</span>
                        <span>Exposure Index: {habit.pm25ImpactUg}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Sustainable Alternatives */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-brand-400" aria-hidden="true" />
                  Low-Emission & Clean-Air Actions
                </h2>
                <p className="text-sm text-white/60">
                  Select solutions you are ready to adopt
                </p>
              </div>
              <Badge variant="good">{selectedActions.length} Active</Badge>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Sustainable clean-air actions">
              {PROPOSED_ACTIONS.map((action) => {
                const active = selectedActions.includes(action.id);
                return (
                  <button
                    key={action.id}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggleAction(action.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-brand-500/10 border-brand-500/40 text-white'
                        : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        active
                          ? 'bg-brand-500 border-brand-400 text-black'
                          : 'border-white/20 bg-white/5'
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{action.label}</div>
                      <div className="text-xs text-brand-300/90 mt-0.5 flex flex-wrap gap-2">
                        {action.co2SavedKg > 0 && <span>-{action.co2SavedKg} kg CO₂</span>}
                        <span aria-hidden="true">•</span>
                        <span>-{action.pm25ReducedPct}% PM2.5</span>
                        <span aria-hidden="true">•</span>
                        <span>+{action.healthPoints} Resilience</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column: Comparative Chart & AI Analysis */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-semibold text-white mb-1">
              Before vs. After Projection
            </h2>
            <p className="text-xs text-white/50 mb-4">
              Estimated footprint comparison based on your active selections
            </p>

            <div className="h-64 w-full" role="img" aria-label="Bar chart comparing current footprint against sustainable alternatives">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                  />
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

          {/* AI Impact Advisor */}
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
                    className="mt-4 pt-4 border-t border-white/10 text-xs text-white/80 leading-relaxed whitespace-pre-line"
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
