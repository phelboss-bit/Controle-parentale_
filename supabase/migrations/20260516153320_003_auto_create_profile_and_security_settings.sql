/*
  # Auto-create profile and security settings on signup

  1. New Functions
    - `handle_new_user()` - Trigger function that automatically creates
      a profile row and security_settings row when a new user signs up
      in auth.users. This ensures the profiles table always has a matching
      row for every auth.users entry, which is required because:
      - children.parent_id references profiles.id
      - family_groups.created_by references profiles.id
      - security_settings.user_id references profiles.id
      Without this trigger, inserting into these tables fails with a
      foreign key violation because no profile row exists.

  2. New Triggers
    - `on_auth_user_created` - AFTER INSERT on auth.users, calls handle_new_user()

  3. Security
    - The trigger runs with SECURITY DEFINER (as the table owner)
    - No new RLS policies needed (existing policies already cover access)
*/

-- Function to auto-create profile and security settings when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'parent'
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create default security settings
  INSERT INTO public.security_settings (user_id, mfa_enabled, mfa_method, phone_verified, biometric_enabled)
  VALUES (
    NEW.id,
    false,
    'email',
    false,
    false
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Trigger to call the function after a new user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
