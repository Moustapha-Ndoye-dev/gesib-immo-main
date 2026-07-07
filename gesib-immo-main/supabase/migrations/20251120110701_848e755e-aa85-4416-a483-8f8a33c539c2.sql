-- Create portfolios table for service realizations
CREATE TABLE IF NOT EXISTS public.portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_category TEXT NOT NULL CHECK (service_category IN ('immo', 'cleaning', 'transport', 'voyage')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  videos TEXT[] DEFAULT ARRAY[]::TEXT[],
  project_date DATE,
  client_name TEXT,
  location TEXT,
  featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'publié' CHECK (status IN ('publié', 'brouillon', 'archivé')),
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for portfolios
CREATE INDEX IF NOT EXISTS idx_portfolios_category ON public.portfolios(service_category);
CREATE INDEX IF NOT EXISTS idx_portfolios_status ON public.portfolios(status);
CREATE INDEX IF NOT EXISTS idx_portfolios_featured ON public.portfolios(featured);

-- Enable RLS on portfolios
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

-- RLS Policies for portfolios
CREATE POLICY "Public can view published portfolios"
  ON public.portfolios
  FOR SELECT
  USING (status = 'publié');

CREATE POLICY "Admins can view all portfolios"
  ON public.portfolios
  FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert portfolios"
  ON public.portfolios
  FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update portfolios"
  ON public.portfolios
  FOR UPDATE
  USING (is_admin());

CREATE POLICY "Admins can delete portfolios"
  ON public.portfolios
  FOR DELETE
  USING (is_admin());

-- Create vehicles table for automobile listings
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1900 AND year <= EXTRACT(YEAR FROM NOW()) + 1),
  price BIGINT NOT NULL CHECK (price >= 0),
  mileage INTEGER CHECK (mileage >= 0),
  fuel_type TEXT CHECK (fuel_type IN ('essence', 'diesel', 'hybride', 'électrique')),
  transmission TEXT CHECK (transmission IN ('manuelle', 'automatique')),
  condition TEXT CHECK (condition IN ('neuf', 'occasion', 'très bon état', 'bon état')),
  color TEXT,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  status TEXT DEFAULT 'disponible' CHECK (status IN ('disponible', 'vendu', 'réservé', 'suspendu')),
  view_count INTEGER DEFAULT 0,
  contact_clicks INTEGER DEFAULT 0,
  whatsapp_clicks INTEGER DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for vehicles
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON public.vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON public.vehicles(brand);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON public.vehicles(price);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON public.vehicles(year);

-- Enable RLS on vehicles
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vehicles
CREATE POLICY "Public can view available vehicles"
  ON public.vehicles
  FOR SELECT
  USING (status = 'disponible');

CREATE POLICY "Admins can view all vehicles"
  ON public.vehicles
  FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert vehicles"
  ON public.vehicles
  FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update vehicles"
  ON public.vehicles
  FOR UPDATE
  USING (is_admin());

CREATE POLICY "Admins can delete vehicles"
  ON public.vehicles
  FOR DELETE
  USING (is_admin());

-- Create storage bucket for portfolio media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'vehicle-images',
  'vehicle-images',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies for portfolio-media bucket
CREATE POLICY "Public can view portfolio media"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'portfolio-media');

CREATE POLICY "Admins can upload portfolio media"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'portfolio-media' AND is_admin());

CREATE POLICY "Admins can update portfolio media"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'portfolio-media' AND is_admin());

CREATE POLICY "Admins can delete portfolio media"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'portfolio-media' AND is_admin());

-- RLS Policies for vehicle-images bucket
CREATE POLICY "Public can view vehicle images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'vehicle-images');

CREATE POLICY "Admins can upload vehicle images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'vehicle-images' AND is_admin());

CREATE POLICY "Admins can update vehicle images"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'vehicle-images' AND is_admin());

CREATE POLICY "Admins can delete vehicle images"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'vehicle-images' AND is_admin());

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_portfolios_updated_at
  BEFORE UPDATE ON public.portfolios
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();