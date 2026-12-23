CREATE TABLE IF NOT EXISTS assets (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Mod', 'Resource Pack', 'Map', 'Other')),
  description TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '',
  symbol TEXT NOT NULL DEFAULT '◇',
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  object_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS assets_created_at ON assets(created_at);
