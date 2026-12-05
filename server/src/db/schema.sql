CREATE TABLE IF NOT EXISTS accounts (
  id text PRIMARY KEY, role text NOT NULL CHECK (role IN ('applicant','executive','interviewer')),
  email text NOT NULL, password_hash text, profile jsonb NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS accounts_email ON accounts (lower(email));
CREATE TABLE IF NOT EXISTS rooms (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE IF NOT EXISTS campaigns (
  id text PRIMARY KEY, draft jsonb NOT NULL, published jsonb,
  settings jsonb NOT NULL, setup jsonb NOT NULL, schedule jsonb NOT NULL,
  published_results_at text, demo_now timestamptz,
  next_application integer NOT NULL, next_notification integer NOT NULL
);
CREATE TABLE IF NOT EXISTS positions (
  campaign_id text REFERENCES campaigns ON DELETE CASCADE, id text NOT NULL,
  PRIMARY KEY(campaign_id,id)
);
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY, campaign_id text NOT NULL, user_id text NOT NULL REFERENCES accounts,
  position_id text NOT NULL, submitted_at timestamptz NOT NULL, form jsonb NOT NULL,
  FOREIGN KEY(campaign_id,position_id) REFERENCES positions(campaign_id,id)
);
CREATE INDEX IF NOT EXISTS applications_owner_time ON applications(user_id,submitted_at,id);
CREATE TABLE IF NOT EXISTS cv_files (
  application_id text PRIMARY KEY REFERENCES applications ON DELETE CASCADE,
  storage_key text NOT NULL UNIQUE, display_name text NOT NULL, size_bytes integer NOT NULL
);
CREATE TABLE IF NOT EXISTS screening (
  application_id text PRIMARY KEY REFERENCES applications ON DELETE CASCADE,
  status text NOT NULL, decided_at text, internal_note text NOT NULL, message text
);
CREATE TABLE IF NOT EXISTS draft_assignments (
  application_id text PRIMARY KEY REFERENCES applications ON DELETE CASCADE,
  start_time text NOT NULL, interviewer_id text NOT NULL REFERENCES accounts, room_id text NOT NULL REFERENCES rooms
);
CREATE TABLE IF NOT EXISTS interviews (
  application_id text PRIMARY KEY REFERENCES applications ON DELETE CASCADE,
  interviewer_id text NOT NULL REFERENCES accounts, room_id text NOT NULL REFERENCES rooms, details jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS assessments (
  application_id text PRIMARY KEY REFERENCES interviews ON DELETE CASCADE, details jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS decisions (
  application_id text PRIMARY KEY REFERENCES applications ON DELETE CASCADE, decision text NOT NULL, decided_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
  id text PRIMARY KEY, application_id text NOT NULL REFERENCES applications ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES accounts, details jsonb NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS applications_once ON applications(campaign_id,user_id,position_id);
CREATE UNIQUE INDEX IF NOT EXISTS notifications_once ON notifications(application_id,user_id,(details->>'type'));
