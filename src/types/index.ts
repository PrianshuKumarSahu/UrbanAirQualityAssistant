// ============================================================================
// BreatheSafe - Core TypeScript Type Definitions
// ============================================================================

/** Daily forecast data point for AQI / PM2.5 */
export interface ForecastDay {
  day: string;
  avg: number;
  max?: number;
  min?: number;
  aqi?: number;
}

/** Pollutant measurements returned by WAQI or normalized fallback */
export interface PollutantValues {
  pm25?: number;
  pm10?: number;
  o3?: number;
  no2?: number;
  so2?: number;
  co?: number;
  [key: string]: number | undefined;
}

/** Raw IAQI pollutant entry shape from WAQI */
export interface IaqiEntry {
  v: number;
}

/** Standardized AQI data returned from /api/aqi and WAQI helpers */
export interface AqiData {
  aqi: number;
  station: { name: string; geo: [number, number] };
  city?: { name: string; geo?: [number, number]; url?: string; location?: string };
  dominentpol: string;
  dominantPol?: string;
  pollutants?: PollutantValues;
  iaqi: Record<string, IaqiEntry>;
  time: { s: string; tz: string; iso?: string };
  forecast?:
    | ForecastDay[]
    | {
        daily?: Record<string, ForecastDay[]>;
      };
  raw?: Record<string, unknown>;
}

/** Semantic badge variant mapped from AQI severity */
export type AqiBadgeVariant =
  | 'good'
  | 'moderate'
  | 'unhealthy'
  | 'veryUnhealthy'
  | 'hazardous';

/** Categorized AQI level with display metadata */
export interface AqiLevel {
  level: string;
  color: string;
  bgColor: string;
  textColor: string;
  description: string;
  healthImplication: string;
  icon: string;
}

/** Authenticated user profile stored in Supabase */
export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  location: string;
  has_children: boolean;
  has_elderly: boolean;
  has_respiratory_issues: boolean;
  lifestyle: 'sedentary' | 'moderate' | 'active';
  created_at: string;
}

/** Local session user representation used across Navbar and Auth UI */
export interface SessionUser {
  name: string;
  email: string;
}

/** A single message in the AI chat conversation */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

/** Context payload passed to /api/chat */
export interface ChatContext {
  location?: string;
  aqi?: number;
  pollutants?: PollutantValues;
}

/** A generated daily routine plan tied to AQI conditions */
export interface DailyRoutine {
  id: string;
  user_id: string;
  title: string;
  activities: RoutineActivity[];
  aqi_range: string;
  created_at: string;
}

/** An individual activity within a daily routine */
export interface RoutineActivity {
  time: string;
  activity: string;
  location: 'indoor' | 'outdoor';
  emission_level: 'low' | 'medium' | 'high';
  alternative?: string;
  impact_note: string;
}

/** Quantified environmental impact metric for lifestyle changes */
export interface ImpactMetric {
  category: string;
  current_value: number;
  improved_value: number;
  unit: string;
  percentage_change: number;
  description: string;
}

/** An actionable indoor air quality improvement hack */
export interface IndoorHack {
  id: string;
  title: string;
  description: string;
  category: 'ventilation' | 'purification' | 'plants' | 'habits' | 'monitoring';
  difficulty: 'easy' | 'medium' | 'hard';
  cost: 'free' | 'low' | 'medium';
  effectiveness: number;
  icon: string;
}
