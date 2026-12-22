-- migrate:up

-- Submissions from before sign-in have no owner. They're local test data, so they go.
DELETE FROM submissions;

ALTER TABLE submissions
    -- Deleting a user deletes their submissions, as it already does their sessions.
    ADD COLUMN user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE;

-- migrate:down

-- Can't bring back the rows the up section deleted.
ALTER TABLE submissions DROP COLUMN user_id;
