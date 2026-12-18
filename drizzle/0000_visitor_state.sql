CREATE TABLE IF NOT EXISTS visitor_state (
  visitor_id TEXT NOT NULL,
  item_key TEXT NOT NULL,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (visitor_id, item_key)
);
