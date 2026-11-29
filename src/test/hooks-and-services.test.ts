import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { generateDynamicCleanAirGuidance } from '@/lib/clean-air-advisor';
import {
  clearDemoSession,
  DEMO_ACCOUNT,
  getDemoSession,
  setDemoSession,
} from '@/lib/auth-session';
import { useAqi } from '@/hooks/useAqi';
import { useChat } from '@/hooks/useChat';

describe('Clean-Air Advisor, Auth Session & Custom Hooks', () => {
  describe('generateDynamicCleanAirGuidance', () => {
    it('tailors responses across smog, exercise, plant, indoor, and commute topics', () => {
      expect(
        generateDynamicCleanAirGuidance('How is the AQI in my area?', {
          location: 'Delhi',
          aqi: 260,
        })
      ).toContain('Severe winter pollution episode');

      expect(
        generateDynamicCleanAirGuidance('Is it safe to jog outside?', {
          location: 'Delhi',
          aqi: 190,
        })
      ).toContain('Shift All High-Intensity Workouts Indoors');

      expect(
        generateDynamicCleanAirGuidance('Best indoor plants for air', {})
      ).toContain('Snake Plant');

      expect(
        generateDynamicCleanAirGuidance('Indoor purifier hacks', {})
      ).toContain('Corsi-Rosenthal');

      expect(
        generateDynamicCleanAirGuidance('Low-emission commute options', {})
      ).toContain('Cabin Recirculation Mode');

      expect(
        generateDynamicCleanAirGuidance('General seasonal tips', {
          location: 'Mumbai',
          aqi: 110,
        })
      ).toContain('Mumbai');
    });
  });

  describe('Demo Auth Session Persistence', () => {
    beforeEach(() => {
      clearDemoSession();
    });

    it('persists, reads, and clears demo family credentials cleanly', () => {
      expect(getDemoSession()).toBeNull();
      setDemoSession();
      const session = getDemoSession();
      expect(session?.email).toBe(DEMO_ACCOUNT.email);
      expect(session?.name).toBe(DEMO_ACCOUNT.name);

      clearDemoSession();
      expect(getDemoSession()).toBeNull();
    });
  });

  describe('useAqi hook', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
      global.fetch = originalFetch;
    });

    it('fetches AQI telemetry and falls back safely on network error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
      const { result } = renderHook(() => useAqi({ city: 'Jaipur' }));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
        expect(result.current.data).not.toBeNull();
      });

      expect(result.current.data?.station.name).toBe('Jaipur Monitoring Station');
    });
  });

  describe('useChat hook', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
      global.fetch = originalFetch;
    });

    it('appends user prompt, processes response, and clears conversation', async () => {
      global.fetch = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Keep windows sealed from 6am-10am.' }), {
          status: 200,
        })
      );

      const { result } = renderHook(() => useChat({ aqi: 210, location: 'Delhi' }));

      await act(async () => {
        await result.current.sendMessage('When should I open windows?');
      });

      expect(result.current.messages.length).toBe(2);
      expect(result.current.messages[0].role).toBe('user');
      expect(result.current.messages[1].role).toBe('assistant');
      expect(result.current.messages[1].content).toContain('6am-10am');

      act(() => {
        result.current.clearMessages();
      });
      expect(result.current.messages).toHaveLength(0);
    });
  });
});
