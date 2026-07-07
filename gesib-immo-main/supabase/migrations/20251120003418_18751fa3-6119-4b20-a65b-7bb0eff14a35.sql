-- Fix SECURITY DEFINER functions missing fixed search_path
-- This prevents potential SQL injection and privilege escalation attacks

-- Fix calculate_conversion_rate trigger function
CREATE OR REPLACE FUNCTION public.calculate_conversion_rate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NEW.view_count > 0 THEN
    NEW.conversion_rate = ROUND(
      ((NEW.contact_clicks + NEW.whatsapp_clicks)::DECIMAL / NEW.view_count) * 100, 
      2
    );
  END IF;
  RETURN NEW;
END;
$function$;

-- Fix calculate_conversion_rate standalone function
CREATE OR REPLACE FUNCTION public.calculate_conversion_rate(property_uuid uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    total_views INTEGER;
    total_contacts INTEGER;
    conversion_rate NUMERIC;
BEGIN
    SELECT COUNT(*) INTO total_views
    FROM public.unique_views
    WHERE property_id = property_uuid;
    
    SELECT COUNT(*) INTO total_contacts
    FROM public.property_interactions
    WHERE property_id = property_uuid 
    AND interaction_type = 'contact_click';
    
    IF total_views > 0 THEN
        conversion_rate := (total_contacts::NUMERIC / total_views::NUMERIC) * 100;
    ELSE
        conversion_rate := 0;
    END IF;
    
    RETURN ROUND(conversion_rate, 2);
END;
$function$;

-- Fix track_unique_view
CREATE OR REPLACE FUNCTION public.track_unique_view(property_uuid uuid, session_id_param text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.unique_views
        WHERE property_id = property_uuid 
        AND session_id = session_id_param
    ) THEN
        INSERT INTO public.unique_views (property_id, session_id)
        VALUES (property_uuid, session_id_param);
        
        UPDATE public.properties
        SET unique_visitors = unique_visitors + 1,
            last_viewed_at = now()
        WHERE id = property_uuid;
        
        RETURN TRUE;
    END IF;
    
    RETURN FALSE;
END;
$function$;

-- Fix increment_property_counter
CREATE OR REPLACE FUNCTION public.increment_property_counter(property_uuid uuid, counter_type text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    CASE counter_type
        WHEN 'view' THEN
            UPDATE public.properties
            SET view_count = view_count + 1,
                last_viewed_at = now()
            WHERE id = property_uuid;
        WHEN 'contact_click' THEN
            UPDATE public.properties
            SET contact_clicks = contact_clicks + 1
            WHERE id = property_uuid;
        WHEN 'whatsapp_click' THEN
            UPDATE public.properties
            SET whatsapp_clicks = whatsapp_clicks + 1
            WHERE id = property_uuid;
        ELSE
            RETURN FALSE;
    END CASE;
    
    RETURN TRUE;
END;
$function$;

-- Fix get_property_analytics
CREATE OR REPLACE FUNCTION public.get_property_analytics(property_uuid uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    result JSON;
    property_data RECORD;
    total_views INTEGER;
    unique_views INTEGER;
    contact_clicks INTEGER;
    whatsapp_clicks INTEGER;
    conversion_rate NUMERIC;
BEGIN
    SELECT * INTO property_data
    FROM public.properties
    WHERE id = property_uuid;
    
    IF NOT FOUND THEN
        RETURN json_build_object('error', 'Property not found');
    END IF;
    
    SELECT COUNT(*) INTO total_views
    FROM public.property_interactions
    WHERE property_id = property_uuid AND interaction_type = 'view';
    
    SELECT COUNT(*) INTO unique_views
    FROM public.unique_views
    WHERE property_id = property_uuid;
    
    SELECT COUNT(*) INTO contact_clicks
    FROM public.property_interactions
    WHERE property_id = property_uuid AND interaction_type = 'contact_click';
    
    SELECT COUNT(*) INTO whatsapp_clicks
    FROM public.property_interactions
    WHERE property_id = property_uuid AND interaction_type = 'whatsapp_click';
    
    IF unique_views > 0 THEN
        conversion_rate := (contact_clicks::NUMERIC / unique_views::NUMERIC) * 100;
    ELSE
        conversion_rate := 0;
    END IF;
    
    result := json_build_object(
        'property_id', property_uuid,
        'title', property_data.title,
        'total_views', total_views,
        'unique_views', unique_views,
        'contact_clicks', contact_clicks,
        'whatsapp_clicks', whatsapp_clicks,
        'conversion_rate', ROUND(conversion_rate, 2),
        'last_viewed_at', property_data.last_viewed_at,
        'created_at', property_data.created_at
    );
    
    RETURN result;
END;
$function$;

-- Fix get_global_analytics
CREATE OR REPLACE FUNCTION public.get_global_analytics()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    result JSON;
    total_properties INTEGER;
    available_properties INTEGER;
    total_leads INTEGER;
    new_leads INTEGER;
    total_page_views INTEGER;
    total_unique_visitors INTEGER;
BEGIN
    SELECT COUNT(*) INTO total_properties FROM public.properties;
    SELECT COUNT(*) INTO available_properties FROM public.properties WHERE status = 'disponible';
    
    SELECT COUNT(*) INTO total_leads FROM public.leads;
    SELECT COUNT(*) INTO new_leads FROM public.leads WHERE status = 'nouveau';
    
    SELECT COUNT(*) INTO total_page_views FROM public.page_views;
    
    SELECT COUNT(DISTINCT session_id) INTO total_unique_visitors FROM public.unique_views;
    
    result := json_build_object(
        'total_properties', total_properties,
        'available_properties', available_properties,
        'total_leads', total_leads,
        'new_leads', new_leads,
        'total_page_views', total_page_views,
        'total_unique_visitors', total_unique_visitors,
        'generated_at', now()
    );
    
    RETURN result;
END;
$function$;

-- Fix handle_property_interaction
CREATE OR REPLACE FUNCTION public.handle_property_interaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    CASE NEW.interaction_type
        WHEN 'view' THEN
            UPDATE public.properties
            SET view_count = view_count + 1,
                last_viewed_at = now()
            WHERE id = NEW.property_id;
        WHEN 'contact_click' THEN
            UPDATE public.properties
            SET contact_clicks = contact_clicks + 1
            WHERE id = NEW.property_id;
        WHEN 'whatsapp_click' THEN
            UPDATE public.properties
            SET whatsapp_clicks = whatsapp_clicks + 1
            WHERE id = NEW.property_id;
    END CASE;
    
    RETURN NEW;
END;
$function$;

-- Fix update_conversion_rate
CREATE OR REPLACE FUNCTION public.update_conversion_rate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    property_uuid UUID;
BEGIN
    IF TG_TABLE_NAME = 'property_interactions' THEN
        property_uuid := NEW.property_id;
    ELSIF TG_TABLE_NAME = 'unique_views' THEN
        property_uuid := NEW.property_id;
    END IF;
    
    UPDATE public.properties
    SET conversion_rate = public.calculate_conversion_rate(property_uuid)
    WHERE id = property_uuid;
    
    RETURN NEW;
END;
$function$;