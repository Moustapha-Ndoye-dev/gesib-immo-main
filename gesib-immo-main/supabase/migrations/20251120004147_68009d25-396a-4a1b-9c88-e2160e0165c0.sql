-- Fix final batch of SECURITY DEFINER functions without search_path

-- 1. Fix cleanup_old_data
CREATE OR REPLACE FUNCTION public.cleanup_old_data()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    deleted_sessions INTEGER;
    deleted_interactions INTEGER;
    deleted_page_views INTEGER;
BEGIN
    DELETE FROM public.user_sessions
    WHERE created_at < now() - interval '30 days';
    GET DIAGNOSTICS deleted_sessions = ROW_COUNT;
    
    DELETE FROM public.property_interactions
    WHERE created_at < now() - interval '90 days';
    GET DIAGNOSTICS deleted_interactions = ROW_COUNT;
    
    DELETE FROM public.page_views
    WHERE created_at < now() - interval '90 days';
    GET DIAGNOSTICS deleted_page_views = ROW_COUNT;
    
    result := json_build_object(
        'deleted_sessions', deleted_sessions,
        'deleted_interactions', deleted_interactions,
        'deleted_page_views', deleted_page_views,
        'cleaned_at', now()
    );
    
    RETURN result;
END;
$function$;

-- 2. Fix update_property_counters
CREATE OR REPLACE FUNCTION public.update_property_counters()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
    updated_count INTEGER := 0;
    property_record RECORD;
BEGIN
    FOR property_record IN 
        SELECT id FROM public.properties
    LOOP
        UPDATE public.properties SET
            view_count = (
                SELECT COUNT(*) FROM public.property_interactions
                WHERE property_id = property_record.id AND interaction_type = 'view'
            ),
            contact_clicks = (
                SELECT COUNT(*) FROM public.property_interactions
                WHERE property_id = property_record.id AND interaction_type = 'contact_click'
            ),
            whatsapp_clicks = (
                SELECT COUNT(*) FROM public.property_interactions
                WHERE property_id = property_record.id AND interaction_type = 'whatsapp_click'
            ),
            unique_visitors = (
                SELECT COUNT(*) FROM public.unique_views
                WHERE property_id = property_record.id
            ),
            conversion_rate = public.calculate_conversion_rate(property_record.id)
        WHERE id = property_record.id;
        
        updated_count := updated_count + 1;
    END LOOP;
    
    result := json_build_object(
        'updated_properties', updated_count,
        'updated_at', now()
    );
    
    RETURN result;
END;
$function$;

-- 3. Fix export_data
CREATE OR REPLACE FUNCTION public.export_data(data_type text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    CASE data_type
        WHEN 'properties' THEN
            SELECT json_agg(
                json_build_object(
                    'id', id,
                    'title', title,
                    'description', description,
                    'price', price,
                    'location', location,
                    'type', type,
                    'property_type', property_type,
                    'surface', surface,
                    'rooms', rooms,
                    'status', status,
                    'view_count', view_count,
                    'contact_clicks', contact_clicks,
                    'whatsapp_clicks', whatsapp_clicks,
                    'unique_visitors', unique_visitors,
                    'conversion_rate', conversion_rate,
                    'created_at', created_at
                )
            ) INTO result
            FROM public.properties;
            
        WHEN 'leads' THEN
            SELECT json_agg(
                json_build_object(
                    'id', id,
                    'name', name,
                    'email', email,
                    'phone', phone,
                    'service', service,
                    'status', status,
                    'message', message,
                    'created_at', created_at
                )
            ) INTO result
            FROM public.leads;
            
        WHEN 'analytics' THEN
            SELECT json_agg(
                json_build_object(
                    'property_id', property_id,
                    'interaction_type', interaction_type,
                    'created_at', created_at
                )
            ) INTO result
            FROM public.property_interactions;
            
        ELSE
            result := json_build_object('error', 'Invalid data type');
    END CASE;
    
    RETURN COALESCE(result, '[]'::json);
END;
$function$;

-- 4. Fix cleanup_old_logs
CREATE OR REPLACE FUNCTION public.cleanup_old_logs()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.visitor_logs 
    WHERE created_at < NOW() - INTERVAL '90 days';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    RETURN deleted_count;
END;
$function$;

-- 5. Fix get_property_visitor_stats
CREATE OR REPLACE FUNCTION public.get_property_visitor_stats(property_uuid uuid)
 RETURNS TABLE(
    property_id uuid, 
    total_views bigint, 
    unique_visitors bigint, 
    contact_clicks bigint, 
    whatsapp_clicks bigint, 
    top_countries jsonb, 
    top_devices jsonb, 
    daily_views jsonb
 )
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        property_uuid as property_id,
        COUNT(*) FILTER (WHERE interaction_type = 'property_view') as total_views,
        COUNT(DISTINCT session_id) FILTER (WHERE interaction_type = 'property_view') as unique_visitors,
        COUNT(*) FILTER (WHERE interaction_type = 'contact_click') as contact_clicks,
        COUNT(*) FILTER (WHERE interaction_type = 'whatsapp_click') as total_whatsapp_clicks,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'country', country,
                    'visitors', country_visitors
                )
            )
            FROM (
                SELECT country, COUNT(DISTINCT session_id) as country_visitors
                FROM public.visitor_logs
                WHERE property_id = property_uuid
                AND country IS NOT NULL
                GROUP BY country
                ORDER BY country_visitors DESC
                LIMIT 5
            ) top_countries
        ) as top_countries,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'device', device_type,
                    'visitors', device_visitors
                )
            )
            FROM (
                SELECT device_type, COUNT(DISTINCT session_id) as device_visitors
                FROM public.visitor_logs
                WHERE property_id = property_uuid
                AND device_type IS NOT NULL
                GROUP BY device_type
                ORDER BY device_visitors DESC
                LIMIT 3
            ) top_devices
        ) as top_devices,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'date', date,
                    'views', daily_views
                )
            )
            FROM (
                SELECT DATE(created_at) as date, COUNT(*) as daily_views
                FROM public.visitor_logs
                WHERE property_id = property_uuid
                AND interaction_type = 'property_view'
                GROUP BY DATE(created_at)
                ORDER BY date DESC
                LIMIT 30
            ) daily_stats
        ) as daily_views
    FROM public.visitor_logs
    WHERE property_id = property_uuid;
