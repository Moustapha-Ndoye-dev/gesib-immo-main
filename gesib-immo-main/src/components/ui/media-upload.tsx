import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { X, Upload, FileVideo, Image as ImageIcon, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface MediaUploadProps {
  images: string[];
  videos: string[];
  onImagesChange: (images: string[]) => void;
  onVideosChange: (videos: string[]) => void;
  maxImages?: number;
  maxVideos?: number;
  className?: string;
  bucketName?: string;
  folderPath?: string;
}

export function MediaUpload({ 
  images, 
  videos,
  onImagesChange, 
  onVideosChange,
  maxImages = 10,
  maxVideos = 5,
  className = "",
  bucketName = 'portfolio-media',
  folderPath = 'uploads'
}: MediaUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadToSupabase = async (file: File, type: 'image' | 'video'): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${folderPath}/${type}s/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleFileSelect = async (files: FileList | null, type: 'image' | 'video') => {
    if (!files) return;

    const maxSize = 50 * 1024 * 1024; // 50MB
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      const isValidType = type === 'image' 
        ? file.type.startsWith('image/')
        : file.type.startsWith('video/');
      
      const isValidSize = file.size <= maxSize;
      
      if (!isValidType) {
        toast({
          title: "Erreur",
          description: `${file.name} n'est pas ${type === 'image' ? 'une image' : 'une vidéo'} valide`,
          variant: "destructive",
        });
      }
      
      if (!isValidSize) {
        toast({
          title: "Erreur",
          description: `${file.name} est trop volumineux (max 50MB)`,
          variant: "destructive",
        });
      }
      
      return isValidType && isValidSize;
    });

    if (validFiles.length === 0) return;

    const currentCount = type === 'image' ? images.length : videos.length;
    const maxCount = type === 'image' ? maxImages : maxVideos;

    if (currentCount + validFiles.length > maxCount) {
      toast({
        title: "Erreur",
        description: `Maximum ${maxCount} ${type === 'image' ? 'images' : 'vidéos'} autorisé(e)s`,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const uploadPromises = validFiles.map(async (file) => {
        try {
          return await uploadToSupabase(file, type);
        } catch (error) {
          console.error('Erreur upload:', error);
          // Fallback vers base64
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              resolve(e.target?.result as string);
            };
            reader.readAsDataURL(file);
          });
        }
      });

      const newUrls = await Promise.all(uploadPromises);
      
      if (type === 'image') {
        onImagesChange([...images, ...newUrls]);
      } else {
        onVideosChange([...videos, ...newUrls]);
      }
      
      toast({
        title: "Succès",
        description: `${validFiles.length} ${type === 'image' ? 'image(s)' : 'vidéo(s)'} ajoutée(s)`,
      });
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l'upload des fichiers",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    const videoFiles = files.filter(f => f.type.startsWith('video/'));
    
    if (imageFiles.length > 0) {
      const dt = new DataTransfer();
      imageFiles.forEach(f => dt.items.add(f));
      handleFileSelect(dt.files, 'image');
    }
    
    if (videoFiles.length > 0) {
      const dt = new DataTransfer();
      videoFiles.forEach(f => dt.items.add(f));
      handleFileSelect(dt.files, 'video');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const removeMedia = async (index: number, type: 'image' | 'video') => {
    const mediaList = type === 'image' ? images : videos;
    const mediaToRemove = mediaList[index];
    
    // Si c'est une URL Supabase Storage, supprimer le fichier
    if (mediaToRemove.includes('supabase.co/storage/v1/object/public/')) {
      try {
        const filePath = mediaToRemove.split(`/${bucketName}/`)[1];
        await supabase.storage
          .from(bucketName)
          .remove([filePath]);
      } catch (error) {
        console.error('Erreur lors de la suppression du fichier:', error);
      }
    }

    const newList = mediaList.filter((_, i) => i !== index);
    
    if (type === 'image') {
      onImagesChange(newList);
    } else {
      onVideosChange(newList);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Zone d'upload */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
          ${uploading ? 'opacity-50 pointer-events-none' : 'hover:border-primary hover:bg-primary/5'}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center space-y-4">
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">Upload en cours...</p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  Glissez-déposez vos images et vidéos ici
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  ou cliquez sur les boutons ci-dessous
                </p>
                <p className="text-xs text-muted-foreground">
                  Images et vidéos jusqu'à 50MB
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Ajouter des images
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <FileVideo className="w-4 h-4 mr-2" />
                  Ajouter des vidéos
                </Button>
              </div>
            </>
          )}
        </div>
        
        <input
          ref={imageInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files, 'image')}
          className="hidden"
        />
        
        <input
          ref={videoInputRef}
          type="file"
          multiple
          accept="video/*"
          onChange={(e) => handleFileSelect(e.target.files, 'video')}
          className="hidden"
        />
      </div>

      {/* Images */}
      {images.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Images ({images.length}/{maxImages})</Label>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <Card key={index} className="relative group">
                <CardContent className="p-2">
                  <div className="relative aspect-square rounded-lg overflow-hidden">
                    <img
                      src={image}
                      alt={`Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMedia(index, 'image');
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {videos.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Vidéos ({videos.length}/{maxVideos})</Label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((video, index) => (
              <Card key={index} className="relative group">
                <CardContent className="p-2">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                    <video
                      src={video}
                      className="w-full h-full object-contain"
                      controls
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMedia(index, 'video');
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={className}>{children}</label>;
}
