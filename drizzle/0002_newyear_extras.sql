ALTER TABLE newyear_parity_bunches ADD COLUMN reported INTEGER NOT NULL DEFAULT 0 CHECK (reported IN (0, 1));
--> statement-breakpoint
CREATE TABLE newyear_parity_recaps (
  id TEXT PRIMARY KEY,
  creator_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  variant INTEGER NOT NULL CHECK (variant IN (0, 1)),
  reported INTEGER NOT NULL DEFAULT 0 CHECK (reported IN (0, 1)),
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE newyear_parity_recap_owner_links (
  recap_id TEXT NOT NULL REFERENCES newyear_parity_recaps(id) ON DELETE CASCADE,
  link_hash TEXT NOT NULL,
  PRIMARY KEY (recap_id, link_hash)
);
--> statement-breakpoint
CREATE TABLE newyear_parity_recap_owner_claims (
  recap_id TEXT NOT NULL REFERENCES newyear_parity_recaps(id) ON DELETE CASCADE,
  actor_hash TEXT NOT NULL,
  PRIMARY KEY (recap_id, actor_hash)
);
--> statement-breakpoint
CREATE TABLE newyear_parity_memos (
  id TEXT PRIMARY KEY,
  recap_id TEXT NOT NULL REFERENCES newyear_parity_recaps(id) ON DELETE CASCADE,
  actor_hash TEXT NOT NULL,
  word TEXT NOT NULL,
  author TEXT NOT NULL,
  moment TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  linked INTEGER NOT NULL DEFAULT 0 CHECK (linked IN (0, 1)),
  UNIQUE (recap_id, actor_hash)
);
--> statement-breakpoint
CREATE INDEX newyear_parity_memos_order ON newyear_parity_memos(recap_id, linked, created_at DESC, id);
