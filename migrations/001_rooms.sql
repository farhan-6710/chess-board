CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL,
  creator_token_hash TEXT NOT NULL,
  guest_token_hash TEXT,
  creator_color TEXT NOT NULL CHECK (creator_color IN ('white', 'black')),
  game JSONB NOT NULL,
  draw_offered_by TEXT CHECK (draw_offered_by IN ('white', 'black')),
  rematch_requested_by TEXT CHECK (rematch_requested_by IN ('white', 'black')),
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX rooms_updated_at_idx ON rooms (updated_at);
