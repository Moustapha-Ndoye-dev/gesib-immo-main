import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Gauge, Palette, Fuel, Settings, CheckCircle } from "lucide-react";
import { Vehicle } from "@/types/vehicle";

interface VehiclePreviewModalProps {
  vehicle: Vehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const VehiclePreviewModal = ({ vehicle, open, onOpenChange }: VehiclePreviewModalProps) => {
  if (!vehicle) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{vehicle.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Images Gallery */}
          {vehicle.images && vehicle.images.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {vehicle.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${vehicle.title} - Image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
              ))}
            </div>
          )}

          {/* Price and Status */}
          <div className="flex items-center justify-between">
            <p className="text-3xl font-bold text-primary">{formatPrice(vehicle.price)}</p>
            <Badge variant={vehicle.status === 'disponible' ? 'default' : 'secondary'}>
              {vehicle.status}
            </Badge>
          </div>

          {/* Vehicle Details */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Année</p>
                <p className="font-semibold">{vehicle.year}</p>
              </div>
            </div>

            {vehicle.mileage && (
              <div className="flex items-center gap-2">
                <Gauge className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Kilométrage</p>
                  <p className="font-semibold">{vehicle.mileage.toLocaleString()} km</p>
                </div>
              </div>
            )}

            {vehicle.fuel_type && (
              <div className="flex items-center gap-2">
                <Fuel className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Carburant</p>
                  <p className="font-semibold">{vehicle.fuel_type}</p>
                </div>
              </div>
            )}

            {vehicle.transmission && (
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Transmission</p>
                  <p className="font-semibold">{vehicle.transmission}</p>
                </div>
              </div>
            )}

            {vehicle.color && (
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Couleur</p>
                  <p className="font-semibold">{vehicle.color}</p>
                </div>
              </div>
            )}

            {vehicle.condition && (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">État</p>
                  <p className="font-semibold">{vehicle.condition}</p>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          {vehicle.description && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-line">{vehicle.description}</p>
            </div>
          )}

          {/* Features */}
          {vehicle.features && vehicle.features.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Caractéristiques</h3>
              <div className="grid grid-cols-2 gap-2">
                {vehicle.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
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
