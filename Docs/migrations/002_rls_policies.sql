-- ============================================================
-- VuiHoc Pro — Migration 002: RLS Policies
-- Created: 2026-04-22
-- Purpose: Configure Row Level Security policies for tables 
--          that have RLS enabled (users, app_settings)
-- 
-- IMPORTANT: Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- ============================================================
-- 1. BẢNG "users" — RLS Policies
-- Strategy: Allow anon to SELECT/INSERT/UPDATE/DELETE
-- since authentication is handled at application level
-- (6-char code login, not Supabase Auth)
-- ============================================================

-- Policy: Allow reading all users (needed for login, teacher lists, etc.)
CREATE POLICY "Allow public read access on users"
  ON public.users
  FOR SELECT
  TO anon
  USING (true);

-- Policy: Allow creating new users (admin creates teachers/students)
CREATE POLICY "Allow public insert on users"
  ON public.users
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Allow updating users (edit profile, change status, reset code)
CREATE POLICY "Allow public update on users"
  ON public.users
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Policy: Allow deleting users (admin removes inactive accounts)
CREATE POLICY "Allow public delete on users"
  ON public.users
  FOR DELETE
  TO anon
  USING (true);


-- ============================================================
-- 2. BẢNG "app_settings" — RLS Policies
-- Strategy: Allow anon to read/write settings
-- App settings include: admin_password, smtp config, email templates
-- ============================================================

-- Policy: Allow reading settings (needed for admin login, email config)
CREATE POLICY "Allow public read access on app_settings"
  ON public.app_settings
  FOR SELECT
  TO anon
  USING (true);

-- Policy: Allow inserting new settings
CREATE POLICY "Allow public insert on app_settings"
  ON public.app_settings
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Allow updating settings (change password, smtp config)
CREATE POLICY "Allow public update on app_settings"
  ON public.app_settings
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);


-- ============================================================
-- 3. VERIFICATION — Run after creating policies
-- ============================================================

-- Check all policies are created correctly
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive,
  roles,
  cmd
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename IN ('users', 'app_settings')
ORDER BY tablename, policyname;
