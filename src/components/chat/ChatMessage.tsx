'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import type { ChatMessage as ChatMessageType } from '@/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ChatMessageProps {
  message: ChatMessageType;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [formattedTime, setFormattedTime] = useState<string>('');

  useEffect(() => {
    if (message.timestamp) {
      setFormattedTime(
        new Date(message.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }
  }, [message.timestamp]);

  return (
    <motion.article
      aria-label={isUser ? 'Your message' : 'BreatheSafe AI response'}
      className={cn('group flex gap-3 max-w-[85%]', isUser ? 'ml-auto flex-row-reverse' : '')}
      initial={{ opacity: 0, x: isUser ? 24 : -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', damping: 22, stiffness: 260 }}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex shrink-0 items-center justify-center h-8 w-8 rounded-full',
          isUser ? 'bg-brand-500/20' : 'bg-white/[0.08]',
        )}
        aria-hidden="true"
      >
        {isUser ? (
          <User size={16} className="text-brand-400" />
        ) : (
          <Sparkles size={16} className="text-brand-300" />
        )}
      </div>

      {/* Bubble */}
      <div className="relative">
        <div
          className={cn(
            'px-4 py-3 text-sm leading-relaxed',
            isUser
              ? 'bg-brand-500 text-white rounded-2xl rounded-br-sm'
              : 'bg-white/5 text-white/90 border border-white/[0.08] rounded-2xl rounded-bl-sm',
          )}
        >
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-white prose-a:text-brand-400">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Timestamp on hover */}
        {formattedTime && (
          <span
            suppressHydrationWarning
            className={cn(
              'absolute -bottom-5 text-[10px] text-white/50 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap',
              isUser ? 'right-0' : 'left-0',
            )}
          >
            {formattedTime}
          </span>
        )}
      </div>
    </motion.article>
  );
}

export default ChatMessage;
