import { NextRequest, NextResponse } from 'next/server';
import {
  GoogleGenerativeAI,
  type GenerateContentStreamResult,
} from '@google/generative-ai';
import { sanitizeInput, getErrorMessage } from '@/lib/utils';
import { generateDynamicCleanAirGuidance } from '@/lib/clean-air-advisor';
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
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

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
              '[API /api/chat] Gemini streaming aborted:',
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
        '[API /api/chat] Gemini API unavailable or high demand, using local advisor:',
        getErrorMessage(geminiError)
      );
    }
  }

  const fallbackResponse = generateDynamicCleanAirGuidance(message, context);
  return streamTextResponse(fallbackResponse);
}
