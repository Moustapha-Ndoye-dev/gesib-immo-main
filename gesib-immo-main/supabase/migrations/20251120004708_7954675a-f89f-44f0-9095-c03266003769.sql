-- Fix the last remaining function without search_path set
-- This addresses the SUPA_function_search_path_mutable security warning

CREATE OR REPLACE FUNCTION public.update_visitor_logs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$;