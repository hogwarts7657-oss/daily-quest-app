/*
# Daily Quest App - Initial Schema

1. New Tables
- `profiles` - User profiles with game stats
  - `id` (uuid, primary key, references auth.users)
  - `name` (text)
  - `age` (integer)
  - `personality` (text) - lazy, busy, improver, active, social, balanced
  - `level` (integer, default 1)
  - `xp` (integer, default 0)
  - `streak` (integer, default 0)
  - `best_streak` (integer, default 0)
  - `total_tasks_completed` (integer, default 0)
  - `total_friends_met` (integer, default 0)
  - `mood` (text) - amazing, good, normal, bad
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

- `friends` - User's close friends
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `name` (text)
  - `nickname` (text)
  - `avatar_url` (text, optional)
  - `friendship_level` (integer, default 1)
  - `last_met` (timestamp, nullable)
  - `memories` (text array)
  - `created_at` (timestamp)

- `daily_tasks` - Generated daily quests
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `title` (text)
  - `category` (text) - health, social, productivity, personal
  - `points` (integer)
  - `completed` (boolean, default false)
  - `completed_at` (timestamp, nullable)
  - `date` (date)
  - `created_at` (timestamp)

- `badges` - User earned badges
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `badge_key` (text) - unique identifier for badge type
  - `name` (text)
  - `icon` (text)
  - `description` (text)
  - `earned_at` (timestamp)

- `daily_reflections` - End of day reflections
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `date` (date)
  - `mood` (text)
  - `tasks_completed` (integer)
  - `points_earned` (integer)
  - `friends_met` (integer)
  - `notes` (text, nullable)
  - `created_at` (timestamp)

2. Security
- Enable RLS on all tables
- Owner-scoped policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  age integer,
  personality text,
  level integer NOT NULL DEFAULT 1,
  xp integer NOT NULL DEFAULT 0,
  streak integer NOT NULL DEFAULT 0,
  best_streak integer NOT NULL DEFAULT 0,
  total_tasks_completed integer NOT NULL DEFAULT 0,
  total_friends_met integer NOT NULL DEFAULT 0,
  mood text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS friends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  nickname text,
  avatar_url text,
  friendship_level integer NOT NULL DEFAULT 1,
  last_met timestamptz,
  memories text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL,
  points integer NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_key text NOT NULL,
  name text NOT NULL,
  icon text NOT NULL,
  description text NOT NULL,
  earned_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  mood text NOT NULL,
  tasks_completed integer NOT NULL DEFAULT 0,
  points_earned integer NOT NULL DEFAULT 0,
  friends_met integer NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_reflections ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Friends policies
DROP POLICY IF EXISTS "select_own_friends" ON friends;
CREATE POLICY "select_own_friends" ON friends FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_friends" ON friends;
CREATE POLICY "insert_own_friends" ON friends FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_friends" ON friends;
CREATE POLICY "update_own_friends" ON friends FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_friends" ON friends;
CREATE POLICY "delete_own_friends" ON friends FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Daily tasks policies
DROP POLICY IF EXISTS "select_own_tasks" ON daily_tasks;
CREATE POLICY "select_own_tasks" ON daily_tasks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_tasks" ON daily_tasks;
CREATE POLICY "insert_own_tasks" ON daily_tasks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_tasks" ON daily_tasks;
CREATE POLICY "update_own_tasks" ON daily_tasks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_tasks" ON daily_tasks;
CREATE POLICY "delete_own_tasks" ON daily_tasks FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Badges policies
DROP POLICY IF EXISTS "select_own_badges" ON badges;
CREATE POLICY "select_own_badges" ON badges FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_badges" ON badges;
CREATE POLICY "insert_own_badges" ON badges FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_badges" ON badges;
CREATE POLICY "update_own_badges" ON badges FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_badges" ON badges;
CREATE POLICY "delete_own_badges" ON badges FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Daily reflections policies
DROP POLICY IF EXISTS "select_own_reflections" ON daily_reflections;
CREATE POLICY "select_own_reflections" ON daily_reflections FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_reflections" ON daily_reflections;
CREATE POLICY "insert_own_reflections" ON daily_reflections FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reflections" ON daily_reflections;
CREATE POLICY "update_own_reflections" ON daily_reflections FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reflections" ON daily_reflections;
CREATE POLICY "delete_own_reflections" ON daily_reflections FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
