CREATE TABLE client_preferences (
    client_id  TEXT PRIMARY KEY,
    theme      TEXT NOT NULL CHECK (theme IN ('light', 'dark', 'system')),
    language   TEXT NOT NULL,
    settings   JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
