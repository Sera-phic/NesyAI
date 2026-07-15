/**
 * Message Stream Component
 * Displays conversation history with streaming text animation
 */

'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS, ANIMATION } from '@/lib/constants';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface MessageStreamProps {
  messages: Message[];
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        duration: ANIMATION.MESSAGE_FADE_IN / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`max-w-[70%] rounded-2xl px-5 py-3 ${
          message.isStreaming ? 'typing-indicator' : ''
        }`}
        style={{
          background: isUser
            ? COLORS.PRIMARY_ACCENT
            : `${COLORS.PRIMARY_ACCENT}33`,
          color: COLORS.LIGHT_SURFACE,
          backdropFilter: isUser ? 'none' : 'blur(10px)',
          border: isUser ? 'none' : `1px solid ${COLORS.PRIMARY_ACCENT}66`,
        }}
      >
        {/* Message Content */}
        <div className="whitespace-pre-wrap break-words">
          {message.content}
          {message.isStreaming && (
            <motion.span
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="inline-block ml-1"
            >
              ▊
            </motion.span>
          )}
        </div>
        
        {/* Timestamp */}
        <div
          className="text-xs mt-1 opacity-60"
          style={{ color: COLORS.SECONDARY_TEXT }}
        >
          {message.timestamp.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default function MessageStream({ messages }: MessageStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);
  
  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 pt-4 pb-32"
      style={{
        scrollbarWidth: 'thin',
        scrollbarColor: `${COLORS.PRIMARY_ACCENT} transparent`,
      }}
    >
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center min-h-[50vh] text-center"
            >
              <div
                className="text-6xl mb-4"
                style={{ color: COLORS.PRIMARY_ACCENT }}
              >
                💬
              </div>
              <h2
                className="text-2xl font-semibold mb-2"
                style={{ color: COLORS.LIGHT_SURFACE }}
              >
                Start a conversation
              </h2>
              <p style={{ color: COLORS.SECONDARY_TEXT }}>
                Type a message below to begin chatting with NeSy
              </p>
            </motion.div>
          ) : (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
