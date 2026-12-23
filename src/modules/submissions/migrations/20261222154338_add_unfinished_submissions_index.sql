-- migrate:up

-- The relay looks for unfinished rows every 30 seconds. Only those rows go in, so the index stays
-- tiny while finished submissions pile up, and the relay's query reads only rows it might act on.
CREATE INDEX submissions_unfinished_updated_at_idx
    ON submissions (updated_at)
    WHERE status IN ('queued', 'running');

-- migrate:down

DROP INDEX submissions_unfinished_updated_at_idx;
