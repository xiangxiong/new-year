CREATE TABLE IF NOT EXISTS boards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  timezone TEXT NOT NULL,
  opens_at INTEGER NOT NULL,
  owner_hash TEXT NOT NULL,
  resolutions_json TEXT NOT NULL DEFAULT '[]',
  reported INTEGER NOT NULL DEFAULT 0 CHECK (reported IN (0, 1))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS wishes (
  board_id TEXT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  kind TEXT NOT NULL CHECK (kind IN ('luck', 'love')),
  author TEXT NOT NULL,
  message TEXT NOT NULL,
  delete_hash TEXT NOT NULL,
  PRIMARY KEY (board_id, month)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS comments_created_at ON comments(created_at DESC, id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS comments_parent_id ON comments(parent_id, created_at, id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  email TEXT,
  created_at INTEGER NOT NULL,
  receipt_hash TEXT NOT NULL,
  reply TEXT
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS support_created_at ON support_tickets(created_at DESC, id);
