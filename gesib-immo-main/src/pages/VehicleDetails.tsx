import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { useVehicles } from '@/hooks/useVehicles';
import { Vehicle } from '@/types/vehicle';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Gauge, 
  Fuel, 
  Car,
  Palette,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSettings } from '@/hooks/use-settings';

export default function VehicleDetails() {
  const { id } = useParams<{ id: string }>();
  const { getVehicle, incrementViewCount } = useVehicles();
  const { settings } = useSettings();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const loadVehicle = async () => {
      if (!id) return;
      
      const { data } = await getVehicle(id);
      if (data) {
        setVehicle(data as Vehicle);
        await incrementViewCount(id);
      }
      setLoading(false);
    };

    loadVehicle();
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  const handleContactClick = () => {
    if (vehicle) {
      // Increment contact clicks
      // You could add this functionality to the hook
    }
  };

  const handleWhatsAppClick = () => {
    if (!vehicle || !settings) return;
    
    const phone = settings.whatsapp_phone || settings.company_phone || '';
    const message = `Bonjour, je suis intéressé par le véhicule: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`;
    const whatsappUrl = `https://wa.me/${phone.replace(/\s/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-96 w-full mb-8" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2" />
        </div>
        <Footer />
      </>
    );
  }

  if (!vehicle) {
    return (
      <>
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Véhicule non trouvé</h1>
          <Link to="/biens/automobiles">
            <Button>Retour à la liste</Button>
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <SimpleSEO
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year} - GESIB Transport`}
        description={vehicle.description || `${vehicle.brand} ${vehicle.model} ${vehicle.year} à vendre - ${formatPrice(vehicle.price)}`}
      />

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-grow">
          <div className="container mx-auto px-4 py-8">
            {/* Back Button */}
            <Link to="/biens/automobiles">
              <Button variant="ghost" className="mb-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour aux véhicules
              </Button>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Images Section */}
              <div className="lg:col-span-2 space-y-4">
                <div className="aspect-[16/10] rounded-lg overflow-hidden">
                  <img
                    src={vehicle.images[selectedImage] || '/placeholder.svg'}
                    alt={vehicle.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {vehicle.images.length > 1 && (
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                    {vehicle.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage === index ? 'border-primary' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${vehicle.title} - ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details Section */}
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <Badge className="mb-2">{vehicle.status}</Badge>
                      <h1 className="text-3xl font-bold text-foreground mb-2">
                        {vehicle.brand} {vehicle.model}
                      </h1>
                      <p className="text-4xl font-bold text-primary">
                        {formatPrice(vehicle.price)}
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          Année
                        </span>
                        <span className="font-semibold">{vehicle.year}</span>
                      </div>

                      {vehicle.mileage && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <Gauge className="w-4 h-4" />
                            Kilométrage
                          </span>
                          <span className="font-semibold">
                            {new Intl.NumberFormat('fr-FR').format(vehicle.mileage)} km
                          </span>
                        </div>
                      )}

                      {vehicle.fuel_type && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <Fuel className="w-4 h-4" />
                            Carburant
                          </span>
                          <span className="font-semibold capitalize">{vehicle.fuel_type}</span>
                        </div>
                      )}

                      {vehicle.transmission && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <Car className="w-4 h-4" />
                            Transmission
                          </span>
                          <span className="font-semibold capitalize">{vehicle.transmission}</span>
                        </div>
                      )}

                      {vehicle.color && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <Palette className="w-4 h-4" />
                            Couleur
                          </span>
                          <span className="font-semibold capitalize">{vehicle.color}</span>
                        </div>
                      )}

                      {vehicle.condition && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">État</span>
                          <Badge variant="outline" className="capitalize">
                            {vehicle.condition}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <Separator />

                    {/* Contact Buttons */}
                    <div className="space-y-2">
                      <Button 
                        className="w-full" 
                        size="lg"
                        onClick={handleWhatsAppClick}
                      >
                        Contacter via WhatsApp
                      </Button>
                      
                      {settings?.company_phone && (
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={handleContactClick}
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          Appeler
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Description & Features */}
            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {vehicle.description && (
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-bold mb-4">Description</h2>
                      <p className="text-muted-foreground whitespace-pre-line">
                        {vehicle.description}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {vehicle.features && vehicle.features.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-bold mb-4">Équipements</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {vehicle.features.map((feature, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Contact Info Card */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4">Informations de contact</h2>
                  <div className="space-y-4">
                    {settings?.company_phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">Téléphone</p>
                          <p className="text-muted-foreground">{settings.company_phone}</p>
                        </div>
                      </div>
                    )}
                    
                    {settings?.company_email && (
                      <div className="flex items-start gap-3">
                        <Mail className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">Email</p>
                          <p className="text-muted-foreground">{settings.company_email}</p>
                        </div>
                      </div>
                    )}

                    {settings?.company_address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">Adresse</p>
                          <p className="text-muted-foreground">{settings.company_address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
