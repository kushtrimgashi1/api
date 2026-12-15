CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  visitor_id TEXT NOT NULL,
  visit_id TEXT NOT NULL,
  path TEXT NOT NULL,
  referrer_host TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT 'Unknown',
  device TEXT NOT NULL DEFAULT 'Other',
  browser TEXT NOT NULL DEFAULT 'Other',
  operating_system TEXT NOT NULL DEFAULT 'Other'
);

CREATE INDEX IF NOT EXISTS analytics_events_created_at
  ON analytics_events (created_at);
CREATE INDEX IF NOT EXISTS analytics_events_visitor_created
  ON analytics_events (visitor_id, created_at);
CREATE INDEX IF NOT EXISTS analytics_events_visit_created
  ON analytics_events (visit_id, created_at);
CREATE INDEX IF NOT EXISTS analytics_events_path_created
  ON analytics_events (path, created_at);
