import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Settings {
  id: string;
  company_name: string;
  company_email: string;
  company_phone: string;
  whatsapp_phone: string;
  company_address: string;
  company_rccm: string;
  company_ninea: string;
  company_description: string;
  updated_at: string;
  updated_by: string | null;
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      setSettings(data);
    } catch (err) {
      console.error('Erreur lors du chargement des paramètres:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<Settings>) => {
    try {
      setError(null);

      // Récupérer les paramètres actuels si nécessaire
      let currentSettings = settings;
      if (!currentSettings?.id) {
        const { data: currentData, error: fetchError } = await supabase
          .from('settings')
          .select('*')
          .single();
        
        if (fetchError) {
          throw new Error(`Impossible de récupérer les paramètres: ${fetchError.message}`);
        }
        
        currentSettings = currentData;
        setSettings(currentData);
      }

      // Maintenant mettre à jour avec l'ID correct
      const { data, error } = await supabase
        .from('settings')
        .update(updates)
        .eq('id', currentSettings.id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setSettings(data);
      return data;
    } catch (err) {
      console.error('Erreur lors de la mise à jour des paramètres:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      throw err;
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    error,
    fetchSettings,
    updateSettings,
  };
}
