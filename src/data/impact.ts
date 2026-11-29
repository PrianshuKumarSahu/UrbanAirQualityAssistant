// ============================================================================
// BreatheSafe - Environmental & Health Impact Calculation Model
// ============================================================================

export interface HabitOption {
  id: string;
  label: string;
  category: 'transport' | 'home' | 'energy' | 'waste';
  co2ImpactKg: number; // monthly kg
  pm25ImpactUg: number; // exposure index
  costPerMonth: number;
}

export interface ActionOption {
  id: string;
  label: string;
  replacesId: string;
  co2SavedKg: number;
  pm25ReducedPct: number;
  costSavedPerMonth: number;
  healthPoints: number;
}

export interface ImpactChartPoint {
  name: string;
  Current: number;
  Optimized: number;
  unit: string;
}

export interface ImpactMetricsSummary {
  totalCo2Saved: number;
  avgPm25Reduction: number;
  totalCostSaved: number;
  healthScore: number;
  chartData: ImpactChartPoint[];
}

export const HABITS: HabitOption[] = [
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

export const PROPOSED_ACTIONS: ActionOption[] = [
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

/**
 * Computes monthly CO₂ savings, PM2.5 exposure reduction %, cost delta,
 * clean air score, and before/after comparison series.
 */
export function calculateImpactMetrics(
  selectedHabitIds: string[],
  selectedActionIds: string[]
): ImpactMetricsSummary {
  const activeActions = PROPOSED_ACTIONS.filter((a) =>
    selectedActionIds.includes(a.id)
  );
  const activeHabits = HABITS.filter((h) => selectedHabitIds.includes(h.id));

  const totalCo2Saved = activeActions.reduce((acc, a) => acc + a.co2SavedKg, 0);

  const avgPm25Reduction = activeActions.length
    ? Math.min(
        92,
        Math.round(
          activeActions.reduce((acc, a) => acc + a.pm25ReducedPct, 0) /
            activeActions.length
        )
      )
    : 0;

  const totalCostSaved = activeActions.reduce(
    (acc, a) => acc + a.costSavedPerMonth,
    0
  );

  const healthScore = Math.min(
    100,
    activeActions.reduce((acc, a) => acc + a.healthPoints, 15)
  );

  const baselineCo2 = activeHabits.reduce((acc, h) => acc + h.co2ImpactKg, 0);
  const baselineCost = activeHabits.reduce((acc, h) => acc + h.costPerMonth, 0);

  const chartData: ImpactChartPoint[] = [
    {
      name: 'CO₂ Footprint',
      Current: baselineCo2,
      Optimized: Math.max(0, baselineCo2 - totalCo2Saved),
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
      Current: baselineCost,
      Optimized: Math.max(0, baselineCost - totalCostSaved),
      unit: '$/mo',
    },
  ];

  return {
    totalCo2Saved,
    avgPm25Reduction,
    totalCostSaved,
    healthScore,
    chartData,
  };
}
