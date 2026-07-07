-- Vérifier et créer la fonction is_admin si elle n'existe pas
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  )
$$;

-- Ajouter le rôle admin pour l'utilisateur actuel (admin@gesib.sn)
INSERT INTO public.user_roles (user_id, role)
VALUES ('6b79a76b-3955-493f-b9d3-bbdeac6a8c36', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;