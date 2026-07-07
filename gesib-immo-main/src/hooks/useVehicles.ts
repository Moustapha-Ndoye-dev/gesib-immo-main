import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Vehicle, VehicleInsert, VehicleUpdate, VehicleFilters } from '@/types/vehicle';
import { useToast } from '@/hooks/use-toast';

export const useVehicles = (filters?: VehicleFilters) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('vehicles')
        .select('*')
        .eq('status', 'disponible')
        .order('created_at', { ascending: false });

      if (filters?.brand) query = query.eq('brand', filters.brand);
      if (filters?.minPrice) query = query.gte('price', filters.minPrice);
      if (filters?.maxPrice) query = query.lte('price', filters.maxPrice);
      if (filters?.fuelType) query = query.eq('fuel_type', filters.fuelType);
      if (filters?.transmission) query = query.eq('transmission', filters.transmission);
      if (filters?.minYear) query = query.gte('year', filters.minYear);
      if (filters?.maxYear) query = query.lte('year', filters.maxYear);

      const { data, error } = await query;
      
      if (error) throw error;
      setVehicles((data || []) as Vehicle[]);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les véhicules",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getVehicle = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const addVehicle = async (vehicle: VehicleInsert) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('vehicles')
        .insert([{ ...vehicle, created_by: user?.id }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule ajouté avec succès"
      });

      await fetchVehicles();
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

  const updateVehicle = async (id: string, updates: VehicleUpdate) => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule mis à jour avec succès"
      });

      await fetchVehicles();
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

  const deleteVehicle = async (id: string) => {
    try {
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Véhicule supprimé avec succès"
      });

      await fetchVehicles();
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

  const incrementViewCount = async (id: string) => {
    try {
      const { data } = await supabase
        .from('vehicles')
        .select('view_count')
        .eq('id', id)
        .single();

      if (data) {
        await supabase
          .from('vehicles')
          .update({ view_count: data.view_count + 1 })
          .eq('id', id);
      }
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [filters]);

  return {
    vehicles,
    loading,
    refetch: fetchVehicles,
    getVehicle,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    incrementViewCount
  };
};
