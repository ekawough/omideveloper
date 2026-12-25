CREATE TABLE subscribers (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE clicks (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  spot TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, page, spot)
);
