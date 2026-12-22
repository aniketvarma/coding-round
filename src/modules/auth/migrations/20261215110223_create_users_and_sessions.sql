

-- migrate:up

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuidv7(),
    -- Google's permanent id for the person. Logins find the user by this, never by email.
    google_sub TEXT NOT NULL UNIQUE,
    -- Not unique: an account's email can change, and companies hand old addresses to new hires.
    email TEXT NOT NULL,
    -- Google doesn't always send a name.
    name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- No updated_at: a session is only ever created and deleted, never changed.
CREATE TABLE sessions (
    -- SHA-256 of the cookie's token, so a leaked copy of this table can't log anyone in.
    -- The check makes Postgres refuse a raw token if a bug ever tries to store one.
    token_hash TEXT PRIMARY KEY
        CONSTRAINT sessions_token_hash_format CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    -- Deleting a user logs them out everywhere.
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- No default: the app sets it from the same 30-day constant as the cookie, so the two can't drift apart.
    expires_at TIMESTAMPTZ NOT NULL
);

-- migrate:down

DROP TABLE sessions;
DROP TABLE users;