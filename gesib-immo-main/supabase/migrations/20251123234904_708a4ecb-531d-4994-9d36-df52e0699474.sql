-- Supprimer l'ancien trigger qui contient un bug (colonne 'role' n'existe pas dans profiles)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Créer une nouvelle fonction pour gérer la création d'utilisateur
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Créer le profil
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User')
  );
  RETURN NEW;
END;
$$;

-- Recréer le trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Améliorer la fonction create_admin_profile pour créer aussi le rôle
CREATE OR REPLACE FUNCTION public.create_admin_profile(user_email text, user_full_name text, user_role text DEFAULT 'admin'::text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    new_user_id UUID;
    result JSON;
BEGIN
    -- Vérifier que l'utilisateur actuel est admin
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access - user is not admin');
    END IF;
    
    -- Chercher l'utilisateur créé récemment avec cet email
    SELECT id INTO new_user_id
    FROM auth.users
    WHERE email = user_email
    ORDER BY created_at DESC
    LIMIT 1;
    
    IF new_user_id IS NULL THEN
        RETURN json_build_object('error', 'User not found in auth.users');
    END IF;
    
    -- Créer ou mettre à jour le profil
    INSERT INTO public.profiles (user_id, email, full_name)
    VALUES (new_user_id, user_email, user_full_name)
    ON CONFLICT (user_id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name;
    
    -- Créer le rôle admin dans user_roles
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new_user_id, user_role::app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    result := json_build_object(
        'success', true,
        'message', 'Admin profile and role created successfully',
        'user_id', new_user_id
    );
    
    RETURN result;
    
EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'error', 'Failed to create admin profile: ' || SQLERRM
        );
END;
$$;