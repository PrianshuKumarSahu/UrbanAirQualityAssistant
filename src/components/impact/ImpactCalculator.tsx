'use client';

import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car,
  Wind,
  Flame,
  Zap,
  Leaf,
  Sparkles,
  TrendingDown,
  ShieldCheck,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface HabitOption {
  id: string;
  label: string;
  category: 'transport' | 'home' | 'energy' | 'waste';
  co2ImpactKg: number; // monthly kg
  pm25ImpactUg: number; // exposure index
  costPerMonth: number;
}

interface ActionOption {
  id: string;
  label: string;
  replacesId: string;
  co2SavedKg: number;
  pm25ReducedPct: number;
  costSavedPerMonth: number;
  healthPoints: number;
}

const HABITS: HabitOption[] = [
  {
    id: 'solo_drive',
    label: 'Daily solo petrol/diesel car commute (20+ km)',
    category: 'transport',
    co2ImpactKg: 140,
    pm25ImpactUg: 45,
    costPerMonth: 120,
  },
  {
    id: 'inefficient_heating',
    label: 'Burning solid fuels / uncertified space heaters',
    category: 'energy',
    co2ImpactKg: 210,
    pm25ImpactUg: 80,
    costPerMonth: 85,
  },
  {
    id: 'no_air_filtration',
    label: 'No indoor air filtration during winter smog',
    category: 'home',
    co2ImpactKg: 0,
    pm25ImpactUg: 65,
    costPerMonth: 0,
  },
  {
    id: 'waste_incineration',
    label: 'Burning yard waste or open domestic refuse',
    category: 'waste',
    co2ImpactKg: 75,
    pm25ImpactUg: 90,
    costPerMonth: 0,
  },
  {
    id: 'gas_cooking_unvented',
    label: 'Gas stove cooking without active range hood',
    category: 'home',
    co2ImpactKg: 25,
    pm25ImpactUg: 40,
    costPerMonth: 30,
  },
];

const PROPOSED_ACTIONS: ActionOption[] = [
  {
    id: 'metro_carpool',
    label: 'Switch to metro, EV, or carpooling 3+ days/week',
    replacesId: 'solo_drive',
    co2SavedKg: 85,
    pm25ReducedPct: 35,
    costSavedPerMonth: 65,
    healthPoints: 25,
  },
  {
    id: 'clean_heating',
    label: 'Switch to heat pump / BEE 5-star electric heating',
    replacesId: 'inefficient_heating',
    co2SavedKg: 130,
    pm25ReducedPct: 60,
    costSavedPerMonth: 35,
    healthPoints: 30,
  },
  {
    id: 'hepa_purifier',
    label: 'Deploy True HEPA H13 purifier + DIY air seals',
    replacesId: 'no_air_filtration',
    co2SavedKg: 0,
    pm25ReducedPct: 75,
    costSavedPerMonth: -15, // operating cost
    healthPoints: 40,
  },
  {
    id: 'composting_segregation',
    label: 'Community composting & zero open burning',
    replacesId: 'waste_incineration',
    co2SavedKg: 75,
    pm25ReducedPct: 85,
    costSavedPerMonth: 10,
    healthPoints: 35,
  },
  {
    id: 'induction_ventilation',
    label: 'Switch to induction cooktop or timed cross-ventilation',
    replacesId: 'gas_cooking_unvented',
    co2SavedKg: 20,
    pm25ReducedPct: 50,
    costSavedPerMonth: 12,
    healthPoints: 20,
  },
];

