-- Fix remaining 7 SECURITY DEFINER functions without fixed search_path
-- This addresses SQL injection and privilege escalation risks

-- 1. Fix delete_auth_user
CREATE OR REPLACE FUNCTION public.delete_auth_user(user_id_param uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    -- Vérifier que l'utilisateur actuel est admin
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
    -- Supprimer l'utilisateur de la table auth.users
    DELETE FROM auth.users WHERE id = user_id_param;
    
    IF FOUND THEN
        result := json_build_object(
            'success', true,
            'message', 'User deleted from authentication successfully',
            'deleted_user_id', user_id_param
        );
    ELSE
        result := json_build_object(
            'error', 'User not found in authentication'
        );
    END IF;
    
    RETURN result;
    
EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'error', 'Failed to delete user from authentication: ' || SQLERRM
        );
END;
$function$;

-- 2. Fix create_admin_profile
CREATE OR REPLACE FUNCTION public.create_admin_profile(user_email text, user_full_name text, user_role text DEFAULT 'admin'::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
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
    
    -- Créer le profil
    INSERT INTO public.profiles (user_id, email, full_name)
    VALUES (new_user_id, user_email, user_full_name)
    ON CONFLICT (user_id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name;
    
    result := json_build_object(
        'success', true,
        'message', 'Admin profile created successfully',
        'user_id', new_user_id
    );
    
    RETURN result;
    
EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'error', 'Failed to create admin profile: ' || SQLERRM
        );
END;
$function$;

-- 3. Fix manage_admin_users
CREATE OR REPLACE FUNCTION public.manage_admin_users(
    action_type text, 
    user_email text DEFAULT NULL::text, 
    user_password text DEFAULT NULL::text, 
    user_full_name text DEFAULT NULL::text, 
    user_role text DEFAULT 'admin'::text, 
    user_id_param uuid DEFAULT NULL::uuid
)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    target_user_id UUID;
BEGIN
    -- Vérifier que l'utilisateur actuel est admin
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
    CASE action_type
        WHEN 'create' THEN
            IF user_email IS NULL OR user_password IS NULL OR user_full_name IS NULL THEN
                RETURN json_build_object('error', 'Missing required parameters');
            END IF;
            
            result := json_build_object(
                'error', 'This function should be called from the application using supabase.auth.signUp'
            );
            
        WHEN 'update' THEN
            IF user_id_param IS NULL THEN
                RETURN json_build_object('error', 'User ID is required for update');
            END IF;
            
            UPDATE public.profiles
            SET 
                email = COALESCE(user_email, email),
                full_name = COALESCE(user_full_name, full_name),
                updated_at = now()
            WHERE user_id = user_id_param;
            
            IF FOUND THEN
                result := json_build_object(
                    'success', true,
                    'action', 'update',
                    'user_id', user_id_param,
                    'message', 'User updated successfully'
                );
            ELSE
                result := json_build_object('error', 'User not found');
            END IF;
            
        WHEN 'delete' THEN
            IF user_id_param IS NULL THEN
                RETURN json_build_object('error', 'User ID is required for delete');
            END IF;
            
            DELETE FROM public.profiles WHERE user_id = user_id_param;
            
            IF FOUND THEN
                result := json_build_object(
                    'success', true,
                    'action', 'delete',
                    'user_id', user_id_param,
                    'message', 'User deleted successfully'
                );
            ELSE
                result := json_build_object('error', 'User not found');
            END IF;
            
        WHEN 'list' THEN
            SELECT json_agg(
                json_build_object(
                    'id', p.id,
                    'user_id', p.user_id,
                    'email', p.email,
                    'full_name', p.full_name,
                    'created_at', p.created_at,
                    'updated_at', p.updated_at
                )
            ) INTO result
            FROM public.profiles p
            ORDER BY p.created_at DESC;
            
        ELSE
            result := json_build_object('error', 'Invalid action type');
    END CASE;
    
    RETURN COALESCE(result, json_build_object('error', 'Unknown error'));
END;
$function$;

-- 4. Fix manage_company_settings
CREATE OR REPLACE FUNCTION public.manage_company_settings(
    company_name_param text DEFAULT NULL::text,
    company_email_param text DEFAULT NULL::text,
    company_phone_param text DEFAULT NULL::text,
    company_address_param text DEFAULT NULL::text,
    company_rccm_param text DEFAULT NULL::text,
    company_ninea_param text DEFAULT NULL::text,
    company_description_param text DEFAULT NULL::text
)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    current_user_id UUID;
BEGIN
    -- Vérifier que l'utilisateur actuel est admin
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
    current_user_id := auth.uid();
    
    -- Mettre à jour les paramètres
    UPDATE public.settings
    SET 
        company_name = COALESCE(company_name_param, company_name),
        company_email = COALESCE(company_email_param, company_email),
        company_phone = COALESCE(company_phone_param, company_phone),
        company_address = COALESCE(company_address_param, company_address),
        company_rccm = COALESCE(company_rccm_param, company_rccm),
        company_ninea = COALESCE(company_ninea_param, company_ninea),
        company_description = COALESCE(company_description_param, company_description),
        updated_at = now(),
        updated_by = current_user_id
    WHERE id = (SELECT id FROM public.settings LIMIT 1);
    
    -- Retourner les paramètres mis à jour
    SELECT json_build_object(
        'company_name', company_name,
        'company_email', company_email,
        'company_phone', company_phone,
        'company_address', company_address,
        'company_rccm', company_rccm,
        'company_ninea', company_ninea,
        'company_description', company_description,
        'updated_at', updated_at,
        'updated_by', updated_by
    ) INTO result
    FROM public.settings
    LIMIT 1;
    
    RETURN result;
END;
$function$;

-- 5. Fix search_properties
CREATE OR REPLACE FUNCTION public.search_properties(
    search_term text DEFAULT NULL::text,
    property_type_filter text DEFAULT NULL::text,
    type_filter text DEFAULT NULL::text,
    location_filter text DEFAULT NULL::text,
    min_price bigint DEFAULT NULL::bigint,
    max_price bigint DEFAULT NULL::bigint,
    min_surface integer DEFAULT NULL::integer,
    max_surface integer DEFAULT NULL::integer,
    limit_count integer DEFAULT 20,
    offset_count integer DEFAULT 0
)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    query_text TEXT;
BEGIN
    -- Construire la requête dynamique
    query_text := '
        SELECT json_agg(
            json_build_object(
                ''id'', p.id,
                ''title'', p.title,
                ''description'', p.description,
                ''price'', p.price,
                ''location'', p.location,
                ''type'', p.type,
                ''property_type'', p.property_type,
                ''surface'', p.surface,
                ''rooms'', p.rooms,
                ''images'', p.images,
                ''status'', p.status,
                ''view_count'', p.view_count,
                ''contact_clicks'', p.contact_clicks,
                ''whatsapp_clicks'', p.whatsapp_clicks,
                ''unique_visitors'', p.unique_visitors,
                ''conversion_rate'', p.conversion_rate,
                ''created_at'', p.created_at
            )
        )
        FROM (
            SELECT * FROM public.properties p
            WHERE p.status = ''disponible''
    ';
    
    -- Ajouter les filtres
    IF search_term IS NOT NULL THEN
        query_text := query_text || ' AND (p.title ILIKE ''%' || search_term || '%'' OR p.description ILIKE ''%' || search_term || '%'')';
    END IF;
    
    IF property_type_filter IS NOT NULL THEN
        query_text := query_text || ' AND p.property_type = ''' || property_type_filter || '''';
    END IF;
    
    IF type_filter IS NOT NULL THEN
        query_text := query_text || ' AND p.type = ''' || type_filter || '''';
    END IF;
    
    IF location_filter IS NOT NULL THEN
        query_text := query_text || ' AND p.location ILIKE ''%' || location_filter || '%''';
    END IF;
    
    IF min_price IS NOT NULL THEN
        query_text := query_text || ' AND p.price >= ' || min_price;
    END IF;
    
    IF max_price IS NOT NULL THEN
        query_text := query_text || ' AND p.price <= ' || max_price;
    END IF;
    
    IF min_surface IS NOT NULL THEN
        query_text := query_text || ' AND p.surface >= ' || min_surface;
    END IF;
    
    IF max_surface IS NOT NULL THEN
        query_text := query_text || ' AND p.surface <= ' || max_surface;
    END IF;
    
    query_text := query_text || ' ORDER BY p.created_at DESC LIMIT ' || limit_count || ' OFFSET ' || offset_count;
    query_text := query_text || ') p';
    
    EXECUTE query_text INTO result;
    
    RETURN COALESCE(result, '[]'::json);
END;
$function$;

-- 6. Fix get_top_properties
CREATE OR REPLACE FUNCTION public.get_top_properties(limit_count integer DEFAULT 10)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    SELECT json_agg(
        json_build_object(
            'id', properties_data.id,
            'title', properties_data.title,
            'location', properties_data.location,
            'price', properties_data.price,
            'type', properties_data.type,
            'property_type', properties_data.property_type,
            'view_count', properties_data.view_count,
            'unique_visitors', properties_data.unique_visitors,
            'contact_clicks', properties_data.contact_clicks,
            'conversion_rate', properties_data.conversion_rate,
            'last_viewed_at', properties_data.last_viewed_at
        )
    ) INTO result
    FROM (
        SELECT 
            p.id,
            p.title,
            p.location,
            p.price,
            p.type,
            p.property_type,
            p.view_count,
            p.unique_visitors,
            p.contact_clicks,
            p.conversion_rate,
            p.last_viewed_at
        FROM public.properties p
        WHERE p.status = 'disponible'
        ORDER BY p.unique_visitors DESC, p.view_count DESC
        LIMIT limit_count
    ) properties_data;
    
    RETURN COALESCE(result, '[]'::json);
END;
$function$;

-- 7. Fix get_performance_stats
CREATE OR REPLACE FUNCTION public.get_performance_stats()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    table_stats RECORD;
    index_stats RECORD;
BEGIN
    -- Statistiques des tables
    SELECT 
        schemaname,
        relname as table_name,
        n_tup_ins as inserts,
        n_tup_upd as updates,
        n_tup_del as deletes,
        n_live_tup as live_tuples,
        n_dead_tup as dead_tuples
    INTO table_stats
    FROM pg_stat_user_tables
    WHERE schemaname = 'public'
    ORDER BY n_live_tup DESC
    LIMIT 1;
    
    -- Statistiques des index
    SELECT 
        schemaname,
        relname as table_name,
        indexrelname as index_name,
        idx_scan as index_scans,
        idx_tup_read as tuples_read,
        idx_tup_fetch as tuples_fetched
    INTO index_stats
    FROM pg_stat_user_indexes
    WHERE schemaname = 'public'
    ORDER BY idx_scan DESC
    LIMIT 1;
    
    result := json_build_object(
        'table_stats', json_build_object(
            'table_name', table_stats.table_name,
            'live_tuples', table_stats.live_tuples,
            'dead_tuples', table_stats.dead_tuples,
            'inserts', table_stats.inserts,
            'updates', table_stats.updates,
            'deletes', table_stats.deletes
        ),
        'index_stats', json_build_object(
            'index_name', index_stats.index_name,
            'table_name', index_stats.table_name,
            'scans', index_stats.index_scans,
            'tuples_read', index_stats.tuples_read,
            'tuples_fetched', index_stats.tuples_fetched
        ),
        'generated_at', now()
    );
    
    RETURN result;
END;
$function$;