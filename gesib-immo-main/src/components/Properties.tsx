import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Bed, Bath, Square, Eye } from 'lucide-react';
import Loader from '@/components/ui/loader';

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

const Properties = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      console.log('🔄 Récupération des biens depuis Supabase...');
      
      // Test de connexion
      const { error: testError } = await supabase
        .from('properties')
        .select('count')
        .limit(1);
      
      if (testError) {
        console.error('❌ Erreur de connexion Supabase:', testError);
        return;
      }
      
      console.log('✅ Connexion Supabase OK');
      
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'disponible')
        .order('created_at', { ascending: false })
        .limit(4); // Limiter à 4 biens pour la page d'accueil

      if (error) {
        console.error('❌ Erreur lors du chargement des biens:', error);
        return;
      }

      console.log('✅ Biens récupérés avec succès:', data);
      console.log('📊 Nombre de biens:', data?.length || 0);
      
      setProperties((data as Property[]) || []);
    } catch (error) {
      console.error('❌ Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number, type: string) => {
    return new Intl.NumberFormat('fr-FR').format(price) + (type === 'vente' ? ' FCFA' : ' FCFA/mois');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vente': return 'Vente';
      case 'location': return 'Location';
      default: return type;
    }
  };

  if (loading) {
    return (
      <section id="biens" className="gesib-section">
        <div className="gesib-container">
          <div className="text-center mb-16">
            <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-foreground mb-4">
              Biens <span className="text-primary">Immobiliers</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Découvrez notre sélection de biens immobiliers à Dakar et au Sénégal
            </p>
          </div>
          <div className="flex justify-center">
            <Loader variant="logo" size="lg" text="Chargement des biens..." />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="biens" className="gesib-section">
      <div className="gesib-container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-foreground mb-4">
            Biens <span className="text-primary">Immobiliers</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Découvrez notre sélection de biens immobiliers à Dakar et au Sénégal
          </p>
        </div>

        {/* Properties Grid */}
        {properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8 mb-12">
            {properties.map((property) => {
              const defaultImage = '/src/assets/gesib-immo-hero.jpg';
              const image = property.images && property.images.length > 0 ? property.images[0] : defaultImage;

              return (
                <div 
                  key={property.id}
                  className="gesib-card group hover:scale-[1.02] transition-all duration-500"
                >
                  <div className="relative overflow-hidden rounded-lg mb-4">
                    <img 
                      src={image} 
                      alt={`${property.title} - ${property.location}`}
                      className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        property.type === 'vente' 
                          ? 'bg-secondary text-secondary-foreground' 
                          : 'bg-primary text-primary-foreground'
                      }`}>
                        {getTypeLabel(property.type)}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="bg-success text-success-foreground px-2 py-1 rounded-full text-xs font-medium">
                        {property.status}
                      </span>
                    </div>
                    
                    {/* Overlay with actions */}
                    <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="flex gap-3">
                        <button 
                          className="bg-white/90 hover:bg-white text-primary p-2 rounded-lg transition-colors"
                          onClick={() => navigate(`/biens/${property.id}`)}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <button 
                        className="font-montserrat font-semibold text-lg text-foreground group-hover:text-primary transition-colors cursor-pointer text-left w-full"
                        onClick={() => navigate(`/biens/${property.id}`)}
                      >
                        {property.title}
                      </button>
                      <div className="flex items-center text-muted-foreground text-sm mt-1">
                        <MapPin className="w-4 h-4 mr-1" />
                        {property.location}
                      </div>
                    </div>

                    <div className="text-2xl font-bold text-primary">
                      {formatPrice(property.price, property.type)}
                    </div>

                    {/* Property details */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground border-t border-border/50 pt-3">
                      {property.rooms > 0 && (
                        <div className="flex items-center">
                          <Bed className="w-4 h-4 mr-1" />
                          {property.rooms}
                        </div>
                      )}
                      {property.property_type !== 'terrain' && (
                        <div className="flex items-center">
                          <Bath className="w-4 h-4 mr-1" />
                          {Math.ceil(property.rooms / 2)}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Square className="w-4 h-4 mr-1" />
                        {property.surface}m²
                      </div>
                    </div>

                    <div className="pt-2">
                      <button 
                        className="gesib-btn-primary w-full"
                        onClick={() => navigate(`/biens/${property.id}`)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Voir les détails
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">
              Aucun bien immobilier disponible pour le moment
            </p>
          </div>
        )}

        {/* View All Button */}
        <div className="text-center">
          <button 
            className="gesib-btn-outline"
            onClick={() => navigate('/biens')}
          >
            Voir tous les biens
          </button>
        </div>
      </div>
    </section>
  );
};

export default Properties;