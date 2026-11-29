// ============================================================================
// BreatheSafe - Daily Smog-Adaptive Routine Options & Defaults
// ============================================================================

import type { RoutineActivity } from '@/types';

export interface RoutinePreferenceOption {
  id: string;
  label: string;
}

export const ROUTINE_PREFERENCE_OPTIONS: readonly RoutinePreferenceOption[] = [
  { id: 'children', label: 'Young children or toddlers in home' },
  { id: 'elderly_asthma', label: 'Elderly or individuals with asthma/allergies' },
  { id: 'wfh', label: 'Work from home / remote setup' },
  { id: 'transit_commute', label: 'Rely on daily public or road transit' },
  { id: 'workout_habit', label: 'Daily physical exercise or workout routine' },
  { id: 'home_cooking', label: 'Cook multiple hot meals daily indoors' },
];

export const DEFAULT_DAILY_ROUTINE: readonly RoutineActivity[] = [
  {
    time: '06:30 - 07:30',
    activity: 'Indoor Yoga & Breathing Exercise',
    location: 'indoor',
    emission_level: 'low',
    alternative: 'Avoid morning outdoor jogging during winter thermal inversion peaks',
    impact_note:
      'Protects alveolar tissue from early morning PM2.5 concentrations trapped near ground level.',
  },
  {
    time: '08:15 - 09:00',
    activity: 'Clean Commute via Metro / Electric Bus with N95 Mask',
    location: 'outdoor',
    emission_level: 'low',
    alternative: 'Carpool or request remote morning hours if AQI exceeds 250',
    impact_note:
      'Cuts 3.2 kg of CO2 and 18g of NOx compared to single-occupant petrol cars while shielding airways.',
  },
  {
    time: '12:30 - 13:30',
    activity: 'Midday Sunlight Break in Filtered Courtyard',
    location: 'indoor',
    emission_level: 'low',
    alternative: 'Stay in an office atrium if outdoor AQI exceeds Unhealthy levels',
    impact_note:
      'Maintains circadian rhythm and Vitamin D without particulate overload during midday dispersion.',
  },
  {
    time: '17:30 - 18:30',
    activity: 'Return Commute Avoiding Major Traffic Intersections',
    location: 'outdoor',
    emission_level: 'low',
    alternative: 'Travel slightly off-peak to minimize stationary tailpipe fumes',
    impact_note:
      'Reduces direct inhalation of toxic volatile organic compounds and black carbon plumes.',
  },
  {
    time: '19:30 - 20:30',
    activity: 'Low-Emission Induction Cooking with Range Hood Active',
    location: 'indoor',
    emission_level: 'low',
    alternative: 'Use induction stove or covered steaming rather than open-flame frying',
    impact_note:
      'Cuts indoor PM2.5 spikes by up to 70%, preventing overnight particulate accumulation.',
  },
  {
    time: '21:30 - 22:30',
    activity: 'Bedroom Pre-Filtration & Door Gap Sealing',
    location: 'indoor',
    emission_level: 'low',
    alternative: 'Run HEPA purifier on whisper mode with doors and windows latched',
    impact_note:
      'Protects cardiovascular recovery and ensures deep sleep is undisturbed by winter smog.',
  },
];
