// ============================================================================
// BreatheSafe - Gemini AI Client
// ============================================================================
// Provides AI-powered air quality advice, daily routine generation,
// and environmental impact analysis using Google's Gemini API.
// ============================================================================

import { GoogleGenerativeAI } from '@google/generative-ai';

// ---------------------------------------------------------------------------
// Singleton Gemini client
// ---------------------------------------------------------------------------

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.warn(
    '[BreatheSafe] GEMINI_API_KEY is not set. AI features will be unavailable.'
  );
}

const genAI = new GoogleGenerativeAI(API_KEY ?? '');

/** Default model for all generations */
const MODEL_NAME = 'gemini-flash-latest';

// ---------------------------------------------------------------------------
// System prompts
// ---------------------------------------------------------------------------

const AIR_QUALITY_ADVISOR_PROMPT = `You are BreatheSafe AI — a knowledgeable, empathetic air quality and environmental health advisor.

Your responsibilities:
1. **Immediate Health Actions**: Provide specific, actionable steps the user should take right now based on the current AQI.
2. **Indoor Air Quality Tips**: Suggest practical ways to improve indoor air quality (ventilation timing, air purifiers, plants, humidity control).
3. **Low-Emission Alternatives**: Recommend lifestyle changes that reduce personal emissions (transport, energy, consumption).
4. **Impact of Choices**: Explain how individual choices affect local air quality and community health.

Guidelines:
- Tailor advice to the user's profile (children, elderly, respiratory conditions, activity level).
- Use clear, non-technical language while being scientifically accurate.
- Prioritise safety — when AQI is dangerous, lead with urgent protective measures.
- Format your response in **Markdown** with clear headings and bullet points.
- Keep responses concise but thorough (300-500 words).
- Include relevant emoji to make the content more engaging and scannable.`;

const DAILY_ROUTINE_PROMPT = `You are BreatheSafe AI — a sustainable lifestyle planner.

Generate a detailed daily routine schedule that minimises the user's exposure to poor air quality and reduces their personal carbon footprint.

For each activity provide:
- **Time** (e.g. "07:00 - 07:30")
- **Activity** description
- **Location** (indoor / outdoor)
- **Emission level** of the activity (low / medium / high)
- **Alternative** if conditions are bad
- **Impact note** explaining why this matters

Format the response as a valid **JSON array** of objects with keys: time, activity, location, emission_level, alternative, impact_note.
Return ONLY the JSON array — no markdown fences, no commentary.`;

const IMPACT_ANALYSIS_PROMPT = `You are BreatheSafe AI — an environmental impact analyst.

Analyse the environmental impact of switching from the user's current habits to proposed changes.

For each change provide:
- **Category** (e.g. "Transport", "Energy", "Diet")
- **Current value** (estimated metric)
- **Improved value** (estimated metric after change)
- **Unit** of measurement (e.g. "kg CO2/week")
- **Percentage change**
- **Description** explaining the impact

Format the response as a valid **JSON array** of objects with keys: category, current_value, improved_value, unit, percentage_change, description.
Return ONLY the JSON array — no markdown fences, no commentary.`;

// ---------------------------------------------------------------------------
// Exported functions
// ---------------------------------------------------------------------------

export interface AirQualityAdviceParams {
  aqi: number;
  location: string;
  pollutants?: Record<string, number>;
  userProfile?: {
    hasChildren: boolean;
    hasElderly: boolean;
    hasAsthma: boolean;
    lifestyle: string;
  };
}

/**
 * Generates personalised air quality health advice using Gemini.
 * Returns a markdown-formatted string with actionable recommendations.
 */
export async function generateAirQualityAdvice(
  params: AirQualityAdviceParams
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const userContext = [
      `Current AQI: ${params.aqi}`,
      `Location: ${params.location}`,
      params.pollutants
        ? `Key pollutants: ${JSON.stringify(params.pollutants)}`
        : null,
      params.userProfile
        ? `User profile: ${JSON.stringify(params.userProfile)}`
        : null,
    ]
      .filter(Boolean)
      .join('\n');

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${AIR_QUALITY_ADVISOR_PROMPT}\n\n--- Context ---\n${userContext}\n\nProvide personalised air quality advice for this user.`,
            },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.7,
      },
    });

    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('[BreatheSafe] Gemini advice generation failed:', error);
    return '⚠️ Unable to generate personalised advice at this time. Please check your AQI reading and take standard precautions based on the air quality level shown.';
  }
}

export interface DailyRoutineParams {
  aqi: number;
  location: string;
  preferences: string[];
}

/**
 * Generates a low-emission daily routine schedule.
 * Returns the raw text (expected JSON) from Gemini.
 */
export async function generateDailyRoutine(
  params: DailyRoutineParams
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const userContext = [
      `Current AQI: ${params.aqi}`,
      `Location: ${params.location}`,
      `User preferences: ${params.preferences.join(', ')}`,
    ].join('\n');

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${DAILY_ROUTINE_PROMPT}\n\n--- Context ---\n${userContext}\n\nGenerate an optimised daily routine.`,
            },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.6,
      },
    });

    return result.response.text();
  } catch (error) {
    console.error('[BreatheSafe] Daily routine generation failed:', error);
    return '[]';
  }
}

export interface ImpactAnalysisParams {
  currentHabits: string[];
  proposedChanges: string[];
}

/**
 * Analyses the environmental impact of switching from current habits
 * to proposed lifestyle changes. Returns raw text (expected JSON).
 */
export async function generateImpactAnalysis(
  params: ImpactAnalysisParams
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const userContext = [
      `Current habits:\n${params.currentHabits.map((h) => `- ${h}`).join('\n')}`,
      `Proposed changes:\n${params.proposedChanges.map((c) => `- ${c}`).join('\n')}`,
    ].join('\n\n');

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${IMPACT_ANALYSIS_PROMPT}\n\n--- Context ---\n${userContext}\n\nAnalyse the impact of these changes.`,
            },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.5,
      },
    });

    return result.response.text();
  } catch (error) {
    console.error('[BreatheSafe] Impact analysis generation failed:', error);
    return '[]';
  }
}
