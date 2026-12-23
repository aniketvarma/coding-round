-- migrate:up

-- The problem list's solved marks and the editor's saved code read one user's accepted rows, and nothing else
-- uses user_id. Only accepted rows go in, so the index stays small however many failed attempts pile up.
-- created_at DESC puts each language's newest accepted code first, ready for DISTINCT ON.
CREATE INDEX submissions_accepted_user_problem_idx
    ON submissions (user_id, problem_id, language, created_at DESC)
    WHERE verdict = 'accepted';

-- migrate:down

DROP INDEX submissions_accepted_user_problem_idx;
