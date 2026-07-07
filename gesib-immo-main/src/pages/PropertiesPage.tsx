import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { useSettings } from '@/hooks/use-settings';
import { useVisitorLogs } from '@/hooks/use-visitor-logs';
import { MapPin, Bed, Bath, Square, Phone, Eye, Filter, Search, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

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

const PropertyCard = ({ property }: { property: Property }) => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const defaultImage = '/src/assets/gesib-immo-hero.jpg';
  const image = property.images && property.images.length > 0 ? property.images[0] : defaultImage;
  const whatsappContact = settings?.whatsapp_phone || '77 063 76 34';

  const formatPrice = (price: number, type: string) => {
    return new Intl.NumberFormat('fr-FR').format(price) + (type === 'vente' ? ' FCFA' : ' FCFA/mois');
  };

  const generateWhatsAppMessage = (property: Property) => {
    return `Bonjour, je suis intéressé(e) par le bien "${property.title}" à ${property.location} (${property.type === 'vente' ? 'Vente' : 'Location'}: ${formatPrice(property.price, property.type)}). Pouvez-vous me donner plus d'informations ?`;
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vente': return 'Vente';
      case 'location': return 'Location';
      default: return type;
    }
  };

  return (
    <div className="gesib-card group hover:scale-[1.02] transition-all duration-500">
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
            <Button 
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/biens/${property.id}`)}
              className="bg-white/90 hover:bg-white text-primary"
            >
              <Eye className="w-4 h-4 mr-1" />
              Voir détails
            </Button>
            <a 
              href={`https://wa.me/221${whatsappContact.replace(/\s/g, '')}?text=${encodeURIComponent(generateWhatsAppMessage(property))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-secondary hover:bg-secondary-dark text-secondary-foreground px-3 py-2 rounded-lg transition-colors flex items-center"
            >
              <Phone className="w-4 h-4 mr-1" />
              Contacter
            </a>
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

        {property.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{property.description}</p>
        )}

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

        <div className="pt-2 space-y-2">
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => navigate(`/biens/${property.id}`)}
          >
            <Eye className="w-4 h-4 mr-2" />
            Voir les détails
          </Button>
          <a 
            href={`https://wa.me/221${whatsappContact.replace(/\s/g, '')}?text=${encodeURIComponent(generateWhatsAppMessage(property))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="gesib-btn-primary w-full text-center block"
          >
            Contacter
          </a>
        </div>
      </div>
    </div>
  );
};

const ITEMS_PER_PAGE = 12;

const PropertiesPage = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Tous');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [priceRange, setPriceRange] = useState('Tous');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  
  // Tracking des vues de pages
  const { logPageView } = useVisitorLogs();

  // Fetch properties from Supabase
  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'disponible')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des biens:', error);
        return;
      }

      setProperties((data as Property[]) || []);
      setFilteredProperties((data as Property[]) || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    
    // Tracker la vue de la page des biens
    logPageView('Liste des biens', {
      section: 'properties',
      timestamp: new Date().toISOString()
    });
  }, [logPageView]);

  // Filter properties based on search and filters
  const applyFilters = useCallback(() => {
    let filtered = properties;

    if (searchTerm) {
      filtered = filtered.filter(property => 
        property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== 'Tous') {
      const typeValue = selectedType === 'Vente' ? 'vente' : 'location';
      filtered = filtered.filter(property => property.type === typeValue);
    }

    if (selectedCategory !== 'Tous') {
      const categoryValue = selectedCategory.toLowerCase();
      filtered = filtered.filter(property => property.property_type === categoryValue);
    }

    if (priceRange !== 'Tous') {
      const [min, max] = priceRange.split('-').map(p => parseInt(p.replace(/\D/g, '')));
      filtered = filtered.filter(property => {
        if (max) {
          return property.price >= min && property.price <= max;
        } else {
          return property.price >= min;
        }
      });
    }

    setFilteredProperties(filtered);
  }, [searchTerm, selectedType, selectedCategory, priceRange, properties]);

  // Apply filters whenever dependencies change
  useEffect(() => {
    applyFilters();
    setCurrentPage(1); // Reset to first page when filters change
  }, [applyFilters]);

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProperties = filteredProperties.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <div className="min-h-screen">
      <SimpleSEO 
        title="Biens Immobiliers à Vendre et Louer au Sénégal - GESIB IMMO"
        description="Découvrez notre sélection de biens immobiliers au Sénégal : appartements, maisons, bureaux et terrains à vendre ou louer à Dakar et dans toutes les régions. Prix attractifs, visites organisées."
        keywords="immobilier Sénégal, appartement Dakar, maison à vendre, location Dakar, terrain Sénégal, bureau à louer, GESIB IMMO, biens immobiliers, vente immobilière, location immobilière"
        url="/biens"
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "Biens Immobiliers GESIB",
          "description": "Catalogue de biens immobiliers disponibles à la vente et à la location au Sénégal",
          "numberOfItems": properties.length,
          "itemListElement": properties.slice(0, 10).map((property, index) => ({
            "@type": "RealEstateAgent",
            "position": index + 1,
            "item": {
              "@type": "Accommodation",
              "name": property.title,
              "description": property.description,
              "address": {
                "@type": "PostalAddress",
                "addressLocality": property.location,
                "addressCountry": "SN"
              },
              "offers": {
                "@type": "Offer",
                "price": property.price,
                "priceCurrency": "XOF",
                "availability": property.status === 'disponible' ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
              },
              "floorSize": {
                "@type": "QuantitativeValue",
                "value": property.surface,
                "unitCode": "MTK"
              },
              "numberOfRooms": property.rooms
            }
          }))
        }}
      />
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="gesib-hero-bg py-16">
          <div className="gesib-container">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="font-montserrat font-bold text-4xl md:text-5xl mb-6">
                Biens <span className="text-primary">Immobiliers</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Découvrez notre catalogue complet de biens immobiliers à Dakar et au Sénégal
              </p>
              
              {/* Search Bar */}
              <div className="max-w-2xl mx-auto relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  placeholder="Rechercher par titre ou localisation..."
                  className="w-full pl-12 pr-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="py-8 border-b border-border/50">
          <div className="gesib-container">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-muted-foreground" />
                  <span className="font-medium">Filtres:</span>
                </div>
                
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Tous">Tous types</option>
                  <option value="Vente">Vente</option>
                  <option value="Location">Location</option>
                </select>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Tous">Toutes catégories</option>
                  <option value="Appartement">Appartement</option>
                  <option value="Maison">Maison</option>
                  <option value="Bureau">Bureau</option>
                  <option value="Terrain">Terrain</option>
                </select>

                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Tous">Tous prix</option>
                  <option value="0-500000">0 - 500k FCFA</option>
                  <option value="500000-1000000">500k - 1M FCFA</option>
                  <option value="1000000+">1M+ FCFA</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {filteredProperties.length} bien(s) trouvé(s)
                </span>
                <div className="flex border border-input rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Properties Grid */}
        <section className="gesib-section">
          <div className="gesib-container">
            {filteredProperties.length > 0 ? (
              <>
                <div className={`grid gap-8 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {paginatedProperties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage > 1) handlePageChange(currentPage - 1);
                            }}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <PaginationItem key={page}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                handlePageChange(page);
                              }}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        ))}

                        <PaginationItem>
                          <PaginationNext 
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage < totalPages) handlePageChange(currentPage + 1);
                            }}
                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-montserrat font-semibold text-xl mb-2">Aucun bien trouvé</h3>
                <p className="text-muted-foreground mb-6">
                  {properties.length === 0 
                    ? "Aucun bien immobilier n'est disponible pour le moment" 
                    : "Essayez de modifier vos critères de recherche ou de filtrage"
                  }
                </p>
                {properties.length > 0 && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedType('Tous');
                      setSelectedCategory('Tous');
                      setPriceRange('Tous');
                    }}
                    className="gesib-btn-primary"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PropertiesPage;