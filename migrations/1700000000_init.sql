-- Demand smoke-test schema: track page views and email signups

CREATE TABLE IF NOT EXISTS page_views (
  id          SERIAL PRIMARY KEY,
  viewed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_signups (
  id          SERIAL PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT,
  zip         TEXT,
  signed_up_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
