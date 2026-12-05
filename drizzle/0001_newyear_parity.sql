CREATE TABLE newyear_parity_bunches (
  id TEXT PRIMARY KEY,
  creator_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  resolutions_json TEXT NOT NULL,
  variant INTEGER NOT NULL CHECK (variant BETWEEN 0 AND 3),
  timezone TEXT NOT NULL,
  opens_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE newyear_parity_owner_links (
  bunch_id TEXT NOT NULL REFERENCES newyear_parity_bunches(id) ON DELETE CASCADE,
  link_hash TEXT NOT NULL,
  PRIMARY KEY (bunch_id, link_hash)
);
--> statement-breakpoint
CREATE TABLE newyear_parity_owner_claims (
  bunch_id TEXT NOT NULL REFERENCES newyear_parity_bunches(id) ON DELETE CASCADE,
  actor_hash TEXT NOT NULL,
  PRIMARY KEY (bunch_id, actor_hash)
);
--> statement-breakpoint
CREATE TABLE newyear_parity_grapes (
  id TEXT PRIMARY KEY,
  bunch_id TEXT NOT NULL REFERENCES newyear_parity_bunches(id) ON DELETE CASCADE,
  actor_hash TEXT NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 0 AND 11),
  kind TEXT NOT NULL CHECK (kind IN ('luck', 'love')),
  author TEXT NOT NULL,
  wish TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  linked INTEGER NOT NULL DEFAULT 0 CHECK (linked IN (0, 1)),
  UNIQUE (bunch_id, actor_hash)
);
--> statement-breakpoint
CREATE INDEX newyear_parity_grapes_order ON newyear_parity_grapes(bunch_id, linked, created_at, id);
