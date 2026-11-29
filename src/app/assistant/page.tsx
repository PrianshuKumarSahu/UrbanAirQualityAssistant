'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Sun,
  Leaf,
  Bike,
  Wind,
  Activity,
  MapPin,
} from 'lucide-react';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatInput } from '@/components/chat/ChatInput';
import { useChat } from '@/hooks/useChat';
import { useAqi } from '@/hooks/useAqi';
import { useGeolocation } from '@/hooks/useGeolocation';
import type { ChatMessage as ChatMessageType } from '@/types';

const quickActions = [
  { label: 'What should I do today?', icon: Sun },
  { label: 'Indoor air quality tips', icon: Leaf },
  { label: 'Is it safe to exercise outside?', icon: Bike },
  { label: 'Low-emission commute options', icon: Wind },
  { label: 'Best indoor plants for air', icon: Sparkles },
];

/**
 * Conversational GenAI Clean-Air Assistant page enriched with real-time local AQI context.
 */
export default function AssistantPage() {
  const { coords } = useGeolocation();
  const [cityOverride, setCityOverride] = useState<string>('');
  const { data: aqiData } = useAqi({
    city: cityOverride || (!coords ? 'Delhi' : undefined),
    lat: !cityOverride && coords ? coords.lat : undefined,
    lng: !cityOverride && coords ? coords.lng : undefined,
  });

  const { messages, sendMessage, isLoading } = useChat({
    aqi: aqiData?.aqi,
    location: aqiData?.station?.name || cityOverride || 'Delhi',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [welcomeTime, setWelcomeTime] = useState<Date>(() => new Date());

  useEffect(() => {
    setWelcomeTime(new Date());
  }, []);

  const welcomeMessage: ChatMessageType = useMemo(
    () => ({
      id: 'welcome',
      role: 'assistant',
      content:
        "Hi! I'm BreatheSafe AI, your personal air quality advisor. I can help you with personalized health advice, indoor air tips, low-emission routines, and understanding your local air quality. What would you like to know?",
      timestamp: welcomeTime,
    }),
    [welcomeTime]
  );

  const allMessages = [welcomeMessage, ...messages];

  /* scroll to bottom on new message */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleQuickAction = useCallback(
    (label: string) => {
      sendMessage(label);
    },
    [sendMessage]
  );

  return (
    <div className="flex h-screen pt-16">
      {/* Sidebar (desktop only) */}
      <aside
        className="hidden lg:flex flex-col w-72 border-r border-white/[0.06] p-4 gap-2 shrink-0"
        aria-label="Assistant quick prompts and live AQI context"
      >
        <h2 className="font-display text-sm font-semibold text-white/50 uppercase tracking-wider px-2 mb-2">
          Quick Actions
        </h2>
        {quickActions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => handleQuickAction(a.label)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm text-white/70 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            <a.icon className="w-4 h-4 text-brand-400 shrink-0" aria-hidden="true" />
            {a.label}
          </button>
        ))}

        {/* Optional quick city switcher */}
        <div className="mt-4 px-2">
          <label
            htmlFor="assistant-city-select"
            className="block text-[11px] text-white/45 uppercase tracking-wider mb-1.5"
          >
            Context Location
          </label>
          <div className="relative">
            <MapPin
              className="w-3.5 h-3.5 text-brand-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="assistant-city-select"
              type="text"
              value={cityOverride}
              onChange={(e) => setCityOverride(e.target.value)}
              placeholder={coords ? 'Using GPS location' : 'Delhi (change city...)'}
              aria-label="Override context city for AI guidance"
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white/[0.04] border border-white/10 text-white placeholder:text-white/40 focus:border-brand-500/60 outline-none"
            />
          </div>
        </div>

        {/* AQI context panel */}
        {aqiData && (
          <div className="mt-auto glass-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-brand-400" aria-hidden="true" />
              <span className="text-xs text-white/50 uppercase tracking-wider">
                Current AQI
              </span>
            </div>
            <div className="text-3xl font-display font-bold text-brand-400">
              {aqiData.aqi}
            </div>
            <span className="text-xs text-white/60 block truncate">
              {aqiData.station?.name ?? 'Delhi'}
            </span>
          </div>
        )}
      </aside>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile quick actions */}
        <div
          className="lg:hidden flex gap-2 p-3 overflow-x-auto border-b border-white/[0.06] scrollbar-hide"
          role="group"
          aria-label="Quick question suggestions"
        >
          {quickActions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => handleQuickAction(a.label)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs text-white/70 whitespace-nowrap hover:text-white transition-colors shrink-0"
            >
              <a.icon className="w-3 h-3 text-brand-400" aria-hidden="true" />
              {a.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          ref={chatContainerRef}
          role="log"
          aria-live="polite"
          aria-label="AI assistant conversation"
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4"
        >
          <AnimatePresence initial={false}>
            {allMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ChatMessage message={msg} />
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-white/50 text-sm pl-10"
              role="status"
              aria-label="Assistant is generating a response"
            >
              <div className="flex gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce animation-delay-200" />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce animation-delay-400" />
              </div>
              Thinking…
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-white/[0.06] p-4">
          <ChatInput onSend={(msg) => sendMessage(msg)} isLoading={isLoading} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
}