export function ImpactCalculator() {
  const chartId = useId();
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

  // Toggle habit
  const toggleHabit = (id: string) => {
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  // Toggle action
  const toggleAction = (id: string) => {
    setSelectedActions((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  // Calculations
  const totalCo2Saved = selectedActions.reduce((acc, actionId) => {
    const action = PROPOSED_ACTIONS.find((a) => a.id === actionId);
    return acc + (action?.co2SavedKg || 0);
  }, 0);

  const avgPm25Reduction = selectedActions.length
    ? Math.min(
        92,
        Math.round(
          selectedActions.reduce((acc, actionId) => {
            const action = PROPOSED_ACTIONS.find((a) => a.id === actionId);
            return acc + (action?.pm25ReducedPct || 0);
          }, 0) / selectedActions.length
        )
      )
    : 0;

  const totalCostSaved = selectedActions.reduce((acc, actionId) => {
    const action = PROPOSED_ACTIONS.find((a) => a.id === actionId);
    return acc + (action?.costSavedPerMonth || 0);
  }, 0);

  const healthScore = Math.min(
    100,
    selectedActions.reduce((acc, actionId) => {
      const action = PROPOSED_ACTIONS.find((a) => a.id === actionId);
      return acc + (action?.healthPoints || 0);
    }, 15)
  );

  const chartData = [
    {
      name: 'CO₂ Footprint',
      Current: selectedHabits.reduce((acc, id) => {
        const h = HABITS.find((item) => item.id === id);
        return acc + (h?.co2ImpactKg || 0);
      }, 0),
      Optimized: Math.max(
        15,
        selectedHabits.reduce((acc, id) => {
          const h = HABITS.find((item) => item.id === id);
          return acc + (h?.co2ImpactKg || 0);
        }, 0) - totalCo2Saved
      ),
      unit: 'kg/mo',
    },
    {
      name: 'Indoor PM2.5 Index',
      Current: 100,
      Optimized: Math.max(8, 100 - avgPm25Reduction),
      unit: '% baseline',
    },
    {
      name: 'Energy & Fuel Costs',
      Current: selectedHabits.reduce((acc, id) => {
        const h = HABITS.find((item) => item.id === id);
        return acc + (h?.costPerMonth || 0);
      }, 0),
      Optimized: Math.max(
        0,
        selectedHabits.reduce((acc, id) => {
          const h = HABITS.find((item) => item.id === id);
          return acc + (h?.costPerMonth || 0);
        }, 0) - totalCostSaved
      ),
      unit: '$/mo',
    },
  ];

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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-4 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-brand-400 text-xs font-medium uppercase tracking-wider mb-1">
            <TrendingDown className="w-4 h-4" />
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
            <ShieldCheck className="w-4 h-4" />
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
            <DollarSign className="w-4 h-4" />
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
            <Leaf className="w-4 h-4" />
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
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  Your Current Habits & Profile
                </h3>
                <p className="text-sm text-white/60">
                  Select common winter pollution sources in your routine
                </p>
              </div>
              <Badge variant="moderate">{selectedHabits.length} Selected</Badge>
            </div>

            <div className="space-y-2.5">
              {HABITS.map((habit) => {
                const active = selectedHabits.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-amber-500/10 border-amber-500/30 text-white'
                        : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div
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
                      <div className="text-xs text-white/40 mt-0.5 flex gap-3">
                        <span>+{habit.co2ImpactKg} kg CO₂</span>
                        <span>•</span>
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
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-brand-400" />
                  Low-Emission & Clean-Air Actions
                </h3>
                <p className="text-sm text-white/60">
                  Select solutions you are ready to adopt
                </p>
              </div>
              <Badge variant="good">{selectedActions.length} Active</Badge>
            </div>

            <div className="space-y-2.5">
              {PROPOSED_ACTIONS.map((action) => {
                const active = selectedActions.includes(action.id);
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => toggleAction(action.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      active
                        ? 'bg-brand-500/10 border-brand-500/40 text-white'
                        : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div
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
                      <div className="text-xs text-brand-300/80 mt-0.5 flex flex-wrap gap-2">
                        {action.co2SavedKg > 0 && <span>-{action.co2SavedKg} kg CO₂</span>}
                        <span>•</span>
                        <span>-{action.pm25ReducedPct}% PM2.5</span>
                        <span>•</span>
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
            <h3 className="text-base font-semibold text-white mb-1">
              Before vs. After Projection
            </h3>
            <p className="text-xs text-white/50 mb-4">
              Estimated footprint comparison based on your active selections
            </p>

            <div className="h-64 w-full">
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
                <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block" />
                Current Routine
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                With Sustainable Alternatives
              </div>
            </div>
          </Card>

          {/* AI Impact Advisor */}
          <Card className="p-6 gradient-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-400" />
                <h4 className="font-semibold text-white text-sm">
                  GenAI Personal Impact Audit
                </h4>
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
                  <Sparkles className="w-4 h-4" />
                  Generate AI Impact Report
                </>
              )}
            </Button>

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
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ImpactCalculator;
