-- Create user profiles table for admin accounts
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create properties table
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  price BIGINT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('vente', 'location')),
  property_type TEXT NOT NULL CHECK (property_type IN ('appartement', 'maison', 'bureau', 'terrain')),
  surface INTEGER NOT NULL,
  rooms INTEGER NOT NULL,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  status TEXT DEFAULT 'disponible' CHECK (status IN ('disponible', 'vendu', 'loue', 'suspendu')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create services table
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('immo', 'cleaning', 'transport', 'voyage')),
  description TEXT NOT NULL,
  price TEXT NOT NULL,
  image TEXT,
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  status TEXT DEFAULT 'actif' CHECK (status IN ('actif', 'inactif')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create leads table
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  service TEXT NOT NULL,
  property_id UUID REFERENCES public.properties(id),
  message TEXT NOT NULL,
  status TEXT DEFAULT 'nouveau' CHECK (status IN ('nouveau', 'contacte', 'qualifie', 'converti')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create settings table
CREATE TABLE public.settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT DEFAULT 'GESIB IMMO',
  company_email TEXT DEFAULT 'gesibdkr2020@gmail.com',
  company_phone TEXT DEFAULT '33 864 46 56',
  company_address TEXT DEFAULT 'Cité Mixta, Îlot 33 E02 en face Cité Damel, Dakar',
  company_rccm TEXT DEFAULT 'SN DKR 2021 A 18567',
  company_ninea TEXT DEFAULT '006584397',
  company_description TEXT DEFAULT 'GESIB (Global Entrepreneurship Innovation Bâtiment) est une entreprise multiservices sénégalaise positionnée comme un "interlocuteur unique" pour divers besoins professionnels.',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies for admin access
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update profiles" ON public.profiles
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can view all properties" ON public.properties
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert properties" ON public.properties
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update properties" ON public.properties
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete properties" ON public.properties
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view all services" ON public.services
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert services" ON public.services
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update services" ON public.services
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete services" ON public.services
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view all leads" ON public.leads
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can insert leads" ON public.leads
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update leads" ON public.leads
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete leads" ON public.leads
  FOR DELETE USING (public.is_admin());

CREATE POLICY "Admins can view settings" ON public.settings
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update settings" ON public.settings
  FOR UPDATE USING (public.is_admin());

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER handle_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Insert default settings
INSERT INTO public.settings (id) VALUES (gen_random_uuid());

-- Create trigger to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Admin User'),
    'admin'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();