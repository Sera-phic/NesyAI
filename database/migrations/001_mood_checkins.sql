-- Migration 001: mood_checkins
-- Daily self-reported mood check-ins powering the Analytics dashboard.
-- Run manually in the Supabase SQL editor (same as schema.sql).
--
-- One row per user per local calendar day — "today's check-in" is an
-- upsert on (user_id, checkin_date), never a duplicate insert.

CREATE TABLE IF NOT EXISTS mood_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  mood SMALLINT NOT NULL CHECK (mood >= 1 AND mood <= 5),   -- 1 = very low … 5 = great
  energy SMALLINT CHECK (energy >= 1 AND energy <= 5),      -- optional
  note TEXT,                                                -- optional short "why"
  checkin_date DATE NOT NULL,                               -- user's local day (sent by client)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_mood_checkins_user_day UNIQUE (user_id, checkin_date)
);

CREATE INDEX IF NOT EXISTS idx_mood_checkins_user_date
  ON mood_checkins(user_id, checkin_date DESC);

-- Keep updated_at fresh on re-check-in (reuses function from schema.sql)
CREATE TRIGGER update_mood_checkins_updated_at BEFORE UPDATE ON mood_checkins
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
