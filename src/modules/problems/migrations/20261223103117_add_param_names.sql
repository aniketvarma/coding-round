-- migrate:up

-- The function's parameter names, in order, so a failing test can be shown as `nums = [3,2,4], target = 6`
-- instead of a bare array. Existing rows get an empty list and the seed fills in every problem's names; the
-- default then goes, so a problem added from now on has to list them.
ALTER TABLE problems ADD COLUMN param_names TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE problems ALTER COLUMN param_names DROP DEFAULT;

-- migrate:down

ALTER TABLE problems DROP COLUMN param_names;
