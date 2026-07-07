import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';
import { z } from 'zod';

type Property = Database['public']['Tables']['properties']['Row'];
type Service = Database['public']['Tables']['services']['Row'];
type Lead = Database['public']['Tables']['leads']['Row'];
type Settings = Database['public']['Tables']['settings']['Row'];

type PropertyInsert = Database['public']['Tables']['properties']['Insert'];
type ServiceInsert = Database['public']['Tables']['services']['Insert'];
type LeadInsert = Database['public']['Tables']['leads']['Insert'];

// Settings hook
export function useSettings() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .single();

      if (error) {
        console.error('Erreur lors du chargement des paramètres:', error);
        return;
      }

      setSettings(data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: any) => {
    try {
      // Validate input data
      const validated = settingsSchema.parse(newSettings);
      
      const { error } = await supabase
        .from('settings')
        .update(validated)
        .eq('id', settings?.id);

      if (error) throw error;

      await fetchSettings();
      return { success: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        return { success: false, error: new Error(error.errors[0].message) };
      }
      console.error('Erreur lors de la mise à jour des paramètres:', error);
      return { success: false, error };
    }
  };

  return { settings, loading, updateSettings, refetch: fetchSettings };
}

// Properties hook
export function useProperties() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des biens:', error);
        return;
      }

      setProperties(data || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const addProperty = async (propertyData: any) => {
    try {
      // Validate input data
      const validated = propertySchema.parse(propertyData);
      
      const { error } = await supabase
        .from('properties')
        .insert([validated as PropertyInsert]);

      if (error) throw error;

      await fetchProperties();
      return { success: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        return { success: false, error: new Error(error.errors[0].message) };
      }
      console.error('Erreur lors de l\'ajout du bien:', error);
      return { success: false, error };
    }
  };

  const updateProperty = async (id: string, propertyData: any) => {
    try {
      // Validate input data (partial update allowed)
      const validated = propertySchema.partial().parse(propertyData);
      
      const { error } = await supabase
        .from('properties')
        .update(validated)
        .eq('id', id);

      if (error) throw error;

      await fetchProperties();
      return { success: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        return { success: false, error: new Error(error.errors[0].message) };
      }
      console.error('Erreur lors de la mise à jour du bien:', error);
      return { success: false, error };
    }
  };

  const deleteProperty = async (id: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchProperties();
      return { success: true };
    } catch (error) {
      console.error('Erreur lors de la suppression du bien:', error);
      return { success: false, error };
    }
  };

  const getProperty = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      return { success: true, data };
    } catch (error) {
      console.error('Erreur lors du chargement du bien:', error);
      return { success: false, error };
    }
  };

  return {
    properties,
    loading,
    fetchProperties,
    addProperty,
    updateProperty,
    deleteProperty,
    getProperty
  };
}

// Validation schemas
const propertySchema = z.object({
  title: z.string().trim().min(10, "Title must be at least 10 characters").max(200, "Title must be less than 200 characters"),
  description: z.string().trim().max(2000, "Description must be less than 2000 characters").optional().nullable(),
  price: z.number().int().positive("Price must be positive").max(10000000000, "Price is unrealistically high"),
  surface: z.number().int().positive("Surface must be positive").max(100000, "Surface is unrealistically large"),
  rooms: z.number().int().positive("Rooms must be positive").max(50, "Number of rooms is unrealistic"),
  location: z.string().trim().min(3, "Location must be at least 3 characters").max(200, "Location must be less than 200 characters"),
  type: z.enum(['vente', 'location'], { errorMap: () => ({ message: "Type must be 'vente' or 'location'" }) }),
  property_type: z.enum(['appartement', 'maison', 'bureau', 'terrain', 'commerce'], { errorMap: () => ({ message: "Invalid property type" }) }),
  images: z.array(z.string().url("Invalid image URL")).max(20, "Too many images").optional().nullable(),
  status: z.enum(['disponible', 'loué', 'vendu']).optional()
});

const settingsSchema = z.object({
  company_name: z.string().trim().min(2, "Company name too short").max(100, "Company name too long").optional(),
  company_email: z.string().trim().email("Invalid email address").max(255, "Email too long").optional(),
  company_phone: z.string().trim().regex(/^[+]?[0-9\s-]{10,20}$/, "Invalid phone number format").optional(),
  company_address: z.string().trim().max(500, "Address too long").optional(),
  company_rccm: z.string().trim().max(100, "RCCM too long").optional(),
  company_ninea: z.string().trim().max(100, "NINEA too long").optional(),
  company_description: z.string().trim().max(1000, "Description too long").optional(),
  whatsapp_phone: z.string().trim().regex(/^[+]?[0-9\s-]{10,20}$/, "Invalid WhatsApp phone format").optional().nullable()
});

const serviceSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(100, "Name must be less than 100 characters"),
  category: z.string().trim().min(2, "Category must be at least 2 characters").max(50, "Category must be less than 50 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(1000, "Description must be less than 1000 characters"),
  price: z.string().trim().min(1, "Price is required").max(50, "Price must be less than 50 characters"),
  image: z.string().url("Invalid image URL").optional().nullable(),
  features: z.array(z.string().max(200, "Feature too long")).max(20, "Too many features").optional(),
  status: z.enum(['actif', 'inactif']).optional()
});

const leadSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().regex(/^[+]?[0-9\s-]{10,20}$/, "Invalid phone number format"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000, "Message must be less than 1000 characters"),
  service: z.string().min(1, "Service is required"),
  property_id: z.string().uuid().optional().nullable(),
  lead_type: z.enum(['contact', 'devis_gratuit']).optional(),
  status: z.enum(['nouveau', 'en_cours', 'traité', 'annulé']).optional()
});

// Leads hook
export function useLeads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des leads:', error);
        return;
      }

      setLeads(data || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const addLead = async (leadData: any) => {
    try {
      // Validate input data
      const validated = leadSchema.parse(leadData);
      
      const { error } = await supabase
        .from('leads')
        .insert([validated as LeadInsert]);

      if (error) throw error;

      await fetchLeads();
      return { success: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        return { success: false, error: new Error(error.errors[0].message) };
      }
      console.error('Erreur lors de l\'ajout du lead:', error);
      return { success: false, error };
    }
  };

  const updateLead = async (id: string, leadData: any) => {
    try {
      // Validate input data (partial update allowed)
      const validated = leadSchema.partial().parse(leadData);
      
      const { error } = await supabase
        .from('leads')
        .update(validated)
        .eq('id', id);

      if (error) throw error;

      await fetchLeads();
      return { success: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', error.errors);
        return { success: false, error: new Error(error.errors[0].message) };
      }
      console.error('Erreur lors de la mise à jour du lead:', error);
      return { success: false, error };
    }
  };

  const deleteLead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchLeads();
      return { success: true };
    } catch (error) {
      console.error('Erreur lors de la suppression du lead:', error);
      return { success: false, error };
    }
  };

  return {
    leads,
    loading,
    fetchLeads,
    addLead,
    updateLead,
    deleteLead
  };
}

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServices(data || []);
    } catch (error: any) {
      // Gestion complète de l'erreur : log, notification utilisateur et réinitialisation de l'état
      console.error('Erreur lors du chargement des services:', error);
      setServices([]); // Réinitialiser à un état vide en cas d'erreur
      toast({
        title: "Erreur",
        description: "Impossible de charger les services",
        variant: "destructive",
      });
      // L'erreur est complètement gérée ici, pas besoin de la relancer
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const addService = async (service: Omit<ServiceInsert, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    try {
      // Validate input data
      const validated = serviceSchema.parse(service);
      
      const { data, error } = await supabase
        .from('services')
        .insert([validated as ServiceInsert])
        .select()
        .single();

      if (error) throw error;
      
      setServices(prev => [data, ...prev]);
      toast({
        title: "Succès",
        description: "Service ajouté avec succès",
      });
      return { data, error: null };
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Erreur de validation",
          description: error.errors[0].message,
          variant: "destructive",
        });
        return { data: null, error: new Error(error.errors[0].message) };
      }
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
      return { data: null, error };
    }
  };

  const updateService = async (id: string, updates: Partial<Service>) => {
    try {
      // Validate input data (partial update allowed)
      const validated = serviceSchema.partial().parse(updates);
      
      const { data, error } = await supabase
        .from('services')
        .update(validated)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setServices(prev => prev.map(s => s.id === id ? data : s));
      toast({
        title: "Succès",
        description: "Service mis à jour",
      });
      return { data, error: null };
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Erreur de validation",
          description: error.errors[0].message,
          variant: "destructive",
        });
        return { data: null, error: new Error(error.errors[0].message) };
      }
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
      return { data: null, error };
    }
  };

  const deleteService = async (id: string) => {
    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setServices(prev => prev.filter(s => s.id !== id));
      toast({
        title: "Succès",
        description: "Service supprimé",
      });
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
      return { error };
    }
  };

  return {
    services,
    loading,
    addService,
    updateService,
    deleteService,
    refetch: fetchServices,
  };
}