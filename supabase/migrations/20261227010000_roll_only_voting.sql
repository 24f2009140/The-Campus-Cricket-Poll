-- ==============================================================================
-- Migration: Enable Roll-Number-Only Voting (Match CinePoll Flow)
--
-- IMPORTANT:
-- - Does NOT modify any CinePoll object.
-- - Strictly alters ONLY cricket_polls / cricket_votes.
-- - Keeps UNIQUE(poll_id, roll_number) so duplicate votes are impossible.
-- ==============================================================================

ALTER TABLE public.cricket_polls
  ALTER COLUMN require_token SET DEFAULT FALSE;

UPDATE public.cricket_polls
SET require_token = FALSE,
    updated_at = NOW()
WHERE slug = 'jntu-cricket-2027';

-- Allow any valid JNTUH Manthani roll number to vote without pre-importing into cricket_students
ALTER TABLE public.cricket_votes
  DROP CONSTRAINT IF EXISTS cricket_votes_student_fk;
