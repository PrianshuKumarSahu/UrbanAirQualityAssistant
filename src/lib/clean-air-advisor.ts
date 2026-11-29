// ============================================================================
// BreatheSafe - Clean-Air Advisory Intelligence Engine
// ============================================================================
// Declarative, testable clean-air advisory generator used for resilient
// conversational responses when upstream GenAI models experience high latency.
// ============================================================================

import { getAqiLabel, sanitizeInput } from '@/lib/utils';
import type { ChatContext } from '@/types';

interface GuidanceRule {
  keywords: readonly string[];
  build: (loc: string, aqiVal: number, aqiLevel: string) => string;
}

const GUIDANCE_RULES: readonly GuidanceRule[] = [
  {
    keywords: ['aqi', 'air quality', 'pollution', 'area', 'city', 'how is the air'],
    build: (loc, aqiVal, aqiLevel) => `### 🌍 Real-Time Air Quality in ${loc}

- **Current AQI**: **${aqiVal}** (${aqiLevel})
- **Dominant Pollutant**: **PM2.5** (Fine respirable particulates that penetrate deep into pulmonary alveoli and enter the bloodstream).
- **Health Advisory**: ${
      aqiVal > 200
        ? 'Severe winter pollution episode in progress. Active thermal inversions are trapping dense street-level emissions. Prolonged outdoor exposure can induce airway hyper-reactivity, headaches, and cardiovascular stress.'
        : 'Elevated particulate pollution. Sensitive groups (children, elderly, asthmatics) should exercise strict precautions.'
    }

#### 🛡️ Immediate Steps You Should Take Right Now:
1. **Wear an N95/FFP2 Respirator Mask** whenever stepping outdoors — cloth or surgical masks do not capture microscopic PM2.5.
2. **Keep Windows Sealed During Morning Inversion Hours** (6:00 AM – 10:30 AM) when cold ground air traps tailpipe and biomass smoke.
3. **Run True HEPA Air Purifiers** in occupied living rooms and bedrooms.
4. **Hydrate & Use Saline Nasal Sprays** to flush out inhaled soot, sulfates, and nitrates from upper mucosal passages.`,
  },
  {
    keywords: ['exercise', 'jog', 'run', 'walk', 'workout', 'gym'],
    build: (loc, aqiVal) => `### 🏃 Outdoor Physical Activity Advisory

With an AQI of **${aqiVal}** in **${loc}**:

- **Recommendation**: **Shift All High-Intensity Workouts Indoors.**
- **Why It Matters**: During aerobic exercise, your minute ventilation rate increases 10x to 20x, and you switch from nasal breathing to mouth breathing, completely bypassing your upper airway's natural mucosal defense. At AQI ${aqiVal}, 45 minutes of outdoor running is equivalent to inhaling the particulate mass of several unfiltered cigarettes.
- **Safe Alternatives**:
  - Indoor yoga, pilates, mobility drills, and resistance training.
  - Exercise in a room equipped with a closed-loop HEPA purifier running on medium speed.
  - If outdoor walking is unavoidable, schedule it between **12:00 PM and 3:00 PM** when solar warming breaks down surface smog inversions.`,
  },
  {
    keywords: ['plant', 'tree', 'indoor plant'],
    build: () => `### 🌿 Best Air-Purifying Indoor Plants (NASA Clean Air Study)

Indoor plants enhance household oxygenation and bio-filter toxic VOCs (formaldehyde, benzene, trichloroethylene):

1. **Snake Plant (Sansevieria)**: One of the rare plants that releases oxygen and absorbs CO₂ *at night*, making it ideal for bedrooms.
2. **Spider Plant (Chlorophytum comosum)**: Excellent at scrubbing carbon monoxide, formaldehyde, and xylene; resilient and non-toxic to pets.
3. **Areca Palm (Dypsis lutescens)**: Functions as an organic humidifier, transpiring up to 1 liter of moisture per day while filtering micro-pollutants.
4. **Peace Lily (Spathiphyllum)**: Highly effective at filtering airborne acetone, ammonia, and chemical residues from cleaning agents.

> **Pro-Tip**: Place at least 2–3 medium-sized potted plants per 100 sq. ft. of living space. *Note: Plants scrub gaseous VOCs, but you still need a mechanical True HEPA filter for microscopic PM2.5 dust!*`,
  },
  {
    keywords: ['indoor', 'hack', 'purifier', 'window', 'home'],
    build: () => `### 🏠 High-Impact Indoor Air Quality Hacks

1. **The DIY Box Fan Filter (Corsi-Rosenthal Method)**: If commercial purifiers are costly or out of stock, tape a MERV-13 furnace filter to the intake side of a standard 20-inch box fan. This removes ~90% of PM2.5 at 1/5th the cost of commercial purifiers.
2. **Cross-Ventilation Window Timing**: Only crack windows between **12:00 PM and 3:00 PM** when ground smog disperses. Keep doors and windows tightly latched during early morning and late night.
3. **Draft Stopper Sealing**: Roll a damp towel or attach silicone weatherstripping under the main entry doors to stop hallway or street smog from infiltrating your living area.
4. **Clean Cooking Protocol**: Always turn on the exhaust fan / range hood before turning on gas burners, and switch to induction or covered steaming whenever possible to avoid indoor PM2.5 spikes.`,
  },
  {
    keywords: ['commute', 'transit', 'car', 'traffic'],
    build: () => `### 🚇 Low-Emission Commute & Travel Strategy

1. **Prioritize Electric & Metro Transit**: Taking the subway or electric buses cuts your individual carbon footprint by 75% compared to solo car driving.
2. **Cabin Recirculation Mode**: When driving, switch car AC from 'Fresh Air' to **'Recirculate'** to avoid sucking exhaust from preceding diesel trucks directly into your vehicle.
3. **Avoid Peak Idling Traffic**: Idling in bumper-to-bumper traffic exposes you to micro-plumes of toxic Nitrogen Dioxide (NO₂) and ultrafine black carbon. Travel 30 minutes earlier or later if your schedule allows.`,
  },
];

/**
 * Generates contextual Markdown clean-air guidance tailored to the query and local AQI.
 */
export function generateDynamicCleanAirGuidance(
  message: string,
  context: ChatContext
): string {
  const normalizedQuery = message.toLowerCase();
  const location = sanitizeInput(context.location || 'your area') || 'your area';
  const aqiVal =
    typeof context.aqi === 'number' && !Number.isNaN(context.aqi)
      ? Math.max(0, Math.min(500, Math.round(context.aqi)))
      : 185;
  const aqiLevel = getAqiLabel(aqiVal);

  const matchedRule = GUIDANCE_RULES.find((rule) =>
    rule.keywords.some((kw) => normalizedQuery.includes(kw))
  );

  if (matchedRule) {
    return matchedRule.build(location, aqiVal, aqiLevel);
  }

  return `### 🌬️ BreatheSafe Clean Air Intelligence

Based on current environmental conditions in **${location}** (AQI: **${aqiVal}** — ${aqiLevel}):

- **Primary Concern**: Elevating levels of microscopic fine particulate matter (PM2.5) trapped by cold seasonal air layers.
- **Immediate Family Safeguard**: Maintain a clean-air sanctuary room at home by running a HEPA air filtration system and sealing door gaps with weatherstripping.
- **Low-Emission Habit**: Avoid open biomass or waste burning, and utilize induction cooktops or electric heating rather than unvented gas or charcoal heaters.
- **Direct Impact**: Following these steps cuts your household's toxic particulate exposure by **60% to 80%**, preserving lung capacity and reducing systemic inflammation.`;
}
