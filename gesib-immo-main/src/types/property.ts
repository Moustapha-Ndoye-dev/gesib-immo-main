export type PropertyType = 'vente' | 'location';
export type PropertyCategory = 'appartement' | 'maison' | 'bureau' | 'terrain';
export type PropertyStatus = 'disponible' | 'vendu' | 'loue' | 'suspendu';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: PropertyType;
  property_type: PropertyCategory;
  surface: number;
  rooms: number;
  images: string[];
  status: PropertyStatus;
  created_at: string;
  updated_at: string;
}
