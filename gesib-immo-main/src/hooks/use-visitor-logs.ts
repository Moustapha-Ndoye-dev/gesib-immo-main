import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

// Récupérer l'IP via Edge Function
const fetchIpFromEdgeFunction = async (): Promise<string | null> => {
  try {
    const response = await fetch('/api/v1/functions/get-client-ip', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.ok) {
      const ipData = await response.json();
      console.log('✅ IP récupérée via Edge Function:', ipData.ip);
      return ipData.ip;
    }
    console.warn('⚠️ Edge Function non disponible, code:', response.status);
    return null;
  } catch (error) {
    console.warn('⚠️ Erreur Edge Function:', error);
    return null;
  }
};

// Récupérer l'IP via service externe
const fetchIpFromExternal = async (): Promise<string | null> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json', {
      method: 'GET'
    });
    
    if (response.ok) {
      const ipInfo = await response.json();
      console.log('✅ IP récupérée via ipify:', ipInfo.ip);
      return ipInfo.ip;
    }
    return null;
  } catch (error) {
    console.warn('⚠️ Impossible de récupérer l\'IP via ipify:', error);
    return null;
  }
};

// Récupérer la géolocalisation
const fetchGeolocation = async (ip: string): Promise<{ country: string | null; city: string | null }> => {
  try {
    const response = await fetch(`https://ipapi.co/${ip}/json/`);
    
    if (response.ok) {
      const geoData = await response.json();
      console.log('✅ Géolocalisation récupérée:', geoData.country_name, geoData.city);
      return {
        country: geoData.country_name || null,
        city: geoData.city || null
      };
    }
    return { country: null, city: null };
  } catch (error) {
    console.warn('⚠️ Impossible de récupérer la géolocalisation:', error);
    return { country: null, city: null };
  }
};

// Détecter le type d'appareil
const getDeviceType = (userAgent: string): string => {
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const isTablet = /iPad|Android(?=.*\bMobile\b)/i.test(userAgent);
  
  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  return 'desktop';
};

// Détecter le navigateur
const getBrowser = (userAgent: string): string => {
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  return 'Unknown';
};

// Détecter l'OS
const getOperatingSystem = (userAgent: string): string => {
  if (userAgent.includes('Windows')) return 'Windows';
  if (userAgent.includes('Mac')) return 'macOS';
  if (userAgent.includes('Linux')) return 'Linux';
  if (userAgent.includes('Android')) return 'Android';
  if (userAgent.includes('iOS')) return 'iOS';
  return 'Unknown';
};

// Créer les informations par défaut
const getDefaultClientInfo = () => ({
  ip: null,
  userAgent: navigator.userAgent,
  referer: document.referrer,
  language: navigator.language,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  screenResolution: `${screen.width}x${screen.height}`,
  deviceType: 'unknown',
  browser: 'Unknown',
  os: 'Unknown',
  country: null,
  city: null
});

// Récupérer les informations détaillées du client
const getClientInfo = async () => {
  try {
    // Récupérer l'IP
    let ip = await fetchIpFromEdgeFunction();
    if (!ip || ip === 'unknown') {
      ip = await fetchIpFromExternal();
    }

    // Récupérer la géolocalisation si on a une IP
    let country = null;
    let city = null;
    if (ip && ip !== 'unknown') {
      const geoData = await fetchGeolocation(ip);
      country = geoData.country;
      city = geoData.city;
    }
    
    // Informations du navigateur
    const userAgent = navigator.userAgent;
    const language = navigator.language;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const screenResolution = `${screen.width}x${screen.height}`;
    
    const deviceType = getDeviceType(userAgent);
    const browser = getBrowser(userAgent);
    const os = getOperatingSystem(userAgent);
    
    const result = {
      ip: ip || null,
      userAgent,
      referer: document.referrer,
      language,
      timezone,
      screenResolution,
      deviceType,
      browser,
      os,
      country,
      city
    };

    console.log('📊 Informations client collectées:', {
      ip: result.ip,
      country: result.country,
      city: result.city,
      deviceType: result.deviceType,
      browser: result.browser,
      os: result.os
    });

    return result;
  } catch (error) {
    console.warn('❌ Erreur lors de la récupération des infos client:', error);
    return getDefaultClientInfo();
  }
};

