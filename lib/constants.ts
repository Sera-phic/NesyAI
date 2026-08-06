/**
 * Global Constants
 * All hardcoded values should be defined here (DRY principle)
 */

// Color Palette (locked - do not modify)
export const COLORS = {
  BACKGROUND_DARK: '#0F1E33',
  PRIMARY_ACCENT: '#3B5A80',
  LIGHT_SURFACE: '#DCE9F5',
  CALM_POSITIVE: '#7FB69E',
  LIGHT_MODE_BG: '#F4F1EA',
  PRIMARY_TEXT: '#2A2E35',
  SECONDARY_TEXT: '#8B95A5',
  WARM_ACCENT: '#D9A566', // Use sparingly - achievements/streaks only
} as const;

// Model Versions
export const MODEL_VERSIONS = {
  WHISPER: 'tiny',
  TEXT_EMOTION: 'distilbert-base-uncased-emotion-v1',
  CRISIS_CLASSIFIER: 'distilbert-crisis-v1',
  RULE_ENGINE: 'phq9-dsm-v1',
} as const;

// Crisis Detection Thresholds
export const CRISIS_THRESHOLDS = {
  AUTO_FLAG: 0.75, // High confidence - show therapist recommendation
  REVIEW_QUEUE: 0.50, // Medium confidence - send to manual review
  NO_ACTION: 0.50, // Below this - no action taken
} as const;

// Session Defaults
export const SESSION_DEFAULTS = {
  DURATION_MINUTES: 60,
  COMMISSION_RATE: 0.20, // 20%
} as const;

// Pagination
export const PAGINATION = {
  DIARY_ENTRIES_PER_PAGE: 10,
  MESSAGES_PER_PAGE: 50,
  THERAPISTS_PER_PAGE: 12,
  WELLNESS_SCORES_LIMIT: 30, // Last 30 days for graph
} as const;

// File Upload Limits
export const FILE_LIMITS = {
  MAX_VOICE_RECORDING_MB: 10,
  MAX_AVATAR_SIZE_MB: 5,
  ALLOWED_AUDIO_FORMATS: ['audio/webm', 'audio/wav', 'audio/mp3', 'audio/mpeg'],
  ALLOWED_IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

// Animation Durations (milliseconds)
export const ANIMATION = {
  AVATAR_TRANSITION: 800,
  MESSAGE_FADE_IN: 300,
  MODAL_SLIDE_IN: 400,
  SKELETON_PULSE: 1500,
} as const;

// Crisis Resources
export const CRISIS_RESOURCES = {
  US_SUICIDE_LIFELINE: {
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    description: '24/7 support for people in crisis',
  },
  US_CRISIS_TEXT: {
    name: 'Crisis Text Line',
    text: 'HELLO to 741741',
    description: 'Text-based crisis support',
  },
  EMERGENCY: {
    name: 'Emergency Services',
    phone: '911',
    description: 'For immediate life-threatening emergencies',
  },
} as const;

// Disclaimer Text
export const DISCLAIMER_TEXT = `NesyAI provides wellness support and is not a substitute for professional medical advice, diagnosis, or treatment. If you are experiencing a mental health crisis or emergency, please call 988 (Suicide & Crisis Lifeline) or 911 immediately.` as const;

// Avatar States
export const AVATAR_STATES = {
  POSITION: {
    CENTER: 'center',
    TOP_RIGHT: 'top-right',
  },
  ANIMATION: {
    IDLE: 'idle',
    SPEAKING: 'speaking',
  },
} as const;

// Therapist Specialties (standardized tags)
export const THERAPIST_SPECIALTIES = [
  'anxiety',
  'depression',
  'stress',
  'burnout',
  'trauma',
  'grief',
  'relationships',
  'work-life-balance',
  'student-stress',
  'academic-pressure',
  'social-anxiety',
  'mood-disorders',
  'anger-management',
  'self-esteem',
  'life-transitions',
] as const;

// API Endpoints (relative paths)
export const API_ENDPOINTS = {
  CONVERSATION: '/api/conversation',
  CONVERSATION_STREAM: '/api/conversation/stream',
  VOICE_TRANSCRIBE: '/api/voice/transcribe',
  VOICE_ANALYZE: '/api/voice/analyze',
  WELLNESS_SCORES: '/api/wellness/scores',
  AI_TASKS: '/api/tasks',
  TODOS: '/api/todos',
  DIARY: '/api/diary',
  THERAPISTS: '/api/therapists',
  THERAPIST_MATCH: '/api/therapists/match',
  SESSIONS: '/api/sessions',
  ADMIN_CRISIS_REVIEW: '/api/admin/crisis-review',
  ANALYTICS_CHECKIN: '/api/analytics/checkin',
  ANALYTICS_SUMMARY: '/api/analytics/summary',
  ANALYTICS_WELLNESS: '/api/analytics/wellness',
  ANALYTICS_GENERATE: '/api/analytics/generate',
  ANALYTICS_FEEDBACK: '/api/analytics/feedback',
  JOURNAL: '/api/journal',
} as const;

// Journal (private diary entries)
export const JOURNAL = {
  ENTRY_MAX_LENGTH: 10000,
} as const;

// AI wellness analysis (per-day predictions from conversations)
export const WELLNESS = {
  // Fixed vocabulary the analyzer must pick from (ordered best → hardest)
  MENTAL_STATES: [
    'thriving',
    'balanced',
    'coping',
    'stressed',
    'struggling',
  ],
  // Human-facing labels for risk signal keys — deliberately non-diagnostic
  RISK_SIGNAL_LABELS: {
    burnout: 'Burnout signals',
    low_mood_persistence: 'Persistent low-mood signals',
  },
  RISK_LEVELS: ['mild', 'moderate', 'elevated'],
  // Days analyzed per POST /api/analytics/generate call
  GENERATE_BATCH_SIZE: 10,
  // How far back we ever look for unanalyzed days
  LOOKBACK_DAYS: 90,
  // Max transcript characters sent to the analyzer per day
  MAX_TRANSCRIPT_CHARS: 12000,
  MODEL_VERSION: 'gemini-2.5-flash/wellness-v1',
  RULE_VERSION: 'llm-only-v0',
  FEEDBACK_NOTE_MAX_LENGTH: 500,
  DISCLAIMER:
    'AI-generated reflections of your conversations — wellness support, not medical diagnosis.',
  PANEL_DISCLAIMER:
    'An automated reflection of your conversations — not a clinical assessment.',
} as const;

// Analytics (mood check-ins dashboard)
export const ANALYTICS = {
  // 1-5 mood scale — index by (mood - 1)
  MOOD_SCALE: [
    { value: 1, label: 'Very low', emoji: '😞' },
    { value: 2, label: 'Low', emoji: '🙁' },
    { value: 3, label: 'Okay', emoji: '😐' },
    { value: 4, label: 'Good', emoji: '🙂' },
    { value: 5, label: 'Great', emoji: '😄' },
  ],
  RANGE_OPTIONS: [
    { days: 7, label: '7d' },
    { days: 30, label: '30d' },
    { days: 90, label: '90d' },
  ],
  DEFAULT_RANGE_DAYS: 30,
  NOTE_MAX_LENGTH: 500,
  DISCLAIMER:
    'Reflects your self-reported check-ins — wellness support, not medical diagnosis.',
} as const;
