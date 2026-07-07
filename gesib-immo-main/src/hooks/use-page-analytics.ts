import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useVisitorLogs } from './use-visitor-logs';

// Générer un ID de session unique
const generateSessionId = () => {
  if (typeof window !== 'undefined') {
    let sessionId = sessionStorage.getItem('gesib_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem('gesib_session_id', sessionId);
    }
    return sessionId;
  }
  return null;
};

// Récupérer l'IP du client via Edge Function
const getClientInfo = async () => {
  try {
    const response = await fetch('/api/v1/functions/get-client-ip', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        ip: data.ip,
        userAgent: data.userAgent,
        referer: data.referer
      };
    }
  } catch (error) {
    console.warn('Impossible de récupérer l\'IP:', error);
  }
  
  // Fallback si l'Edge Function ne fonctionne pas
  return {
    ip: null,
    userAgent: navigator.userAgent,
    referer: document.referrer
  };
};

export function usePageAnalytics() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [clientInfo, setClientInfo] = useState<any>(null);
  const [trackedPages, setTrackedPages] = useState<Set<string>>(new Set());
  const { logPageView } = useVisitorLogs();

  useEffect(() => {
    setSessionId(generateSessionId());
    
    // Récupérer les infos client (IP, etc.)
    getClientInfo().then(setClientInfo);
  }, []);

  const trackPageView = useCallback(async (pageName: string, additionalData?: any) => {
    if (!sessionId || trackedPages.has(pageName)) return;

    try {
      // Marquer la page comme trackée pour cette session
      setTrackedPages(prev => new Set(prev).add(pageName));

      // Enregistrer la vue de page dans l'ancienne table (pour compatibilité)
      await supabase
        .from('page_views')
        .insert({
          page_name: pageName,
          session_id: sessionId,
          user_agent: clientInfo?.userAgent || navigator.userAgent,
          referrer: clientInfo?.referer || document.referrer,
          ip_address: clientInfo?.ip || null,
          additional_data: additionalData
        });

      // Enregistrer dans la nouvelle table de logs
      await logPageView(pageName, additionalData);

      console.log('✅ Vue de page trackée:', pageName, 'IP:', clientInfo?.ip);
    } catch (error) {
      console.error('❌ Erreur lors du tracking de la page:', error);
    }
  }, [sessionId, clientInfo, trackedPages, logPageView]);

  const trackPropertyView = useCallback(async (propertyId: string) => {
    if (!sessionId) return;

    try {
      // 1. Vérifier si cette session a déjà vu cette propriété
      const { data: existingView } = await supabase
        .from('unique_views')
        .select('id')
        .eq('property_id', propertyId)
        .eq('session_id', sessionId)
        .single();

      if (existingView) {
        console.log('⚠️ Vue déjà trackée pour cette session:', propertyId);
        return;
      }

      // 2. Incrémenter le compteur de vues (une seule fois)
      await supabase.rpc('increment_property_counter', {
        property_uuid: propertyId,
        counter_type: 'view'
      });

      // 3. Tracker la vue unique
      await supabase.rpc('track_unique_view', {
        property_uuid: propertyId,
        session_id_param: sessionId
      });

      // 4. Enregistrer l'interaction détaillée avec IP
      await supabase
        .from('property_interactions')
        .insert({
          property_id: propertyId,
          interaction_type: 'view',
          user_agent: clientInfo?.userAgent || navigator.userAgent,
          ip_address: clientInfo?.ip || null,
        });

      // 5. Mettre à jour la date de dernière vue
      await supabase
        .from('properties')
        .update({ last_viewed_at: new Date().toISOString() })
        .eq('id', propertyId);

      console.log('✅ Vue de propriété trackée:', propertyId, 'IP:', clientInfo?.ip);
    } catch (error) {
      console.error('❌ Erreur lors du tracking de la vue de propriété:', error);
    }
  }, [sessionId, clientInfo]);

  return {
    trackPageView,
    trackPropertyView,
    sessionId,
    clientInfo
  };
}