END;
$function$;

-- 6. Fix get_visitor_stats
CREATE OR REPLACE FUNCTION public.get_visitor_stats(
    start_date timestamp with time zone DEFAULT (now() - '30 days'::interval), 
    end_date timestamp with time zone DEFAULT now()
)
 RETURNS TABLE(
    total_visitors bigint, 
    unique_visitors bigint, 
    total_page_views bigint, 
    total_property_views bigint, 
    total_contact_clicks bigint, 
    total_whatsapp_clicks bigint, 
    top_pages jsonb, 
    top_countries jsonb, 
    top_devices jsonb
 )
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_visitors,
        COUNT(DISTINCT vl.session_id) as unique_visitors,
        COUNT(*) FILTER (WHERE vl.interaction_type = 'page_view') as total_page_views,
        COUNT(*) FILTER (WHERE vl.interaction_type = 'property_view') as total_property_views,
        COUNT(*) FILTER (WHERE vl.interaction_type = 'contact_click') as total_contact_clicks,
        COUNT(*) FILTER (WHERE vl.interaction_type = 'whatsapp_click') as total_whatsapp_clicks,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'page', page_name,
                    'views', page_views
                )
            )
            FROM (
                SELECT page_name, COUNT(*) as page_views
                FROM public.visitor_logs vl2
                WHERE vl2.created_at BETWEEN start_date AND end_date
                AND vl2.interaction_type = 'page_view'
                GROUP BY page_name
                ORDER BY page_views DESC
                LIMIT 10
            ) top_pages
        ) as top_pages,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'country', country,
                    'visitors', country_visitors
                )
            )
            FROM (
                SELECT country, COUNT(DISTINCT vl3.session_id) as country_visitors
                FROM public.visitor_logs vl3
                WHERE vl3.created_at BETWEEN start_date AND end_date
                AND vl3.country IS NOT NULL
                GROUP BY country
                ORDER BY country_visitors DESC
                LIMIT 10
            ) top_countries
        ) as top_countries,
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'device', device_type,
                    'visitors', device_visitors
                )
            )
            FROM (
                SELECT device_type, COUNT(DISTINCT vl4.session_id) as device_visitors
                FROM public.visitor_logs vl4
                WHERE vl4.created_at BETWEEN start_date AND end_date
                AND vl4.device_type IS NOT NULL
                GROUP BY device_type
                ORDER BY device_visitors DESC
                LIMIT 5
            ) top_devices
        ) as top_devices
    FROM public.visitor_logs vl
    WHERE vl.created_at BETWEEN start_date AND end_date;
END;
$function$;

-- 7. Fix create_admin_user
CREATE OR REPLACE FUNCTION public.create_admin_user(
    email_param text, 
    password_param text, 
    full_name_param text, 
    role_param text DEFAULT 'admin'::text
)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
    result JSON;
BEGIN
    result := json_build_object(
        'error', 'This function should be called from the application using supabase.auth.signUp',
        'message', 'Use the createAdminUser function in AuthContext instead'
    );
    
    RETURN result;
END;
$function$;