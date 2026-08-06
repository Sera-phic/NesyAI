-- Migration 002: wellness analysis
-- Wires the (previously unused) wellness_scores table for per-day AI
-- assessments generated from conversation history.
-- Run manually in the Supabase SQL editor, AFTER 001_mood_checkins.sql.
--
-- wellness_scores was empty and unwired, so altering it is zero-risk.
-- score_corrections is used as-is (no changes) for user feedback.

-- The calendar day this score assesses (one assessment per user per day).
ALTER TABLE wellness_scores
  ADD COLUMN IF NOT EXISTS analysis_date DATE;

-- One assessment per user per day (safe to re-run: guarded by a name check).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_wellness_scores_user_day'
  ) THEN
    ALTER TABLE wellness_scores
      ADD CONSTRAINT uq_wellness_scores_user_day UNIQUE (user_id, analysis_date);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_wellness_scores_user_analysis_date
  ON wellness_scores(user_id, analysis_date DESC);
