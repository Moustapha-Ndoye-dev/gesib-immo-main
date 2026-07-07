-- Politiques RLS pour le bucket vehicle-images
CREATE POLICY "Les images de véhicules sont accessibles publiquement"
ON storage.objects
FOR SELECT
USING (bucket_id = 'vehicle-images');

CREATE POLICY "Les admins peuvent uploader des images de véhicules"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'vehicle-images' 
  AND public.is_admin()
);

CREATE POLICY "Les admins peuvent mettre à jour des images de véhicules"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'vehicle-images' 
  AND public.is_admin()
);

CREATE POLICY "Les admins peuvent supprimer des images de véhicules"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'vehicle-images' 
  AND public.is_admin()
);

-- Politiques RLS pour le bucket portfolio-media
CREATE POLICY "Les médias de portfolio sont accessibles publiquement"
ON storage.objects
FOR SELECT
USING (bucket_id = 'portfolio-media');

CREATE POLICY "Les admins peuvent uploader des médias de portfolio"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'portfolio-media' 
  AND public.is_admin()
);

CREATE POLICY "Les admins peuvent mettre à jour des médias de portfolio"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'portfolio-media' 
  AND public.is_admin()
);

CREATE POLICY "Les admins peuvent supprimer des médias de portfolio"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'portfolio-media' 
  AND public.is_admin()
);