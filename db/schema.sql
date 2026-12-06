-- REFOPPS database schema (PostgreSQL / Neon). Safe to run more than once.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone         TEXT,
  role          TEXT NOT NULL DEFAULT 'seeker' CHECK (role IN ('seeker','partner','admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partners (
  user_id      INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  org_name     TEXT NOT NULL,
  website      TEXT,
  description  TEXT,
  verified     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS opportunities (
  id            SERIAL PRIMARY KEY,
  partner_id    INTEGER REFERENCES partners(user_id) ON DELETE CASCADE,
  created_by    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  type          TEXT NOT NULL CHECK (type IN ('scholarship','bootcamp','internship','job')),
  title         TEXT NOT NULL,
  organization  TEXT NOT NULL,
  description   TEXT NOT NULL,
  requirements  TEXT,
  benefits      TEXT,
  location      TEXT,
  mode          TEXT NOT NULL DEFAULT 'onsite' CHECK (mode IN ('onsite','remote','hybrid')),
  deadline      DATE,
  apply_url     TEXT,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','closed','rejected')),
  featured      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_opps_status_type ON opportunities(status, type);
CREATE INDEX IF NOT EXISTS idx_opps_partner ON opportunities(partner_id);

CREATE TABLE IF NOT EXISTS applications (
  id             SERIAL PRIMARY KEY,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phone          TEXT,
  cv_url         TEXT,
  cover_note     TEXT,
  status         TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','reviewing','shortlisted','accepted','rejected')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (opportunity_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_apps_user ON applications(user_id);
