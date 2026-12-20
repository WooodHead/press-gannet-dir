CREATE TABLE IF NOT EXISTS budget_presets (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  seat_count INTEGER NOT NULL DEFAULT 5,
  record_count INTEGER NOT NULL DEFAULT 5000,
  api_calls_k INTEGER NOT NULL DEFAULT 500,
  bandwidth_gb INTEGER NOT NULL DEFAULT 100,
  locale_count INTEGER NOT NULL DEFAULT 2,
  billing_cycle TEXT NOT NULL DEFAULT 'annual',
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_presets_account_updated ON budget_presets(account_id, updated_at DESC);
