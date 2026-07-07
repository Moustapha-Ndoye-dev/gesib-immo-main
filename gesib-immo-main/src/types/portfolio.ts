export type ServiceCategory = 'immo' | 'cleaning' | 'transport' | 'voyage';
export type PortfolioStatus = 'publié' | 'brouillon' | 'archivé';

export interface Portfolio {
  id: string;
  service_category: ServiceCategory;
  title: string;
  description: string;
  images: string[];
  videos: string[];
  project_date?: string;
  client_name?: string;
  location?: string;
  featured: boolean;
  status: PortfolioStatus;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PortfolioInsert extends Omit<Portfolio, 'id' | 'created_at' | 'updated_at'> {}
export interface PortfolioUpdate extends Partial<PortfolioInsert> {}
