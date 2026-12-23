-- migrate:up

-- The first test the code didn't pass, copied in when the submission is judged: its position, its input with
-- parameter names, the expected answer, and what the code returned and printed. A copy rather than a pointer to
-- problem_test_cases, so a later edit to a problem's tests can't change what an old result shows.
-- NULL when every test passed, or when the code didn't compile and no test ran.
ALTER TABLE submissions
    ADD COLUMN failed_test JSONB
        CONSTRAINT submissions_failed_test_object CHECK (jsonb_typeof(failed_test) = 'object');

-- migrate:down

ALTER TABLE submissions DROP COLUMN failed_test;
