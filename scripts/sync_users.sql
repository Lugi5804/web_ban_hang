-- SQL Script to sync Supabase Auth with public.user table
-- Paste this into the Supabase SQL Editor and run it.

-- Enable the trigger to sync data
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user (email, full_name, hashed_password, is_admin)
  VALUES (new.email, '', '', (new.email = 'admin@admin.com'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function every time a user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTION PROCEDURE public.handle_new_user();
