-- Fix Critical Security Issues (Updated)

-- 1. Create user_roles table for proper role management
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Only admins can manage roles
CREATE POLICY "Admins can view all roles" ON public.user_roles
    FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert roles" ON public.user_roles
    FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete roles" ON public.user_roles
    FOR DELETE USING (public.is_admin());

-- 2. Create secure has_role function
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 3. Update is_admin() to use has_role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(auth.uid(), 'admin')
$$;

-- 4. Fix leads table policies
DROP POLICY IF EXISTS "Allow read access to leads" ON public.leads;
DROP POLICY IF EXISTS "Authenticated admins can update leads" ON public.leads;
DROP POLICY IF EXISTS "Authenticated admins can delete leads" ON public.leads;

CREATE POLICY "Admins can view leads" ON public.leads
    FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update leads" ON public.leads
    FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete leads" ON public.leads
    FOR DELETE USING (public.is_admin());

-- 5. Fix settings table - Remove public update access
DROP POLICY IF EXISTS "Allow settings updates" ON public.settings;

CREATE POLICY "Admins can update settings" ON public.settings
    FOR UPDATE USING (public.is_admin());

-- 6. Migrate existing admin users to user_roles table
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'admin'::app_role
FROM public.profiles
WHERE role IN ('admin', 'super_admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- 7. Drop role column from profiles (now safe)
ALTER TABLE public.profiles DROP COLUMN role;