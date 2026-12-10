-- Run once in the Supabase SQL Editor after the Auth.js and feature tables exist.

ALTER TABLE next_auth.users
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'next_auth_users_role_check'
      AND conrelid = 'next_auth.users'::regclass
  ) THEN
    ALTER TABLE next_auth.users
      ADD CONSTRAINT next_auth_users_role_check
      CHECK (role IN ('user', 'admin'));
  END IF;
END;
$$;

-- Auth.js uses the server secret/service role, which bypasses RLS.
-- No browser Supabase Auth policies are needed for these tables.
ALTER TABLE next_auth.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE next_auth.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE next_auth.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE next_auth.verification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE features.suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE features.suggestion_votes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON SCHEMA next_auth, features FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA next_auth FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA next_auth FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA features FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE features.suggestions, features.suggestion_votes
  FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA next_auth, features TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA next_auth TO service_role;
GRANT ALL ON TABLE features.suggestions, features.suggestion_votes TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA next_auth, features TO service_role;
