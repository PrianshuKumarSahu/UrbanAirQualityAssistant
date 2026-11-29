'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Rotating placeholders
// ---------------------------------------------------------------------------

const PLACEHOLDERS = [
  'Ask about air quality in your area…',
  'What does PM2.5 mean for my health?',
  'Is it safe to jog outside today?',
  'How can I improve indoor air quality?',
  'What are the best air-purifying plants?',
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const MAX_CHARS = 1000;
const MAX_ROWS = 4;

export function ChatInput({
  onSend,
  isLoading = false,
  disabled = false,
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Rotate placeholder text
  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIdx((p) => (p + 1) % PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Auto-resize textarea
  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = 24;
    el.style.height = `${Math.min(el.scrollHeight, lineHeight * MAX_ROWS)}px`;
  }, []);

  useEffect(resize, [value, resize]);

  // Handle send
  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading || disabled) return;
    onSend(trimmed);
    setValue('');
    // Reset height
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [value, isLoading, disabled, onSend]);

  // Handle key events
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const charCount = value.length;
  const isOver = charCount > MAX_CHARS;
  const canSend = value.trim().length > 0 && !isLoading && !disabled && !isOver;

  return (
    <div className="relative bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-2 shadow-lg">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDERS[placeholderIdx]}
          disabled={isLoading || disabled}
          aria-label="Type a message"
          className={cn(
            'flex-1 resize-none bg-transparent text-sm text-white placeholder-white/30 px-3 py-2.5 outline-none',
            'scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent',
            (isLoading || disabled) && 'opacity-50',
          )}
        />

        {/* Send button */}
        <motion.button
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
          whileHover={canSend ? { scale: 1.05 } : undefined}
          whileTap={canSend ? { scale: 0.95 } : undefined}
          className={cn(
            'flex shrink-0 items-center justify-center h-9 w-9 rounded-xl transition-all duration-200',
            canSend
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600'
              : 'bg-white/5 text-white/20 cursor-not-allowed',
          )}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.span
                key="loading"
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0 }}
              >
                <Loader2 size={16} className="animate-spin" />
              </motion.span>
            ) : (
              <motion.span
                key="arrow"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
              >
                <ArrowUp size={16} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Character count */}
      <div className="flex justify-end px-3 pt-0.5">
        <span
          className={cn(
            'text-[10px] tabular-nums transition-colors',
            isOver ? 'text-red-400' : 'text-white/20',
          )}
          aria-live="polite"
        >
          {charCount}/{MAX_CHARS}
        </span>
      </div>

      {/* Loading pulse */}
      {isLoading && (
        <motion.div
          className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand-500/0 via-brand-500 to-brand-500/0 rounded-b-2xl"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default ChatInput;
