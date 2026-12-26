-- ==============================================================================
-- Migration: Create Isolated Cricket Poll Tables (Shared Supabase Project)
--
-- IMPORTANT:
-- - Does NOT modify, rename, alter, or drop any CinePoll object.
-- - All new tables and functions strictly use the `cricket_` prefix.
-- - Seeds ONLY `jntu-cricket-2027`.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.cricket_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  poll_status TEXT NOT NULL DEFAULT 'open' CHECK (poll_status IN ('open', 'closed')),
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  results_visibility TEXT NOT NULL DEFAULT 'after_vote'
    CHECK (results_visibility IN ('after_vote', 'always_hidden', 'public')),
  require_token BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cricket_polls_slug_format CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  )
);

INSERT INTO public.cricket_polls (
  slug,
  title,
  poll_status,
  results_visibility,
  require_token
)
VALUES (
  'jntu-cricket-2027',
  'JNTU Manthani Cricket Series Poll',
  'open',
  'after_vote',
  TRUE
)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.cricket_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.cricket_polls(id) ON DELETE CASCADE,
  roll_number TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  token_used BOOLEAN NOT NULL DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cricket_students_poll_roll_unique UNIQUE (poll_id, roll_number),
  CONSTRAINT cricket_students_roll_number_format CHECK (
    roll_number ~ '^(24|25|26)VD(1|5)A(66|05|01|03|25|02)(0[1-9]|[1-6][0-9]|7[01])$'
  ),
  CONSTRAINT cricket_students_token_hash_format CHECK (
    token_hash ~ '^[0-9a-f]{64}$'
  )
);

CREATE INDEX IF NOT EXISTS idx_cricket_students_poll_used
  ON public.cricket_students (poll_id, token_used);

CREATE TABLE IF NOT EXISTS public.cricket_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.cricket_polls(id) ON DELETE CASCADE,
  roll_number TEXT NOT NULL,
  choice TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cricket_votes_poll_roll_unique UNIQUE (poll_id, roll_number),
  CONSTRAINT cricket_votes_student_fk
    FOREIGN KEY (poll_id, roll_number)
    REFERENCES public.cricket_students(poll_id, roll_number)
    ON DELETE RESTRICT,
  CONSTRAINT cricket_votes_roll_number_format CHECK (
    roll_number ~ '^(24|25|26)VD(1|5)A(66|05|01|03|25|02)(0[1-9]|[1-6][0-9]|7[01])$'
  ),
  CONSTRAINT cricket_votes_choice_allowed CHECK (choice IN ('YES', 'NO'))
);

CREATE INDEX IF NOT EXISTS idx_cricket_votes_poll_choice
  ON public.cricket_votes (poll_id, choice);
CREATE INDEX IF NOT EXISTS idx_cricket_votes_poll_created_at
  ON public.cricket_votes (poll_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.cricket_cast_vote(
  p_poll_slug TEXT,
  p_roll_number TEXT,
  p_token_hash TEXT,
  p_choice TEXT
)
RETURNS TABLE (
  outcome TEXT,
  recorded_choice TEXT,
  voted_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_poll public.cricket_polls%ROWTYPE;
  v_student public.cricket_students%ROWTYPE;
  v_existing public.cricket_votes%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  IF p_choice NOT IN ('YES', 'NO') THEN
    RETURN QUERY SELECT 'INVALID_CHOICE'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  SELECT * INTO v_poll
  FROM public.cricket_polls
  WHERE slug = p_poll_slug;

  IF NOT FOUND THEN
    RETURN QUERY SELECT 'POLL_NOT_FOUND'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF v_poll.poll_status <> 'open' THEN
    RETURN QUERY SELECT 'POLL_CLOSED'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF v_poll.start_time IS NOT NULL AND v_now < v_poll.start_time THEN
    RETURN QUERY SELECT 'POLL_NOT_STARTED'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF v_poll.end_time IS NOT NULL AND v_now > v_poll.end_time THEN
    RETURN QUERY SELECT 'POLL_CLOSED'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  SELECT * INTO v_student
  FROM public.cricket_students
  WHERE poll_id = v_poll.id
    AND roll_number = p_roll_number
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT 'STUDENT_NOT_FOUND'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  SELECT * INTO v_existing
  FROM public.cricket_votes
  WHERE poll_id = v_poll.id
    AND roll_number = p_roll_number;

  IF FOUND THEN
    RETURN QUERY SELECT 'ALREADY_VOTED'::TEXT, v_existing.choice, v_existing.created_at;
    RETURN;
  END IF;

  IF v_student.token_used THEN
    RETURN QUERY SELECT 'TOKEN_USED'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF v_poll.require_token THEN
    IF p_token_hash IS NULL OR p_token_hash <> v_student.token_hash THEN
      RETURN QUERY SELECT 'INVALID_TOKEN'::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
      RETURN;
    END IF;
  END IF;

  UPDATE public.cricket_students
  SET token_used = TRUE, used_at = v_now
  WHERE id = v_student.id;

  INSERT INTO public.cricket_votes (poll_id, roll_number, choice, created_at)
  VALUES (v_poll.id, p_roll_number, p_choice, v_now);

  RETURN QUERY SELECT 'RECORDED'::TEXT, p_choice, v_now;
EXCEPTION
  WHEN unique_violation THEN
    SELECT * INTO v_existing
    FROM public.cricket_votes
    WHERE poll_id = v_poll.id
      AND roll_number = p_roll_number;
    RETURN QUERY SELECT 'ALREADY_VOTED'::TEXT, v_existing.choice, v_existing.created_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.cricket_get_vote_counts(
  p_poll_slug TEXT
)
RETURNS TABLE (choice TEXT, vote_count BIGINT)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.choice AS choice, COUNT(v.id)::BIGINT AS vote_count
  FROM (
    VALUES ('YES'::TEXT), ('NO'::TEXT)
  ) AS c(choice)
  LEFT JOIN public.cricket_polls p
    ON p.slug = p_poll_slug
  LEFT JOIN public.cricket_votes v
    ON v.poll_id = p.id
   AND v.choice = c.choice
  GROUP BY c.choice;
$$;

ALTER TABLE public.cricket_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cricket_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cricket_votes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.cricket_polls FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.cricket_students FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.cricket_votes FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.cricket_polls TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.cricket_students TO service_role;
GRANT SELECT, INSERT ON TABLE public.cricket_votes TO service_role;

REVOKE ALL ON FUNCTION public.cricket_cast_vote(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cricket_get_vote_counts(TEXT) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.cricket_cast_vote(TEXT, TEXT, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.cricket_get_vote_counts(TEXT) TO service_role;
