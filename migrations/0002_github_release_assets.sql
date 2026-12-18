CREATE TABLE IF NOT EXISTS release_assets (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Mod', 'Resource Pack', 'Map', 'Other')),
  description TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '',
  symbol TEXT NOT NULL DEFAULT '◇',
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  download_url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS release_assets_created_at ON release_assets(created_at);
