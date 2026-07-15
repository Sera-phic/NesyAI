-- NesyAI Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends auth if using Supabase, or standalone)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255), -- null if OAuth only
  full_name VARCHAR(255),
  avatar_url TEXT,
  disclaimer_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Mental stability tracking
CREATE TABLE wellness_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  score DECIMAL(3,2) CHECK (score >= 0 AND score <= 1) NOT NULL,
  summary TEXT,
  contributing_signals JSONB,
  model_version VARCHAR(50) NOT NULL,
  rule_version VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_wellness_scores_user_date ON wellness_scores(user_id, created_at DESC);

-- User corrections for model calibration
CREATE TABLE score_corrections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wellness_score_id UUID REFERENCES wellness_scores(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  original_score DECIMAL(3,2) NOT NULL,
  corrected_score DECIMAL(3,2) NOT NULL,
  user_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_score_corrections_user ON score_corrections(user_id, created_at DESC);

-- AI-assigned tasks
CREATE TABLE ai_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  task_text TEXT NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  reflection_note TEXT,
  conversation_context JSONB,
  CONSTRAINT check_completed_at CHECK (completed_at IS NULL OR completed_at >= assigned_at)
);

CREATE INDEX idx_ai_tasks_user_assigned ON ai_tasks(user_id, assigned_at DESC);

-- User-managed to-do list
CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_todos_user_created ON todos(user_id, created_at DESC);

-- Private diary entries
CREATE TABLE diary_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_diary_entries_user_created ON diary_entries(user_id, created_at DESC);

-- Therapists
CREATE TABLE therapists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE, -- therapist is also a user
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  bio TEXT,
  specialties TEXT[] DEFAULT '{}',
  photo_url TEXT,
  hourly_rate DECIMAL(10,2) NOT NULL,
  commission_rate DECIMAL(3,2) DEFAULT 0.20 CHECK (commission_rate >= 0 AND commission_rate <= 1),
  tier VARCHAR(50) DEFAULT 'standard',
  is_available BOOLEAN DEFAULT TRUE,
  rating DECIMAL(3,2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
  total_sessions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_therapists_available_specialties ON therapists(is_available, specialties);
CREATE INDEX idx_therapists_rating ON therapists(rating DESC);

-- Therapist availability slots
CREATE TABLE therapist_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE NOT NULL,
  day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  CONSTRAINT check_time_range CHECK (end_time > start_time)
);

CREATE INDEX idx_therapist_availability_therapist_day ON therapist_availability(therapist_id, day_of_week);

-- Booked sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60 CHECK (duration_minutes > 0),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  total_amount DECIMAL(10,2) NOT NULL,
  platform_fee DECIMAL(10,2) NOT NULL,
  therapist_payout DECIMAL(10,2) NOT NULL,
  payment_intent_id VARCHAR(255),
  payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'succeeded', 'failed', 'refunded')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_scheduled_future CHECK (scheduled_at >= created_at)
);

CREATE INDEX idx_sessions_user_scheduled ON sessions(user_id, scheduled_at DESC);
CREATE INDEX idx_sessions_therapist_scheduled ON sessions(therapist_id, scheduled_at DESC);
CREATE INDEX idx_sessions_status ON sessions(status, scheduled_at);

-- Chat messages (user-therapist)
CREATE TABLE therapist_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES users(id) NOT NULL,
  sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'therapist')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

CREATE INDEX idx_therapist_messages_session_created ON therapist_messages(session_id, created_at ASC);
CREATE INDEX idx_therapist_messages_unread ON therapist_messages(session_id, read_at) WHERE read_at IS NULL;

-- Conversation history (user-NeSy AI)
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_user_last_message ON conversations(user_id, last_message_at DESC);

CREATE TABLE conversation_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  voice_url TEXT,
  emotion_analysis JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversation_messages_conversation_created ON conversation_messages(conversation_id, created_at ASC);

-- Crisis detection logs
CREATE TABLE crisis_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  conversation_message_id UUID REFERENCES conversation_messages(id) ON DELETE SET NULL,
  severity_level VARCHAR(20) NOT NULL CHECK (severity_level IN ('low', 'medium', 'high', 'critical')),
  confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1) NOT NULL,
  keyword_hits JSONB,
  ml_output JSONB,
  rule_output JSONB,
  fusion_result JSONB,
  model_version VARCHAR(50) NOT NULL,
  rule_version VARCHAR(50) NOT NULL,
  review_status VARCHAR(20) DEFAULT 'pending' CHECK (review_status IN ('pending', 'reviewed', 'dismissed')),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  action_taken VARCHAR(50) CHECK (action_taken IN ('therapist_offered', 'resources_shown', 'dismissed', 'user_declined')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_crisis_flags_user_created ON crisis_flags(user_id, created_at DESC);
CREATE INDEX idx_crisis_flags_review_status ON crisis_flags(review_status, severity_level) WHERE review_status = 'pending';

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diary_entries_updated_at BEFORE UPDATE ON diary_entries
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update last_message_at on conversations when new message added
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
   UPDATE conversations 
   SET last_message_at = NEW.created_at 
   WHERE id = NEW.conversation_id;
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_conversation_last_message_trigger
AFTER INSERT ON conversation_messages
FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message();
