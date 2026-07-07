-- Fix remaining SECURITY DEFINER functions without fixed search_path
-- These are functions from earlier migrations that need search_path protection

-- 1. Fix delete_user_profile
CREATE OR REPLACE FUNCTION public.delete_user_profile(user_id_param uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    profile_record RECORD;
    admin_count INTEGER;
    deleted_count INTEGER := 0;
    current_user_id UUID;
    is_admin_result BOOLEAN;
BEGIN
    current_user_id := auth.uid();
    is_admin_result := public.is_admin();
    
    IF current_user_id IS NULL THEN
        RETURN json_build_object(
            'error', 'No authenticated user',
            'debug_info', json_build_object(
                'current_user_id', current_user_id,
                'is_admin_result', is_admin_result,
                'user_id_param', user_id_param
            )
        );
    END IF;
    
    IF NOT is_admin_result THEN
        RETURN json_build_object(
            'error', 'Unauthorized access - user is not admin',
            'debug_info', json_build_object(
                'current_user_id', current_user_id,
                'is_admin_result', is_admin_result,
                'user_id_param', user_id_param
            )
        );
    END IF;
    
    SELECT * INTO profile_record
    FROM public.profiles
    WHERE user_id = user_id_param;
    
    IF NOT FOUND THEN
        RETURN json_build_object(
            'error', 'User not found',
            'debug_info', json_build_object(
                'user_id_param', user_id_param,
                'current_user_id', current_user_id
            )
        );
    END IF;
    
    DELETE FROM public.properties WHERE created_by = user_id_param;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    DELETE FROM public.services WHERE created_by = user_id_param;
    
    UPDATE public.settings 
    SET updated_by = NULL 
    WHERE updated_by = user_id_param;
    
    DELETE FROM public.profiles WHERE user_id = user_id_param;
    
    result := json_build_object(
        'success', true,
        'message', 'User and all related data deleted successfully',
        'deleted_user_id', user_id_param,
        'deleted_properties', deleted_count
    );
    
    RETURN result;
    
EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'error', 'Failed to delete user: ' || SQLERRM,
            'debug_info', json_build_object(
                'user_id_param', user_id_param,
                'current_user_id', current_user_id
            )
        );
END;
$function$;

-- 2. Fix reactivate_user_profile
CREATE OR REPLACE FUNCTION public.reactivate_user_profile(user_id_param uuid, new_email text, new_full_name text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
    UPDATE public.profiles
    SET 
        email = new_email,
        full_name = new_full_name,
        updated_at = now()
    WHERE user_id = user_id_param;
    
    IF FOUND THEN
        result := json_build_object(
            'success', true,
            'message', 'User profile reactivated successfully',
            'reactivated_user_id', user_id_param
        );
    ELSE
        result := json_build_object('error', 'User not found');
    END IF;
    
    RETURN result;
END;
$function$;

-- 3. Fix get_deleted_users
CREATE OR REPLACE FUNCTION public.get_deleted_users()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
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
    ORDER BY p.updated_at DESC;
    
    RETURN COALESCE(result, '[]'::json);
END;
$function$;

-- 4. Fix get_recent_leads
CREATE OR REPLACE FUNCTION public.get_recent_leads(limit_count integer DEFAULT 10)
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
            'id', leads_data.id,
            'name', leads_data.name,
            'email', leads_data.email,
            'phone', leads_data.phone,
            'service', leads_data.service,
            'status', leads_data.status,
            'property_title', leads_data.property_title,
            'created_at', leads_data.created_at
        )
    ) INTO result
    FROM (
        SELECT 
            l.id,
            l.name,
            l.email,
            l.phone,
            l.service,
            l.status,
            p.title as property_title,
            l.created_at
        FROM public.leads l
        LEFT JOIN public.properties p ON l.property_id = p.id
        ORDER BY l.created_at DESC
        LIMIT limit_count
    ) leads_data;
    
    RETURN COALESCE(result, '[]'::json);
END;
$function$;

-- 5. Fix get_admin_dashboard
CREATE OR REPLACE FUNCTION public.get_admin_dashboard()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    global_stats JSON;
    recent_leads JSON;
    top_properties JSON;
    performance_stats JSON;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN json_build_object('error', 'Unauthorized access');
    END IF;
    
    global_stats := public.get_global_analytics();
    recent_leads := public.get_recent_leads(5);
    top_properties := public.get_top_properties(5);
    performance_stats := public.get_performance_stats();
    
    result := json_build_object(
        'global_stats', global_stats,
        'recent_leads', recent_leads,
        'top_properties', top_properties,
        'performance_stats', performance_stats,
        'generated_at', now()
    );
    
    RETURN result;
END;
$function$;