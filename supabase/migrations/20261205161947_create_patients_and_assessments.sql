/*
# Create patients and risk_assessments tables

1. New Tables
- `patients`: doctor dashboard roster. Stores name, age, gender, bp, sugar, smoking,
  sleep_hours, exercise, diet, city, score. Risk reasons are computed in the app
  from these inputs using the shared scoring logic.
- `risk_assessments`: every risk check submitted from the "Check My Risk" page
  (anonymous, no user accounts). Same input columns plus score and created_at.

2. Security
- Enable RLS on both tables.
- This app has no sign-in, so policies target `anon, authenticated` and the data
  is intentionally shared/public (demo roster + anonymous check-ins).
- Grant SELECT/INSERT only (no UPDATE/DELETE needed by the app).

3. Notes
- Three demo patients (Priya 72 High, Rahul 45 Medium, Ananya 22 Low) are seeded
  with explicit fixed UUIDs so re-running is idempotent via ON CONFLICT DO NOTHING.
*/

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  age integer NOT NULL,
  gender text NOT NULL,
  bp text NOT NULL,
  sugar text NOT NULL,
  smoking boolean NOT NULL DEFAULT false,
  sleep_hours numeric NOT NULL,
  exercise text NOT NULL,
  diet text NOT NULL,
  city text NOT NULL,
  score integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS risk_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  age integer NOT NULL,
  gender text NOT NULL,
  bp text NOT NULL,
  sugar text NOT NULL,
  smoking boolean NOT NULL DEFAULT false,
  sleep_hours numeric NOT NULL,
  exercise text NOT NULL,
  diet text NOT NULL,
  city text NOT NULL DEFAULT '',
  score integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON patients TO anon, authenticated;
GRANT SELECT, INSERT ON risk_assessments TO anon, authenticated;

DROP POLICY IF EXISTS "Public can view patients" ON patients;
CREATE POLICY "Public can view patients"
ON patients FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can add patients" ON patients;
CREATE POLICY "Public can add patients"
ON patients FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can view assessments" ON risk_assessments;
CREATE POLICY "Public can view assessments"
ON risk_assessments FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can add assessments" ON risk_assessments;
CREATE POLICY "Public can add assessments"
ON risk_assessments FOR INSERT
TO anon, authenticated
WITH CHECK (true);

INSERT INTO patients (id, name, age, gender, bp, sugar, smoking, sleep_hours, exercise, diet, city, score) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Priya', 54, 'female', 'high', 'high', false, 5, '0', 'mixed', 'Chennai', 72),
  ('22222222-2222-2222-2222-222222222222', 'Rahul', 41, 'male', 'normal', 'high', true, 7, '1-3', 'junk', 'Bengaluru', 45),
  ('33333333-3333-3333-3333-333333333333', 'Ananya', 29, 'female', 'normal', 'normal', false, 8, '4+', 'home', 'Mumbai', 22)
ON CONFLICT (id) DO NOTHING;
