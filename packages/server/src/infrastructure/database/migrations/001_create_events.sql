-- Migration 001: Create events table
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS events (
  id          TEXT    NOT NULL PRIMARY KEY,
  title       TEXT    NOT NULL,
  description TEXT    NOT NULL DEFAULT '',
  start_at    TEXT    NOT NULL,   -- ISO-8601 stored as TEXT (SQLite has no DATE type)
  end_at      TEXT    NOT NULL,
  location    TEXT    NOT NULL DEFAULT '',
  recurrence  TEXT    NOT NULL DEFAULT 'none'
                      CHECK (recurrence IN ('none','daily','weekly','monthly','yearly')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Index to speed up date-range queries
CREATE INDEX IF NOT EXISTS idx_events_start_at ON events (start_at);
CREATE INDEX IF NOT EXISTS idx_events_end_at   ON events (end_at);
