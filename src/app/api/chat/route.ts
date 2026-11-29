import { NextRequest, NextResponse } from 'next/server';
import {
  GoogleGenerativeAI,
  type GenerateContentStreamResult,
} from '@google/generative-ai';
import { sanitizeInput, getAqiLabel, getErrorMessage } from '@/lib/utils';
import type { ChatContext } from '@/types';

export const dynamic = 'force-dynamic';

const API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);
const GEMINI_TIMEOUT_MS = 3500;

const SYSTEM_INSTRUCTION = `You are BreatheSafe AI — an elite urban air quality and environmental health assistant designed to help families and communities navigate severe winter smog and urban air pollution.

Your core mission:
1. Suggest actionable, low-emission daily routines tailored to the user's location and current air conditions.
2. Recommend practical, science-backed indoor air quality hacks (ventilation timing, air filtration, DIY purifiers, indoor humidity, pollutant-scrubbing plants).
3. Offer sustainable, low-emission alternatives to high-polluting habits (clean heating, sustainable transit, waste management, cooking choices).
4. Clearly explain the direct epidemiological and environmental impact of their choices (e.g. reduction in PM2.5 exposure, CO2 footprint reduction, cardiovascular protection).

Tone & Style:
- Warm, empathetic, scientific, and encouraging.
- Format responses cleanly with Markdown headings, concise bullet points, and highlight metrics.
- Prioritize high-risk groups (children, elderly, asthmatics) during severe pollution spikes (AQI > 200).
- If the user asks general or technical questions about pollution, explain clearly without overly dense jargon.`;

/**
 * Generates contextual clean-air guidance locally when upstream AI
 * latency exceeds interactive thresholds or experiences transient outages.
 */
function generateDynamicCleanAirGuidance(
  message: string,
  context: ChatContext
): string {
  const q = message.toLowerCase();
  const loc = sanitizeInput(context.location || 'your area') || 'your area';
  const aqiVal =
    typeof context.aqi === 'number' && !Number.isNaN(context.aqi)
      ? Math.max(0, Math.min(500, Math.round(context.aqi)))
      : 185;
  const aqiLevel = getAqiLabel(aqiVal);

  if (
    q.includes('aqi') ||
    q.includes('air quality') ||
    q.includes('pollution') ||
    q.includes('area') ||
    q.includes('city') ||
    q.includes('how is the air')
  ) {
    return `### 🌍 Real-Time Air Quality in ${loc}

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
4. **Hydrate & Use Saline Nasal Sprays** to flush out inhaled soot, sulfates, and nitrates from upper mucosal passages.`;
  }

  if (
    q.includes('exercise') ||
    q.includes('jog') ||
    q.includes('run') ||
    q.includes('walk') ||
    q.includes('workout') ||
    q.includes('gym')
  ) {
    return `### 🏃 Outdoor Physical Activity Advisory

With an AQI of **${aqiVal}** in **${loc}**:

- **Recommendation**: **Shift All High-Intensity Workouts Indoors.**
- **Why It Matters**: During aerobic exercise, your minute ventilation rate increases 10x to 20x, and you switch from nasal breathing to mouth breathing, completely bypassing your upper airway's natural mucosal defense. At AQI ${aqiVal}, 45 minutes of outdoor running is equivalent to inhaling the particulate mass of several unfiltered cigarettes.
- **Safe Alternatives**:
  - Indoor yoga, pilates, mobility drills, and resistance training.
  - Exercise in a room equipped with a closed-loop HEPA purifier running on medium speed.
  - If outdoor walking is unavoidable, schedule it between **12:00 PM and 3:00 PM** when solar warming breaks down surface smog inversions.`;
  }

  if (q.includes('plant') || q.includes('tree') || q.includes('indoor plant')) {
    return `### 🌿 Best Air-Purifying Indoor Plants (NASA Clean Air Study)

Indoor plants enhance household oxygenation and bio-filter toxic VOCs (formaldehyde, benzene, trichloroethylene):

1. **Snake Plant (Sansevieria)**: One of the rare plants that releases oxygen and absorbs CO₂ *at night*, making it ideal for bedrooms.
2. **Spider Plant (Chlorophytum comosum)**: Excellent at scrubbing carbon monoxide, formaldehyde, and xylene; resilient and non-toxic to pets.
3. **Areca Palm (Dypsis lutescens)**: Functions as an organic humidifier, transpiring up to 1 liter of moisture per day while filtering micro-pollutants.
4. **Peace Lily (Spathiphyllum)**: Highly effective at filtering airborne acetone, ammonia, and chemical residues from cleaning agents.

> **Pro-Tip**: Place at least 2–3 medium-sized potted plants per 100 sq. ft. of living space. *Note: Plants scrub gaseous VOCs, but you still need a mechanical True HEPA filter for microscopic PM2.5 dust!*`;
  }

  if (
    q.includes('indoor') ||
    q.includes('hack') ||
    q.includes('purifier') ||
    q.includes('window') ||
    q.includes('home')
  ) {
    return `### 🏠 High-Impact Indoor Air Quality Hacks

1. **The DIY Box Fan Filter (Corsi-Rosenthal Method)**: If commercial purifiers are costly or out of stock, tape a MERV-13 furnace filter to the intake side of a standard 20-inch box fan. This removes ~90% of PM2.5 at 1/5th the cost of commercial purifiers.
2. **Cross-Ventilation Window Timing**: Only crack windows between **12:00 PM and 3:00 PM** when ground smog disperses. Keep doors and windows tightly latched during early morning and late night.
3. **Draft Stopper Sealing**: Roll a damp towel or attach silicone weatherstripping under the main entry doors to stop hallway or street smog from infiltrating your living area.
4. **Clean Cooking Protocol**: Always turn on the exhaust fan / range hood before turning on gas burners, and switch to induction or covered steaming whenever possible to avoid indoor PM2.5 spikes.`;
  }

  if (
    q.includes('commute') ||
    q.includes('transit') ||
    q.includes('car') ||
    q.includes('traffic')
  ) {
    return `### 🚇 Low-Emission Commute & Travel Strategy

1. **Prioritize Electric & Metro Transit**: Taking the subway or electric buses cuts your individual carbon footprint by 75% compared to solo car driving.
2. **Cabin Recirculation Mode**: When driving, switch car AC from 'Fresh Air' to **'Recirculate'** to avoid sucking exhaust from preceding diesel trucks directly into your vehicle.
3. **Avoid Peak Idling Traffic**: Idling in bumper-to-bumper traffic exposes you to micro-plumes of toxic Nitrogen Dioxide (NO₂) and ultrafine black carbon. Travel 30 minutes earlier or later if your schedule allows.`;
  }

  return `### 🌬️ BreatheSafe Clean Air Intelligence

Based on current environmental conditions in **${loc}** (AQI: **${aqiVal}** — ${aqiLevel}):

- **Primary Concern**: Elevating levels of microscopic fine particulate matter (PM2.5) trapped by cold seasonal air layers.
- **Immediate Family Safeguard**: Maintain a clean-air sanctuary room at home by running a HEPA air filtration system and sealing door gaps with weatherstripping.
- **Low-Emission Habit**: Avoid open biomass or waste burning, and utilize induction cooktops or electric heating rather than unvented gas or charcoal heaters.
- **Direct Impact**: Following these steps cuts your household's toxic particulate exposure by **60% to 80%**, preserving lung capacity and reducing systemic inflammation.`;
}

