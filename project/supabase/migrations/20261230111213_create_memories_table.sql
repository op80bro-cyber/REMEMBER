/*
# Create memories table for the REMEMBER app

1. New Tables
- `memories` — one row per saved memory/note the user creates.
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, NOT NULL, defaults to the signed-in user, references auth.users, cascades on delete)
  - `title` (text, NOT NULL) — short memory heading
  - `description` (text, default empty) — longer detail for the memory
  - `category` (text, NOT NULL, default 'Other') — one of: Personal, Work, Ideas, People, Birthdays, Important, Other
  - `memory_date` (date, nullable) — optional day the memory relates to
  - `reminder_at` (timestamptz, nullable) — optional reminder date + time
  - `is_favourite` (boolean, NOT NULL, default false) — user favourited this memory
  - `is_pinned` (boolean, NOT NULL, default false) — user pinned this memory to the top
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

2. Indexes
- Index on `user_id` for fast per-user lookups.
- Index on `(user_id, reminder_at)` for upcoming/overdue reminder queries.

3. Security
- Enable Row Level Security (RLS) on `memories`.
- Grants: SELECT, INSERT, UPDATE, DELETE to `authenticated` only — the app requires sign-in, so anon gets nothing.
- Four separate owner-scoped policies (SELECT / INSERT / UPDATE / DELETE), each limited to `authenticated` and keyed on `auth.uid() = user_id`, so every user can only ever see and change their own memories. Anonymous visitors can never read or write any memory.
- The `user_id` column default `auth.uid()` means the app can insert a memory without sending the owner, and the database fills in the signed-in user safely.
*/

CREATE TABLE IF NOT EXISTS memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Other',
  memory_date date,
  reminder_at timestamptz,
  is_favourite boolean NOT NULL DEFAULT false,
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS memories_user_id_idx ON memories (user_id);
CREATE INDEX IF NOT EXISTS memories_user_reminder_idx ON memories (user_id, reminder_at);

ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON memories TO authenticated;

DROP POLICY IF EXISTS "Users can view own memories" ON memories;
CREATE POLICY "Users can view own memories"
ON memories FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own memories" ON memories;
CREATE POLICY "Users can create own memories"
ON memories FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own memories" ON memories;
CREATE POLICY "Users can update own memories"
ON memories FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own memories" ON memories;
CREATE POLICY "Users can delete own memories"
ON memories FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
