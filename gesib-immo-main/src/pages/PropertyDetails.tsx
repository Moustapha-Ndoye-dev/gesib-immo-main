import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Bed, Bath, Square, Phone, ArrowLeft, Calendar, Building } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useSimpleAnalytics } from '@/hooks/use-simple-analytics';
import { ImageGallery } from '@/components/ui/image-gallery';
import { useSettings } from '@/hooks/use-settings';

interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: 'vente' | 'location';
  property_type: 'appartement' | 'maison' | 'bureau' | 'terrain';
  surface: number;
  rooms: number;
  images: string[];
  status: 'disponible' | 'vendu' | 'loue' | 'suspendu';
  created_at: string;
  updated_at: string;
}

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trackView, trackContactClick, trackWhatsappClick, trackPageView } = useSimpleAnalytics();
  const { settings } = useSettings();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [callButtonClicked, setCallButtonClicked] = useState(false);

  useEffect(() => {
    // Scroll vers le haut de la page
    window.scrollTo(0, 0);
    
    const fetchProperty = async () => {
      if (!id) return;

      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          console.error('Erreur lors du chargement du bien:', error);
          navigate('/biens');
          return;
        }

        setProperty(data as Property);
        
        // Tracker la vue du bien et de la page
        if (data) {
          trackView(data.id, data.title);
          trackPageView(`Détails du bien: ${data.title}`, {
            property_id: data.id,
            property_type: data.property_type,
            property_status: data.status,
            timestamp: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Erreur:', error);
        navigate('/biens');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, navigate, trackView, trackPageView]);

  const formatPrice = (price: number, type: string) => {
    return new Intl.NumberFormat('fr-FR').format(price) + (type === 'vente' ? ' FCFA' : ' FCFA/mois');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponible': return 'bg-green-100 text-green-800';
      case 'vendu': return 'bg-red-100 text-red-800';
      case 'loue': return 'bg-blue-100 text-blue-800';
      case 'suspendu': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vente': return 'Vente';
      case 'location': return 'Location';
      default: return type;
    }
  };

  const getPropertyTypeLabel = (type: string) => {
    switch (type) {
      case 'appartement': return 'Appartement';
      case 'maison': return 'Maison';
      case 'bureau': return 'Bureau';
      case 'terrain': return 'Terrain';
      default: return type;
    }
  };

  const handleCallClick = async (propertyId: string) => {
    // Protection contre les double-clics
    if (callButtonClicked) return;
    
    setCallButtonClicked(true);
    
    try {
      // 1. Tracker le clic
      if (property) {
        await trackContactClick(propertyId, property.title);
      }
      
      // 2. Obtenir le numéro de téléphone principal
      const phoneNumber = settings?.company_phone || '33 864 46 56';
      
      // 3. Nettoyer le numéro (enlever les espaces et caractères spéciaux)
      const cleanPhoneNumber = phoneNumber.replace(/[\s\-()]/g, '');
      
      // 4. Créer le lien d'appel
      const callLink = `tel:${cleanPhoneNumber}`;
      
      // 5. Ouvrir l'application d'appel
      window.location.href = callLink;
      
      console.log('✅ Appel initié vers:', phoneNumber);
    } catch (error) {
      console.error('❌ Erreur lors de l\'appel:', error);
    } finally {
      // Réactiver le bouton après 2 secondes
      setTimeout(() => {
        setCallButtonClicked(false);
      }, 2000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const whatsappContact = settings?.whatsapp_phone || '77 063 76 34';
  const generateWhatsAppMessage = (property: Property) => {
    return `Bonjour, je suis intéressé(e) par le bien "${property.title}" à ${property.location} (${getTypeLabel(property.type)}: ${formatPrice(property.price, property.type)}). Pouvez-vous me donner plus d'informations ?`;
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Bien non trouvé</h2>
            <Button onClick={() => navigate('/biens')}>
              Retour aux biens
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const defaultImage = '/src/assets/gesib-immo-hero.jpg';
  const images = property.images && property.images.length > 0 ? property.images : [defaultImage];

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="gesib-container py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/biens')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux biens
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            <Card>
              <CardContent className="p-6">
                <ImageGallery 
                  images={images} 
                  title={property.title}
                  className="w-full"
                />
              </CardContent>
            </Card>

            {/* Property Info */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{property.title}</CardTitle>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {property.location}
                    </div>
                  </div>
                  <Badge className={getStatusColor(property.status)}>
                    {property.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{getTypeLabel(property.type)}</Badge>
                  <Badge variant="outline">{getPropertyTypeLabel(property.property_type)}</Badge>
                </div>

                {property.description && (
                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <div className="text-muted-foreground leading-relaxed break-words overflow-wrap-anywhere">
                      {property.description}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Property Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {property.rooms > 0 && (
                    <div className="text-center">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2 mx-auto">
                        <Bed className="w-6 h-6 text-primary" />
                      </div>
                      <div className="font-bold text-lg">{property.rooms}</div>
                      <div className="text-sm text-muted-foreground">Pièces</div>
                    </div>
                  )}
                  
                  {property.property_type !== 'terrain' && (
                    <div className="text-center">
                      <div className="flex items-center justify-center w-12 h-12 bg-secondary/10 rounded-lg mb-2 mx-auto">
                        <Bath className="w-6 h-6 text-secondary" />
                      </div>
                      <div className="font-bold text-lg">{Math.ceil(property.rooms / 2)}</div>
                      <div className="text-sm text-muted-foreground">Salles de bain</div>
                    </div>
                  )}

                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-success/10 rounded-lg mb-2 mx-auto">
                      <Square className="w-6 h-6 text-success" />
                    </div>
                    <div className="font-bold text-lg">{property.surface}</div>
                    <div className="text-sm text-muted-foreground">m²</div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-2 mx-auto">
                      <Building className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="font-bold text-lg">{getPropertyTypeLabel(property.property_type)}</div>
                    <div className="text-sm text-muted-foreground">Type</div>
                  </div>
                </div>

                <Separator />

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Ajouté le:</span>
                    <span>{formatDate(property.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Mis à jour le:</span>
                    <span>{formatDate(property.updated_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <Card>
              <CardHeader>
                <CardTitle>Prix</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-2">
                  {formatPrice(property.price, property.type)}
                </div>
                <p className="text-sm text-muted-foreground">
                  {property.type === 'vente' ? 'Prix de vente' : 'Loyer mensuel'}
                </p>
              </CardContent>
            </Card>

            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  <span className="font-semibold">{whatsappContact}</span>
                </div>
                
                <div className="space-y-2">
                  <a 
                    href={`https://wa.me/221${whatsappContact.replace(/\s/g, '')}?text=${encodeURIComponent(generateWhatsAppMessage(property))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsappClick(property.id, property.title)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    Contacter sur WhatsApp
                  </a>
                  
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleCallClick(property.id)}
                    disabled={callButtonClicked}
                  >
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                    </svg>
                    {callButtonClicked ? 'Appel en cours...' : 'Appeler maintenant'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Similar Properties */}
            <Card>
              <CardHeader>
                <CardTitle>Biens similaires</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Découvrez d'autres biens dans cette zone
                </p>
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => navigate('/biens')}
                >
                  Voir tous les biens
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PropertyDetails;