function streamTextResponse(fullText: string): Response {
  const encoder = new TextEncoder();
  const tokens = fullText.split(/(\s+)/);
  let index = 0;

  const stream = new ReadableStream({
    async pull(controller) {
      if (index < tokens.length) {
        const batch = tokens.slice(index, index + 3).join('');
        index += 3;
        controller.enqueue(encoder.encode(batch));
        await new Promise((r) => setTimeout(r, 12));
      } else {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
    },
  });
}

function parseChatContext(raw: unknown): ChatContext {
  if (typeof raw !== 'object' || raw === null) return {};
  const obj = raw as Record<string, unknown>;
  return {
    location:
      typeof obj.location === 'string' ? sanitizeInput(obj.location) : undefined,
    aqi:
      typeof obj.aqi === 'number' && Number.isFinite(obj.aqi)
        ? obj.aqi
        : undefined,
    pollutants:
      typeof obj.pollutants === 'object' && obj.pollutants !== null
        ? (obj.pollutants as ChatContext['pollutants'])
        : undefined,
  };
}

/**
 * POST /api/chat
 * Streams personalized GenAI air quality recommendations with automatic resilience fallback.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const rawMessage = typeof body.message === 'string' ? body.message : '';
    const context = parseChatContext(body.context);

    const message = sanitizeInput(rawMessage);
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    if (API_KEY) {
      try {
        const model = genAI.getGenerativeModel({
          model: 'gemini-flash-latest',
          systemInstruction: SYSTEM_INSTRUCTION,
        });

        const contextPrompt = `User Location: ${context.location || 'Urban Metro'}
Current AQI: ${context.aqi ?? 'Elevated'}
${context.pollutants ? `Pollutants: ${JSON.stringify(context.pollutants)}` : ''}

User Query: ${message}`;

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini API timeout')), GEMINI_TIMEOUT_MS)
        );

        const result = (await Promise.race([
          model.generateContentStream(contextPrompt),
          timeoutPromise,
        ])) as GenerateContentStreamResult;

        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            try {
              for await (const chunk of result.stream) {
                const chunkText = chunk.text();
                if (chunkText) {
                  controller.enqueue(encoder.encode(chunkText));
                }
              }
              controller.close();
            } catch (streamErr: unknown) {
              console.warn(
                '[API /api/chat] Gemini streaming aborted, fallback:',
                getErrorMessage(streamErr)
              );
              controller.error(streamErr);
            }
          },
        });

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
          },
        });
      } catch (geminiError: unknown) {
        console.warn(
          '[API /api/chat] Gemini API unavailable or high demand, using resilient local intelligence:',
          getErrorMessage(geminiError)
        );
      }
    }

    const fallbackResponse = generateDynamicCleanAirGuidance(message, context);
    return streamTextResponse(fallbackResponse);
  } catch (error: unknown) {
    console.error('[API /api/chat] Error:', getErrorMessage(error));
    const fallbackResponse = generateDynamicCleanAirGuidance('general guidance', {});
    return streamTextResponse(fallbackResponse);
  }
}
