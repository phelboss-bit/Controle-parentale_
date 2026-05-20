/*
  # Advanced Features Schema

  1. New Tables
    - `ai_chat_history` - Stores AI conversation history for both parent and child AI
      - id (uuid, PK)
      - user_id (uuid, FK to profiles)
      - child_id (uuid, nullable, FK to children)
      - role (text: 'user' | 'assistant')
      - content (text)
      - chat_type (text: 'child_education' | 'child_kitchen' | 'parent_assistant')
      - attachments (jsonb - images, files)
      - created_at (timestamptz)
    
    - `family_invitations` - QR code and link-based family invitations
      - id (uuid, PK)
      - family_id (uuid, FK to family_groups)
      - inviter_id (uuid, FK to profiles)
      - invite_code (text, unique)
      - qr_data (text)
      - role (text: 'secondary_parent' | 'tutor' | 'read_only')
      - max_uses (integer, default 1)
      - used_count (integer, default 0)
      - expires_at (timestamptz)
      - is_active (boolean, default true)
      - created_at (timestamptz)
    
    - `installed_apps` - Detected apps on child devices
      - id (uuid, PK)
      - child_id (uuid, FK to children)
      - app_name (text)
      - package_name (text)
      - category (text)
      - icon_url (text, nullable)
      - is_allowed (boolean, default false)
      - is_always_allowed (boolean, default false)
      - is_blocked (boolean, default false)
      - school_allowed (boolean, default false)
      - sleep_allowed (boolean, default false)
      - blocked_hours_allowed (boolean, default false)
      - detected_at (timestamptz)
      - updated_at (timestamptz)
    
    - `messages` - WhatsApp-style messaging
      - id (uuid, PK)
      - sender_id (uuid, FK to profiles)
      - recipient_id (uuid, FK to profiles)
      - child_id (uuid, nullable, FK to children)
      - content (text, nullable)
      - message_type (text: 'text' | 'image' | 'voice' | 'video' | 'quick_reply')
      - media_url (text, nullable)
      - is_read (boolean, default false)
      - read_at (timestamptz, nullable)
      - reply_to (uuid, nullable, FK to messages)
      - created_at (timestamptz)
    
    - `contacts_authorization` - Contact visibility and profile permissions
      - id (uuid, PK)
      - child_id (uuid, FK to children)
      - contact_name (text)
      - contact_phone (text)
      - is_authorized (boolean, default false)
      - can_see_profile (boolean, default false)
      - can_send_message (boolean, default false)
      - created_at (timestamptz)
    
    - `phone_status` - Real-time child phone status
      - id (uuid, PK)
      - child_id (uuid, FK to children, unique)
      - is_active (boolean, default false)
      - current_app (text, nullable)
      - current_app_package (text, nullable)
      - battery_level (integer, nullable)
      - is_charging (boolean, default false)
      - connection_type (text, nullable)
      - last_updated (timestamptz)
    
    - `always_allowed_apps` - Apps allowed even during lock/school/sleep
      - id (uuid, PK)
      - child_id (uuid, FK to children)
      - app_name (text)
      - package_name (text)
      - allowed_during_school (boolean, default false)
      - allowed_during_sleep (boolean, default false)
      - allowed_during_blocked (boolean, default false)
      - created_at (timestamptz)
    
    - `calendar_events` - Calendar events and reminders
      - id (uuid, PK)
      - child_id (uuid, FK to children)
      - created_by (uuid, FK to profiles)
      - title (text)
      - description (text, nullable)
      - event_type (text: 'appointment' | 'birthday' | 'reminder' | 'school' | 'other')
      - event_date (date)
      - start_time (text, nullable)
      - end_time (text, nullable)
      - color (text, default '#3b82f6')
      - is_recurring (boolean, default false)
      - recurrence_rule (text, nullable)
      - reminder_minutes_before (integer, default 15)
      - created_at (timestamptz)
    
    - `alarms` - Alarm system for children
      - id (uuid, PK)
      - child_id (uuid, FK to children)
      - label (text)
      - alarm_time (text)
      - days_of_week (jsonb, default '[]')
      - sound_type (text, default 'default')
      - is_active (boolean, default true)
      - snooze_enabled (boolean, default true)
      - snooze_minutes (integer, default 5)
      - created_by (uuid, FK to profiles)
      - created_at (timestamptz)
    
    - `admin_state` - Temporary admin override state for child
      - id (uuid, PK)
      - child_id (uuid, FK to children, unique)
      - is_admin_active (boolean, default false)
      - fake_screen_time (integer, nullable)
      - fake_current_app (text, nullable)
      - fake_phone_off (boolean, default false)
      - fake_time_expired (boolean, default false)
      - original_screen_time (integer, nullable)
      - original_restrictions (jsonb, nullable)
      - activated_at (timestamptz, nullable)
      - created_at (timestamptz)

  2. Security
    - Enable RLS on all new tables
    - Policies restrict access to authenticated users based on ownership/membership
    - Parent AI chat history is separate from child AI (parents cannot read child AI chats)
*/

