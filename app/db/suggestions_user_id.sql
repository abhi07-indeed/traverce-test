-- Run this in the Supabase SQL Editor to link suggestions to next_auth.users.

ALTER TABLE features.suggestions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES next_auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS suggestions_user_id_idx
  ON features.suggestions (user_id);
