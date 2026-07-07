import { useCallback } from 'react';
import { useVisitorLogs } from './use-visitor-logs';

export function useSimpleAnalytics() {
  const { logPageView, logPropertyView, logContactClick, logWhatsappClick } = useVisitorLogs();

  const trackView = useCallback(async (propertyId: string, propertyTitle: string) => {
    try {
      await logPropertyView(propertyId, propertyTitle);
      console.log('✅ Vue de propriété trackée:', propertyId);
    } catch (error) {
      console.error('❌ Erreur lors du tracking de la vue:', error);
    }
  }, [logPropertyView]);

  const trackContactClick = useCallback(async (propertyId: string, propertyTitle: string) => {
    try {
      await logContactClick(propertyId, propertyTitle);
      console.log('✅ Clic contact tracké:', propertyId);
    } catch (error) {
      console.error('❌ Erreur lors du tracking du clic contact:', error);
    }
  }, [logContactClick]);

  const trackWhatsappClick = useCallback(async (propertyId: string, propertyTitle: string) => {
    try {
      await logWhatsappClick(propertyId, propertyTitle);
      console.log('✅ Clic WhatsApp tracké:', propertyId);
    } catch (error) {
      console.error('❌ Erreur lors du tracking du clic WhatsApp:', error);
    }
  }, [logWhatsappClick]);

  const trackPageView = useCallback(async (pageName: string, additionalData?: Record<string, unknown>) => {
    try {
      await logPageView(pageName, additionalData);
      console.log('✅ Vue de page trackée:', pageName);
    } catch (error) {
      console.error('❌ Erreur lors du tracking de la page:', error);
    }
  }, [logPageView]);

  return {
    trackView,
    trackContactClick,
    trackWhatsappClick,
    trackPageView
  };
}