-- AI Chat History
CREATE TABLE IF NOT EXISTS ai_chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL DEFAULT '',
  chat_type text NOT NULL CHECK (chat_type IN ('child_education', 'child_kitchen', 'parent_assistant')),
  attachments jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own AI chat history"
  ON ai_chat_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own AI chat history"
  ON ai_chat_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own AI chat history"
  ON ai_chat_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Family Invitations
CREATE TABLE IF NOT EXISTS family_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES family_groups(id) ON DELETE CASCADE,
  inviter_id uuid NOT NULL REFERENCES profiles(id),
  invite_code text UNIQUE NOT NULL DEFAULT upper(substr(md5(random()::text), 1, 8)),
  qr_data text DEFAULT '',
  role text NOT NULL DEFAULT 'secondary_parent' CHECK (role IN ('secondary_parent', 'tutor', 'read_only', 'limited')),
  max_uses integer DEFAULT 1,
  used_count integer DEFAULT 0,
  expires_at timestamptz DEFAULT now() + interval '7 days',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE family_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Family members can read invitations"
  ON family_invitations FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM family_members WHERE family_members.user_id = auth.uid() AND family_members.family_id = family_invitations.family_id)
  );

CREATE POLICY "Family members can create invitations"
  ON family_invitations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM family_members WHERE family_members.user_id = auth.uid() AND family_members.family_id = family_invitations.family_id)
  );

CREATE POLICY "Family members can update invitations"
  ON family_invitations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM family_members WHERE family_members.user_id = auth.uid() AND family_members.family_id = family_invitations.family_id)
  );

-- Installed Apps
CREATE TABLE IF NOT EXISTS installed_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  app_name text NOT NULL,
  package_name text NOT NULL DEFAULT '',
  category text DEFAULT 'other',
  icon_url text,
  is_allowed boolean DEFAULT false,
  is_always_allowed boolean DEFAULT false,
  is_blocked boolean DEFAULT false,
  school_allowed boolean DEFAULT false,
  sleep_allowed boolean DEFAULT false,
  blocked_hours_allowed boolean DEFAULT false,
  detected_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE installed_apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can read installed apps for own children"
  ON installed_apps FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = installed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can insert installed apps for own children"
  ON installed_apps FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = installed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update installed apps for own children"
  ON installed_apps FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = installed_apps.child_id AND children.parent_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = installed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can delete installed apps for own children"
  ON installed_apps FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = installed_apps.child_id AND children.parent_id = auth.uid())
  );

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES profiles(id),
  recipient_id uuid NOT NULL REFERENCES profiles(id),
  child_id uuid REFERENCES children(id),
  content text,
  message_type text NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice', 'video', 'quick_reply')),
  media_url text,
  is_read boolean DEFAULT false,
  read_at timestamptz,
  reply_to uuid REFERENCES messages(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read messages they sent or received"
  ON messages FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update messages they received"
  ON messages FOR UPDATE
  TO authenticated
  USING (auth.uid() = recipient_id);

CREATE POLICY "Users can delete messages they sent"
  ON messages FOR DELETE
  TO authenticated
  USING (auth.uid() = sender_id);

-- Contacts Authorization
CREATE TABLE IF NOT EXISTS contacts_authorization (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  is_authorized boolean DEFAULT false,
  can_see_profile boolean DEFAULT false,
  can_send_message boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contacts_authorization ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can manage contacts for own children"
  ON contacts_authorization FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = contacts_authorization.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can insert contacts for own children"
  ON contacts_authorization FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = contacts_authorization.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update contacts for own children"
  ON contacts_authorization FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = contacts_authorization.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can delete contacts for own children"
  ON contacts_authorization FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = contacts_authorization.child_id AND children.parent_id = auth.uid())
  );

