/**
 * Chat Input Component
 * Bottom-fixed input bar with text input, mic, file upload, and send buttons.
 * Controlled: text value + onChange live in the parent so voice transcripts
 * can be injected into the box before sending.
 */

'use client';

import { useRef, useEffect, KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { COLORS } from '@/lib/constants';
import { Mic, Square, Paperclip, Send } from 'lucide-react';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSendMessage: (message: string) => void;
  onVoiceToggle?: () => void;
  isRecording?: boolean;
  isTranscribing?: boolean;
  onFileUpload?: (file: File) => void;
  disabled?: boolean;
}

export default function ChatInput({
  value,
  onChange,
  onSendMessage,
  onVoiceToggle,
  isRecording = false,
  isTranscribing = false,
  onFileUpload,
  disabled = false,
}: ChatInputProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep the textarea height in sync when the value changes externally
  // (e.g. a voice transcript is injected).
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 150)}px`;
    }
  }, [value]);

  const handleSend = () => {
    if (value.trim() && !disabled) {
      onSendMessage(value.trim());
      onChange('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);

    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileUpload) {
      onFileUpload(file);
    }
  };

  const placeholder = isRecording
    ? 'Listening… click the mic again to stop'
    : isTranscribing
    ? 'Transcribing your voice…'
    : 'Type your message... (Shift+Enter for new line)';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 pb-6 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl border shadow-2xl overflow-hidden"
          style={{
            background: `${COLORS.PRIMARY_ACCENT}33`,
            borderColor: isRecording ? '#ff6b6b99' : `${COLORS.PRIMARY_ACCENT}66`,
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Input Area */}
          <div className="flex items-end gap-2 p-4">
            {/* File Upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="flex-shrink-0 p-2 rounded-lg transition-all hover:bg-white/10 disabled:opacity-50"
              style={{ color: COLORS.SECONDARY_TEXT }}
              title="Upload file"
            >
              <Paperclip size={20} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept="image/*,audio/*,.pdf,.doc,.docx"
            />

            {/* Text Input */}
            <textarea
              ref={inputRef}
              value={value}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              disabled={disabled || isTranscribing}
              placeholder={placeholder}
              className="flex-1 bg-transparent resize-none outline-none min-h-[24px] max-h-[150px] py-2"
              style={{
                color: COLORS.LIGHT_SURFACE,
                scrollbarWidth: 'thin',
                scrollbarColor: `${COLORS.PRIMARY_ACCENT} transparent`,
              }}
              rows={1}
            />

            {/* Voice Button (toggle: start / stop recording) */}
            <button
              type="button"
              onClick={onVoiceToggle}
              disabled={disabled || isTranscribing}
              className="flex-shrink-0 p-2 rounded-lg transition-all hover:bg-white/10 disabled:opacity-50"
              style={{
                color: isRecording ? '#ff6b6b' : COLORS.SECONDARY_TEXT,
                background: isRecording ? '#ff6b6b22' : 'transparent',
              }}
              title={isRecording ? 'Stop recording' : 'Voice input'}
            >
              {isRecording ? (
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="inline-flex"
                >
                  <Square size={20} fill="#ff6b6b" />
                </motion.span>
              ) : (
                <Mic size={20} />
              )}
            </button>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={disabled || isTranscribing || !value.trim()}
              className="flex-shrink-0 p-2 rounded-lg transition-all hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
              style={{
                background:
                  value.trim() && !disabled ? COLORS.CALM_POSITIVE : COLORS.SECONDARY_TEXT,
                color: COLORS.BACKGROUND_DARK,
              }}
              title="Send message"
            >
              <Send size={20} />
            </button>
          </div>

          {/* Character Count (optional) */}
          {value.length > 500 && (
            <div
              className="px-4 pb-2 text-xs text-right"
              style={{
                color: value.length > 1000 ? '#ff6b6b' : COLORS.SECONDARY_TEXT,
              }}
            >
              {value.length} / 2000
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
