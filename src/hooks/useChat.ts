'use client';

// ============================================================================
// BreatheSafe - useChat Hook
// ============================================================================
// Manages an AI chat conversation with streaming response support.
// ============================================================================

import { useState, useCallback, useRef } from 'react';
import type { ChatMessage } from '@/types';

interface UseChatOptions {
  /** Current AQI value to include as context. */
  aqi?: number;
  /** Current location name for context. */
  location?: string;
}

interface UseChatReturn {
  messages: ChatMessage[];
  sendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
  clearMessages: () => void;
}

/**
 * React hook that manages an AI chat conversation.
 * Sends messages to /api/chat and streams the assistant's response.
 */
export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const { aqi, location } = options;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Abort controller for in-flight requests
  const abortRef = useRef<AbortController | null>(null);

  /**
   * Sends a user message and streams the AI response.
   */
  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      // Cancel any in-flight request
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      // Append user message
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      // Prepare the assistant message placeholder
      const assistantId = `assistant-${Date.now()}`;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: content.trim(),
            context: { aqi, location },
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Chat request failed (${response.status})`);
        }

        // If the response is streamed, read incrementally
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (reader) {
          let accumulated = '';

          // Add empty assistant message to fill incrementally
          const assistantMessage: ChatMessage = {
            id: assistantId,
            role: 'assistant',
            content: '',
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            accumulated += decoder.decode(value, { stream: true });

            // Update the assistant message content
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantId
                  ? { ...msg, content: accumulated }
                  : msg
              )
            );
          }
        } else {
          // Fallback: non-streamed response
          const json = await response.json();
          const assistantMessage: ChatMessage = {
            id: assistantId,
            role: 'assistant',
            content: json.message || json.content || '',
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;

        const errorMessage: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content:
            '⚠️ Sorry, I encountered an error processing your request. Please try again.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        console.error('[useChat] Error:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [aqi, location, isLoading]
  );

  /**
   * Clears the entire conversation history.
   */
  const clearMessages = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
  }, []);

  return { messages, sendMessage, isLoading, clearMessages };
}
