-- migrate:up

-- Declared in the order the problem list shows them: Postgres sorts enum values in declaration order,
-- so ORDER BY topic gives that order for free.
CREATE TYPE topic AS ENUM (
    'arrays_hashing',
    'two_pointers',
    'sliding_window',
    'stack',
    'binary_search',
    'intervals',
    'greedy',
    'dp_1d',
    'dp_2d',
    'graphs',
    'backtracking',
    'heap',
    'math_bits'
);

-- Rows that already exist need some value; the seed then sets each problem's real topic. The default goes
-- straight away, so every problem added from now on has to name its topic.
ALTER TABLE problems ADD COLUMN topic topic NOT NULL DEFAULT 'arrays_hashing';
ALTER TABLE problems ALTER COLUMN topic DROP DEFAULT;

-- migrate:down

ALTER TABLE problems DROP COLUMN topic;
DROP TYPE topic;
