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
