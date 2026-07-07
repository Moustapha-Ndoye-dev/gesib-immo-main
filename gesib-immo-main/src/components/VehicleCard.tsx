import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Car, Fuel, Gauge, Calendar } from 'lucide-react';
import { Vehicle } from '@/types/vehicle';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export const VehicleCard = ({ vehicle }: VehicleCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  const mainImage = vehicle.images?.[0] || '/placeholder.svg';

  return (
    <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={mainImage}
          alt={vehicle.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <Badge className="absolute top-3 right-3 bg-primary">
          {vehicle.status}
        </Badge>
      </div>

      <CardContent className="p-4 space-y-4">
        <div>
          <h3 className="font-bold text-lg text-foreground mb-1">
            {vehicle.brand} {vehicle.model}
          </h3>
          <p className="text-2xl font-bold text-primary">
            {formatPrice(vehicle.price)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{vehicle.year}</span>
          </div>
          {vehicle.mileage && (
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              <span>{new Intl.NumberFormat('fr-FR').format(vehicle.mileage)} km</span>
            </div>
          )}
          {vehicle.fuel_type && (
            <div className="flex items-center gap-2">
              <Fuel className="w-4 h-4" />
              <span className="capitalize">{vehicle.fuel_type}</span>
            </div>
          )}
          {vehicle.transmission && (
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4" />
              <span className="capitalize">{vehicle.transmission}</span>
            </div>
          )}
        </div>

        <Link to={`/biens/automobiles/${vehicle.id}`} className="block">
          <Button className="w-full">
            Voir les détails
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};
