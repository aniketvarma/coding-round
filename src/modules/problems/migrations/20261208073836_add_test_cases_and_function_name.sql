-- migrate:up

-- The harness pastes this name into generated code, so only a plain identifier is allowed.
ALTER TABLE problems
    ADD COLUMN function_name TEXT NOT NULL
        CONSTRAINT problems_function_name_format CHECK (function_name ~ '^[A-Za-z_][A-Za-z0-9_]*$');

-- Hidden tests: like reference_solution, no API read ever selects from this table.
CREATE TABLE problem_test_cases (
    problem_id INT NOT NULL REFERENCES problems (id) ON DELETE CASCADE,
    -- Judging stops at the first failure, so this order decides which failure the user sees.
    position INT NOT NULL
        CONSTRAINT problem_test_cases_position_positive CHECK (position >= 1),
    -- The function's arguments in call order, as JSON, so one row serves every language.
    args JSONB NOT NULL
        CONSTRAINT problem_test_cases_args_array CHECK (jsonb_typeof(args) = 'array'),
    expected JSONB NOT NULL,
    PRIMARY KEY (problem_id, position)
);

-- migrate:down

DROP TABLE problem_test_cases;
ALTER TABLE problems DROP COLUMN function_name;

