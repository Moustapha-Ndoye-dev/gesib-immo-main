-- Phase 1: Update company settings with new contact information
UPDATE public.settings SET
  company_email = 'info@gesibimmo.com',
  company_phone = '77 063 76 34',
  whatsapp_phone = '77 063 76 34',
  updated_at = now()
WHERE id = (SELECT id FROM public.settings LIMIT 1);

-- Phase 2: Add lead_type column to leads table for quote requests
ALTER TABLE public.leads 
ADD COLUMN IF NOT EXISTS lead_type TEXT DEFAULT 'contact';

COMMENT ON COLUMN public.leads.lead_type IS 'Type de demande: contact, devis_gratuit, etc.';

-- Phase 3: Extend services table with new fields for dynamic content management
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS videos TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS contact_name TEXT,
ADD COLUMN IF NOT EXISTS contact_phone TEXT,
ADD COLUMN IF NOT EXISTS contact_email TEXT,
ADD COLUMN IF NOT EXISTS whatsapp_message TEXT,
ADD COLUMN IF NOT EXISTS subtitle TEXT,
ADD COLUMN IF NOT EXISTS gradient TEXT;

-- Add unique constraint on service name if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'services_name_key'
  ) THEN
    ALTER TABLE public.services ADD CONSTRAINT services_name_key UNIQUE (name);
  END IF;
END $$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leads_lead_type ON public.leads(lead_type);
CREATE INDEX IF NOT EXISTS idx_services_status ON public.services(status);
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category);