export function useVisitorLogs() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [clientInfo, setClientInfo] = useState<any>(null);

  useEffect(() => {
    setSessionId(generateSessionId());
    getClientInfo().then(setClientInfo);
  }, []);

  const logVisitor = useCallback(async (data: {
    pageName: string;
    pageUrl?: string;
    propertyId?: string;
    interactionType: 'page_view' | 'property_view' | 'contact_click' | 'whatsapp_click' | 'search' | 'filter';
    additionalData?: any;
  }) => {
    if (!sessionId || !clientInfo) return;

    try {
      await supabase
        .from('visitor_logs')
        .insert({
          session_id: sessionId,
          ip_address: clientInfo.ip,
          user_agent: clientInfo.userAgent,
          referrer: clientInfo.referer,
          page_name: data.pageName,
          page_url: data.pageUrl || window.location.href,
          property_id: data.propertyId || null,
          interaction_type: data.interactionType,
          country: clientInfo.country,
          city: clientInfo.city,
          device_type: clientInfo.deviceType,
          browser: clientInfo.browser,
          os: clientInfo.os,
          screen_resolution: clientInfo.screenResolution,
          language: clientInfo.language,
          timezone: clientInfo.timezone,
          additional_data: data.additionalData || null
        });

      console.log('✅ Log visiteur enregistré:', data.pageName, data.interactionType);
    } catch (error) {
      console.error('❌ Erreur lors de l\'enregistrement du log:', error);
    }
  }, [sessionId, clientInfo]);

  const logPageView = useCallback(async (pageName: string, additionalData?: any) => {
    await logVisitor({
      pageName,
      pageUrl: window.location.href,
      interactionType: 'page_view',
      additionalData
    });
  }, [logVisitor]);

  const logPropertyView = useCallback(async (propertyId: string, propertyTitle: string) => {
    await logVisitor({
      pageName: `Détails du bien: ${propertyTitle}`,
      pageUrl: window.location.href,
      propertyId,
      interactionType: 'property_view',
      additionalData: { property_title: propertyTitle }
    });
  }, [logVisitor]);

  const logContactClick = useCallback(async (propertyId: string, propertyTitle: string) => {
    await logVisitor({
      pageName: `Contact - ${propertyTitle}`,
      pageUrl: window.location.href,
      propertyId,
      interactionType: 'contact_click',
      additionalData: { property_title: propertyTitle }
    });
  }, [logVisitor]);

  const logWhatsappClick = useCallback(async (propertyId: string, propertyTitle: string) => {
    await logVisitor({
      pageName: `WhatsApp - ${propertyTitle}`,
      pageUrl: window.location.href,
      propertyId,
      interactionType: 'whatsapp_click',
      additionalData: { property_title: propertyTitle }
    });
  }, [logVisitor]);

  const logSearch = useCallback(async (searchTerm: string, resultsCount: number) => {
    await logVisitor({
      pageName: 'Recherche',
      pageUrl: window.location.href,
      interactionType: 'search',
      additionalData: { 
        search_term: searchTerm, 
        results_count: resultsCount 
      }
    });
  }, [logVisitor]);

  const logFilter = useCallback(async (filterType: string, filterValue: string) => {
    await logVisitor({
      pageName: 'Filtres',
      pageUrl: window.location.href,
      interactionType: 'filter',
      additionalData: { 
        filter_type: filterType, 
        filter_value: filterValue 
      }
    });
  }, [logVisitor]);

  return {
    logPageView,
    logPropertyView,
    logContactClick,
    logWhatsappClick,
    logSearch,
    logFilter,
    sessionId,
    clientInfo
  };
}
