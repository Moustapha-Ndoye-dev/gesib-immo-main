-- Create storage bucket for service media
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-media', 'service-media', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for service-media bucket using DO blocks
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Public can view service media' 
    AND tablename = 'objects' 
    AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Public can view service media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'service-media');
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Admins can upload service media' 
    AND tablename = 'objects' 
    AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Admins can upload service media"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'service-media' AND is_admin());
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Admins can update service media' 
    AND tablename = 'objects' 
    AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Admins can update service media"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'service-media' AND is_admin());
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Admins can delete service media' 
    AND tablename = 'objects' 
    AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Admins can delete service media"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'service-media' AND is_admin());
  END IF;
END $$;