import { NextRequest, NextResponse } from 'next/server';
import { calculateImpactMetrics, HABITS, PROPOSED_ACTIONS } from '@/data/impact';
import { generateImpactAnalysis } from '@/lib/gemini';
import { getErrorMessage, sanitizeInput } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const IMPACT_TIMEOUT_MS = 3500;

interface ParsedImpactItem {
  category?: string;
  current_value?: number | string;
  improved_value?: number | string;
  unit?: string;
  percentage_change?: number | string;
  description?: string;
}

/**
 * POST /api/impact
 * Computes household CO2 & PM2.5 metrics and synthesizes an AI impact report.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
    const selectedHabitIds = Array.isArray(body.habitIds)
      ? body.habitIds.slice(0, 20).map((id) => sanitizeInput(String(id))).filter(Boolean)
      : [];
    const selectedActionIds = Array.isArray(body.actionIds)
      ? body.actionIds.slice(0, 20).map((id) => sanitizeInput(String(id))).filter(Boolean)
      : [];

    const metrics = calculateImpactMetrics(selectedHabitIds, selectedActionIds);

    const habitLabels = HABITS.filter((h) => selectedHabitIds.includes(h.id)).map((h) => h.label);
    const actionLabels = PROPOSED_ACTIONS.filter((a) => selectedActionIds.includes(a.id)).map(
      (a) => a.label
    );

    const fallbackSummary =
      `### 🌿 AI Impact Summary\n\n` +
      `- **Health Impact:** Your selected actions decrease peak indoor PM2.5 exposure by **${metrics.avgPm25Reduction}%**, reducing respiratory inflammation risk.\n` +
      `- **Carbon Abatement:** Preventing **${metrics.totalCo2Saved} kg of CO₂/month** equals planting ~${Math.max(1, Math.round(metrics.totalCo2Saved / 20))} urban trees every month.\n` +
      `- **Financial & Resilience Score:** Estimated net monthly savings of **$${metrics.totalCostSaved}** with a household score of **${metrics.healthScore}/100**.`;

    let summary = fallbackSummary;

    if (habitLabels.length > 0 || actionLabels.length > 0) {
      try {
        const timeoutPromise = new Promise<string>((_, reject) =>
          setTimeout(() => reject(new Error('Impact analysis timeout')), IMPACT_TIMEOUT_MS)
        );
        const rawJson = await Promise.race([
          generateImpactAnalysis({
            currentHabits: habitLabels,
            proposedChanges: actionLabels,
          }),
          timeoutPromise,
        ]);

        const cleaned = rawJson.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed: unknown = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const lines = (parsed as ParsedImpactItem[])
            .slice(0, 4)
            .map(
              (item) =>
                `- **${item.category || 'Impact'}**: ${item.description || ''} (${item.percentage_change ?? ''}% shift)`
            )
            .join('\n');
          if (lines.trim()) {
            summary = `### 🌿 GenAI Impact Analysis\n\n${lines}`;
          }
        }
      } catch (aiErr: unknown) {
        console.warn('[API /api/impact] Using deterministic summary:', getErrorMessage(aiErr));
      }
    }

    return NextResponse.json({ metrics, summary });
  } catch (error: unknown) {
    console.error('[API /api/impact] Error:', getErrorMessage(error));
    return NextResponse.json(
      { error: getErrorMessage(error, 'Failed to analyze environmental impact') },
      { status: 500 }
    );
  }
}