-- Phone Status
CREATE TABLE IF NOT EXISTS phone_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid UNIQUE NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  is_active boolean DEFAULT false,
  current_app text,
  current_app_package text,
  battery_level integer,
  is_charging boolean DEFAULT false,
  connection_type text,
  last_updated timestamptz DEFAULT now()
);

ALTER TABLE phone_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can read phone status for own children"
  ON phone_status FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = phone_status.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update phone status for own children"
  ON phone_status FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = phone_status.child_id AND children.parent_id = auth.uid())
  );

-- Always Allowed Apps
CREATE TABLE IF NOT EXISTS always_allowed_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  app_name text NOT NULL,
  package_name text DEFAULT '',
  allowed_during_school boolean DEFAULT false,
  allowed_during_sleep boolean DEFAULT false,
  allowed_during_blocked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE always_allowed_apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can manage always-allowed apps for own children"
  ON always_allowed_apps FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = always_allowed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can insert always-allowed apps for own children"
  ON always_allowed_apps FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = always_allowed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update always-allowed apps for own children"
  ON always_allowed_apps FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = always_allowed_apps.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can delete always-allowed apps for own children"
  ON always_allowed_apps FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = always_allowed_apps.child_id AND children.parent_id = auth.uid())
  );

-- Calendar Events
CREATE TABLE IF NOT EXISTS calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES profiles(id),
  title text NOT NULL,
  description text,
  event_type text NOT NULL DEFAULT 'other' CHECK (event_type IN ('appointment', 'birthday', 'reminder', 'school', 'other')),
  event_date date NOT NULL DEFAULT CURRENT_DATE,
  start_time text,
  end_time text,
  color text DEFAULT '#3b82f6',
  is_recurring boolean DEFAULT false,
  recurrence_rule text,
  reminder_minutes_before integer DEFAULT 15,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can manage calendar events for own children"
  ON calendar_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = calendar_events.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can insert calendar events for own children"
  ON calendar_events FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = calendar_events.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update calendar events for own children"
  ON calendar_events FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = calendar_events.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can delete calendar events for own children"
  ON calendar_events FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = calendar_events.child_id AND children.parent_id = auth.uid())
  );

-- Alarms
CREATE TABLE IF NOT EXISTS alarms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'Reveil',
  alarm_time text NOT NULL DEFAULT '07:00',
  days_of_week jsonb DEFAULT '[]',
  sound_type text DEFAULT 'default',
  is_active boolean DEFAULT true,
  snooze_enabled boolean DEFAULT true,
  snooze_minutes integer DEFAULT 5,
  created_by uuid NOT NULL REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE alarms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can manage alarms for own children"
  ON alarms FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = alarms.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can insert alarms for own children"
  ON alarms FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = alarms.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can update alarms for own children"
  ON alarms FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = alarms.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Parents can delete alarms for own children"
  ON alarms FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = alarms.child_id AND children.parent_id = auth.uid())
  );

-- Admin State (temporary override)
CREATE TABLE IF NOT EXISTS admin_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid UNIQUE NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  is_admin_active boolean DEFAULT false,
  fake_screen_time integer,
  fake_current_app text,
  fake_phone_off boolean DEFAULT false,
  fake_time_expired boolean DEFAULT false,
  original_screen_time integer,
  original_restrictions jsonb,
  activated_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Child can read own admin state"
  ON admin_state FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = admin_state.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Child can update own admin state"
  ON admin_state FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM children WHERE children.id = admin_state.child_id AND children.parent_id = auth.uid())
  );

CREATE POLICY "Child can insert own admin state"
  ON admin_state FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM children WHERE children.id = admin_state.child_id AND children.parent_id = auth.uid())
  );

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE phone_status;
ALTER PUBLICATION supabase_realtime ADD TABLE admin_state;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ai_chat_user_type ON ai_chat_history(user_id, chat_type);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_installed_apps_child ON installed_apps(child_id, category);
CREATE INDEX IF NOT EXISTS idx_calendar_events_child_date ON calendar_events(child_id, event_date);
CREATE INDEX IF NOT EXISTS idx_alarms_child ON alarms(child_id, is_active);
