import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Home, Maximize, BedDouble } from "lucide-react";
import { Property } from "@/types/property";

interface PropertyPreviewModalProps {
  property: Property | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PropertyPreviewModal = ({ property, open, onOpenChange }: PropertyPreviewModalProps) => {
  if (!property) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getPropertyTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'appartement': 'Appartement',
      'maison': 'Maison',
      'bureau': 'Bureau',
      'terrain': 'Terrain'
    };
    return types[type] || type;
  };

  const getTransactionTypeLabel = (type: string) => {
    return type === 'vente' ? 'À vendre' : 'À louer';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{property.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Images Gallery */}
          {property.images && property.images.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {property.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${property.title} - Image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
              ))}
            </div>
          )}

          {/* Price and Status */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-3xl font-bold text-primary">{formatPrice(property.price)}</p>
            <div className="flex gap-2">
              <Badge variant="outline">{getTransactionTypeLabel(property.type)}</Badge>
              <Badge variant={property.status === 'disponible' ? 'default' : 'secondary'}>
                {property.status}
              </Badge>
            </div>
          </div>

          {/* Property Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Localisation</p>
                <p className="font-semibold text-sm">{property.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <p className="font-semibold">{getPropertyTypeLabel(property.property_type)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Maximize className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Surface</p>
                <p className="font-semibold">{property.surface} m²</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <BedDouble className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Pièces</p>
                <p className="font-semibold">{property.rooms}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-line">{property.description}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button className="flex-1">
              Contacter
            </Button>
            <Button variant="outline" className="flex-1">
              WhatsApp
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
