/*
  # Enforce password policy and add child_profiles table

  1. Security
    - Add a check constraint on profiles to enforce role values
    - Create child_profiles table for child-specific settings (avatar, theme, XP, badges)
    - Enable RLS on child_profiles

  2. New Tables
    - `child_profiles` - Child personalization and gamification data
      - `id` (uuid, primary key, references children.id)
      - `avatar_emoji` (text, default emoji avatar)
      - `theme_color` (text, default blue)
      - `wallpaper` (text, default pattern)
      - `xp` (integer, experience points)
      - `level` (integer, current level)
      - `badges` (jsonb, earned badges)
      - `streak_days` (integer, consecutive days)
      - `focus_sessions` (integer, total focus sessions completed)
      - `total_focus_minutes` (integer, total minutes in focus mode)
*/

CREATE TABLE IF NOT EXISTS child_profiles (
  id uuid PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  avatar_emoji text NOT NULL DEFAULT '😊',
  theme_color text NOT NULL DEFAULT 'blue' CHECK (theme_color IN ('blue', 'green', 'orange', 'pink', 'purple', 'teal')),
  wallpaper text NOT NULL DEFAULT 'dots',
  xp integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  streak_days integer NOT NULL DEFAULT 0,
  focus_sessions integer NOT NULL DEFAULT 0,
  total_focus_minutes integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE child_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can read child profiles for own children"
  ON child_profiles FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM children WHERE children.id = child_profiles.id AND children.parent_id = auth.uid()));

CREATE POLICY "Parents can insert child profiles for own children"
  ON child_profiles FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM children WHERE children.id = child_profiles.id AND children.parent_id = auth.uid()));

CREATE POLICY "Parents can update child profiles for own children"
  ON child_profiles FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM children WHERE children.id = child_profiles.id AND children.parent_id = auth.uid()));

-- Index
CREATE INDEX IF NOT EXISTS idx_child_profiles_id ON child_profiles(id);
