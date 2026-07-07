export type FuelType = 'essence' | 'diesel' | 'hybride' | 'électrique';
export type Transmission = 'manuelle' | 'automatique';
export type VehicleCondition = 'neuf' | 'occasion' | 'très bon état' | 'bon état';
export type VehicleStatus = 'disponible' | 'vendu' | 'réservé' | 'suspendu';

export interface Vehicle {
  id: string;
  title: string;
  description?: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage?: number;
  fuel_type?: FuelType;
  transmission?: Transmission;
  condition?: VehicleCondition;
  color?: string;
  images: string[];
  features: string[];
  status: VehicleStatus;
  view_count: number;
  contact_clicks: number;
  whatsapp_clicks: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface VehicleInsert extends Omit<Vehicle, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'contact_clicks' | 'whatsapp_clicks'> {}
export interface VehicleUpdate extends Partial<VehicleInsert> {}

export interface VehicleFilters {
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  fuelType?: FuelType;
  transmission?: Transmission;
  minYear?: number;
  maxYear?: number;
}
