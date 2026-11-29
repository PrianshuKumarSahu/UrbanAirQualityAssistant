'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Sun,
  Leaf,
  Bike,
  Wind,
  Activity,
  MessageCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatInput } from '@/components/chat/ChatInput';
import { useChat } from '@/hooks/useChat';
import { useAqi } from '@/hooks/useAqi';

const quickActions = [
  { label: 'What should I do today?', icon: Sun },
  { label: 'Indoor air quality tips', icon: Leaf },
  { label: 'Is it safe to exercise outside?', icon: Bike },
  { label: 'Low-emission commute options', icon: Wind },
  { label: 'Best indoor plants for air', icon: Sparkles },
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant' as const,
  content:
    "Hi! I'm BreatheSafe AI, your personal air quality advisor. I can help you with personalized health advice, indoor air tips, low-emission routines, and understanding your local air quality. What would you like to know?",
  timestamp: new Date(),
};

export default function AssistantPage() {
  const { data: aqiData } = useAqi({ city: 'Delhi' });
  const { messages, sendMessage, isLoading } = useChat({
    aqi: aqiData?.aqi,
    location: aqiData?.station?.name || 'Delhi',
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const allMessages = [WELCOME_MESSAGE, ...messages];

  /* scroll to bottom on new message */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleQuickAction = useCallback(
    (label: string) => {
      sendMessage(label);
    },
    [sendMessage],
  );

  return (
    <div className="flex h-screen pt-16">
      {/* Sidebar (desktop only) */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-white/[0.06] p-4 gap-2 shrink-0">
        <h3 className="font-display text-sm font-semibold text-white/40 uppercase tracking-wider px-2 mb-2">
          Quick Actions
        </h3>
        {quickActions.map((a) => (
          <button
            key={a.label}
            onClick={() => handleQuickAction(a.label)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm text-white/60 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            <a.icon className="w-4 h-4 text-brand-400 shrink-0" />
            {a.label}
          </button>
        ))}

        {/* AQI context panel */}
        {aqiData && (
          <div className="mt-auto glass-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-brand-400" />
              <span className="text-xs text-white/40 uppercase tracking-wider">Current AQI</span>
            </div>
            <div className="text-3xl font-display font-bold text-brand-400">{aqiData.aqi}</div>
            <span className="text-xs text-white/50">{aqiData?.station?.name ?? 'Delhi'}</span>
          </div>
        )}
      </aside>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile quick actions */}
        <div className="lg:hidden flex gap-2 p-3 overflow-x-auto border-b border-white/[0.06] scrollbar-hide">
          {quickActions.map((a) => (
            <button
              key={a.label}
              onClick={() => handleQuickAction(a.label)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs text-white/60 whitespace-nowrap hover:text-white transition-colors shrink-0"
            >
              <a.icon className="w-3 h-3 text-brand-400" />
              {a.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          ref={chatContainerRef}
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
              className="flex items-center gap-2 text-white/40 text-sm pl-10"
            >
              <div className="flex gap-1">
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
          <ChatInput
            onSend={(msg) => sendMessage(msg)}
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
