import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Portfolio, PortfolioInsert, PortfolioUpdate, ServiceCategory } from '@/types/portfolio';
import { useToast } from '@/hooks/use-toast';

export const usePortfolio = (category?: ServiceCategory) => {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPortfolios = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('portfolios')
        .select('*')
        .eq('status', 'publié')
        .order('project_date', { ascending: false });

      if (category) {
        query = query.eq('service_category', category);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setPortfolios((data || []) as Portfolio[]);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les réalisations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addPortfolio = async (portfolio: PortfolioInsert) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('portfolios')
        .insert([{ ...portfolio, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Réalisation ajoutée avec succès"
      });

      await fetchPortfolios();
      return { data, error: null };
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
      return { data: null, error };
    }
  };

  const updatePortfolio = async (id: string, updates: PortfolioUpdate) => {
    try {
      const { data, error } = await supabase
        .from('portfolios')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Réalisation mise à jour avec succès"
      });

      await fetchPortfolios();
      return { data, error: null };
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
      return { data: null, error };
    }
  };

  const deletePortfolio = async (id: string) => {
    try {
      const { error } = await supabase
        .from('portfolios')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Réalisation supprimée avec succès"
      });

      await fetchPortfolios();
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
      return { error };
    }
  };

  useEffect(() => {
    fetchPortfolios();
  }, [category]);

  return {
    portfolios,
    loading,
    refetch: fetchPortfolios,
    addPortfolio,
    updatePortfolio,
    deletePortfolio
  };
};
