/**
 * Database Types
 * Generated from PostgreSQL schema
 */

export interface User {
  id: string;
  email: string;
  password_hash: string | null;
  full_name: string | null;
  avatar_url: string | null;
  disclaimer_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WellnessScore {
  id: string;
  user_id: string;
  score: number; // 0-1
  summary: string | null;
  contributing_signals: ContributingSignals | null;
  model_version: string;
  rule_version: string;
  created_at: string;
}

export interface ContributingSignals {
  neural_signals: {
    text_emotion?: Record<string, number>;
    voice_emotion?: Record<string, number>;
    pitch?: number;
    tone?: string;
  };
  rule_outputs: {
    phq9_rules?: Record<string, any>;
    dsm_rules?: Record<string, any>;
  };
  fusion_decision: {
    final_score: number;
    confidence: number;
    reasoning: string;
  };
}

export interface ScoreCorrection {
  id: string;
  wellness_score_id: string;
  user_id: string;
  original_score: number;
  corrected_score: number;
  user_note: string | null;
  created_at: string;
}

export interface AITask {
  id: string;
  user_id: string;
  task_text: string;
  assigned_at: string;
  completed_at: string | null;
  reflection_note: string | null;
  conversation_context: Record<string, any> | null;
}

export interface Todo {
  id: string;
  user_id: string;
  text: string;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
}

export interface DiaryEntry {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Therapist {
  id: string;
  user_id: string | null;
  email: string;
  full_name: string;
  bio: string | null;
  specialties: string[];
  photo_url: string | null;
  hourly_rate: number;
  commission_rate: number;
  tier: string;
  is_available: boolean;
  rating: number;
  total_sessions: number;
  created_at: string;
}

export interface TherapistAvailability {
  id: string;
  therapist_id: string;
  day_of_week: number; // 0-6
  start_time: string; // HH:MM:SS
  end_time: string;
  is_active: boolean;
}

export interface Session {
  id: string;
  user_id: string;
  therapist_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  total_amount: number;
  platform_fee: number;
  therapist_payout: number;
  payment_intent_id: string | null;
  payment_status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  created_at: string;
}

export interface TherapistMessage {
  id: string;
  session_id: string;
  sender_id: string;
  sender_type: 'user' | 'therapist';
  content: string;
  created_at: string;
  read_at: string | null;
}

export interface Conversation {
  id: string;
  user_id: string;
  started_at: string;
  last_message_at: string;
}

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  voice_url: string | null;
  emotion_analysis: EmotionAnalysis | null;
  created_at: string;
}

export interface EmotionAnalysis {
  text_sentiment?: {
    label: string;
    score: number;
    emotions?: Record<string, number>;
  };
  voice_emotion?: {
    joy?: number;
    sadness?: number;
    anger?: number;
    fear?: number;
    surprise?: number;
    [key: string]: number | undefined;
  };
  pitch?: number;
  tone?: string;
}

export interface CrisisFlag {
  id: string;
  user_id: string;
  conversation_message_id: string | null;
  severity_level: 'low' | 'medium' | 'high' | 'critical';
  confidence_score: number; // 0-1
  keyword_hits: KeywordHits | null;
  ml_output: MLOutput | null;
  rule_output: RuleOutput | null;
  fusion_result: FusionResult | null;
  model_version: string;
  rule_version: string;
  review_status: 'pending' | 'reviewed' | 'dismissed';
  reviewed_by: string | null;
  reviewed_at: string | null;
  action_taken: 'therapist_offered' | 'resources_shown' | 'dismissed' | 'user_declined' | null;
  created_at: string;
}

export interface KeywordHits {
  keywords: string[];
  patterns: string[];
  contexts: string[];
}

export interface MLOutput {
  severity: string;
  confidence: number;
  raw_scores: Record<string, number>;
}

export interface RuleOutput {
  triggered_rules: string[];
  persistence_score: number;
  contradiction_detected: boolean;
  confidence_adjustment: number;
}

export interface FusionResult {
  final_severity: string;
  final_confidence: number;
  reasoning: string;
  layer_weights: {
    keyword: number;
    ml: number;
    symbolic: number;
  };
}

// ---------------------------------------------------------------------------
// Analytics (mood check-ins)
// ---------------------------------------------------------------------------

export interface MoodCheckin {
  id: string;
  user_id: string;
  mood: number; // 1-5
  energy: number | null; // 1-5
  note: string | null;
  checkin_date: string; // YYYY-MM-DD (user's local day)
  created_at: string;
  updated_at: string;
}

/** One point on the mood trend chart. */
export interface MoodTrendPoint {
  date: string; // YYYY-MM-DD
  mood: number | null; // null = no check-in that day (rendered as a gap)
  energy: number | null;
}

/** One bar on the activity chart. */
export interface ActivityPoint {
  date: string; // YYYY-MM-DD
  messages: number; // user messages sent to the AI that day
}

// ---------------------------------------------------------------------------
// AI wellness analysis (per-day predictions from conversations)
// ---------------------------------------------------------------------------

export type RiskLevel = 'mild' | 'moderate' | 'elevated';

export interface RiskSignal {
  level: RiskLevel;
  /** Short quote/paraphrase of what in the conversation triggered this. */
  evidence: string;
}

/** Structured output of the LLM analyzer, stored in contributing_signals.llm_analysis */
export interface LLMWellnessAnalysis {
  /** One of WELLNESS.MENTAL_STATES */
  mental_state_label: string;
  /** Detected emotions, each 0-1 (e.g. { anxiety: 0.7, hope: 0.2 }) */
  emotions: Record<string, number>;
  /** 0-1 */
  stress_level: number;
  risk_signals: {
    burnout: RiskSignal | null;
    low_mood_persistence: RiskSignal | null;
  };
  /** Why the AI made this prediction (user-facing). */
  explanation: string;
  /** Neutral summary of what the day's conversation was about. */
  day_summary: string;
  message_count: number;
  /** 0-1 — the model's own confidence in this assessment. */
  confidence: number;
}

/** A user correction to an AI prediction (score_corrections row, client shape). */
export interface WellnessCorrection {
  id: string;
  corrected_score: number; // 0-1
  user_note: string | null;
  created_at: string;
}

/** One analyzed day in the wellness series. */
export interface WellnessSeriesPoint {
  scoreId: string;
  date: string; // YYYY-MM-DD (analysis_date)
  score: number; // 0-1
  summary: string | null;
  analysis: LLMWellnessAnalysis | null;
  correction: WellnessCorrection | null;
}

/** Payload returned by GET /api/analytics/wellness. */
export interface WellnessSeries {
  rangeDays: number;
  points: WellnessSeriesPoint[]; // analyzed days only, ascending by date
  /** Days with chat activity that have not been analyzed yet. */
  pendingDays: number;
  averageScore: number | null; // 0-1
  bestDay: { date: string; score: number } | null;
  daysAnalyzed: number;
  chatSessions: number;
}

/** Payload returned by GET /api/analytics/summary. */
export interface AnalyticsSummary {
  rangeDays: number;
  /** Average mood in range, null if no check-ins. */
  averageMood: number | null;
  /** averageMood minus previous period's average; null if either is missing. */
  moodDelta: number | null;
  /** Consecutive days checked in, ending today or yesterday. */
  currentStreak: number;
  totalCheckins: number;
  /** Count of check-ins per mood level 1-5 (index 0 = mood 1). */
  moodDistribution: [number, number, number, number, number];
  /** Daily series across the range (includes gap days). */
  moodTrend: MoodTrendPoint[];
  /** Daily user-message counts across the range. */
  activity: ActivityPoint[];
  /** Chat sessions (conversations with activity) in range. */
  chatSessions: number;
}
