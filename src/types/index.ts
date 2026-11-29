// ============================================================================
// BreatheSafe - Core TypeScript Type Definitions
// ============================================================================

/** Raw AQI data returned from the WAQI API */
export interface AqiData {
  aqi: number;
  station: { name: string; geo: [number, number] };
  dominentpol: string;
  iaqi: Record<string, { v: number }>;
  time: { s: string; tz: string };
  forecast?: {
    daily: Record<
      string,
      Array<{ avg: number; day: string; max: number; min: number }>
    >;
  };
}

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

/** A single message in the AI chat conversation */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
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
