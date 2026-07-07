import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { supabase } from '@/integrations/supabase/client';
import { Portfolio } from '@/types/portfolio';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, MapPin, Star, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function PortfolioDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  useEffect(() => {
    if (id) {
      fetchPortfolio();
    }
  }, [id]);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .eq('id', id)
        .eq('status', 'publié')
        .single();

      if (error) throw error;
      setPortfolio(data as Portfolio);
    } catch (error) {
      console.error('Erreur lors du chargement du portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const allMedia = portfolio 
    ? [
        ...(portfolio.images || []).map(url => ({ type: 'image' as const, url })),
        ...(portfolio.videos || []).map(url => ({ type: 'video' as const, url }))
      ]
    : [];

  const goToNextMedia = () => {
    setCurrentMediaIndex((prev) => (prev + 1) % allMedia.length);
  };

  const goToPreviousMedia = () => {
    setCurrentMediaIndex((prev) => (prev - 1 + allMedia.length) % allMedia.length);
  };

  if (loading) {
    return (
      <>
        <SimpleSEO title="Chargement..." description="Chargement du projet" />
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <main className="flex-grow">
            <div className="container mx-auto px-4 py-8">
              <Skeleton className="h-12 w-48 mb-8" />
              <div className="grid md:grid-cols-2 gap-8">
                <Skeleton className="aspect-video w-full" />
                <div className="space-y-4">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-6 w-1/2" />
                </div>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  if (!portfolio) {
    return (
      <>
        <SimpleSEO title="Projet non trouvé" description="Le projet demandé n'existe pas" />
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <main className="flex-grow flex items-center justify-center">
            <div className="text-center space-y-4">
              <h1 className="text-2xl font-bold text-foreground">Projet non trouvé</h1>
              <Button onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  return (
    <>
      <SimpleSEO
        title={`${portfolio.title} - Portfolio GESIB`}
        description={portfolio.description}
      />
      
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-grow">
          {/* Bouton retour */}
          <div className="container mx-auto px-4 py-6">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour au portfolio
            </Button>
          </div>

          {/* Section principale */}
          <section className="container mx-auto px-4 pb-16">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Galerie média */}
              <div className="space-y-4">
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                  {allMedia.length > 0 ? (
                    <>
                      {allMedia[currentMediaIndex].type === 'image' ? (
                        <img
                          src={allMedia[currentMediaIndex].url}
                          alt={portfolio.title}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <video
                          src={allMedia[currentMediaIndex].url}
                          controls
                          className="w-full h-full"
                          key={currentMediaIndex}
                        >
                          <source src={allMedia[currentMediaIndex].url} type="video/mp4" />
                        </video>
                      )}

                      {allMedia.length > 1 && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                            onClick={goToPreviousMedia}
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                            onClick={goToNextMedia}
                          >
                            <ChevronRight className="w-5 h-5" />
                          </Button>
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">
                            {currentMediaIndex + 1} / {allMedia.length}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-muted-foreground">Aucun média disponible</span>
                    </div>
                  )}
                </div>

                {/* Miniatures */}
                {allMedia.length > 1 && (
                  <div className="grid grid-cols-6 gap-2">
                    {allMedia.map((media, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentMediaIndex(index)}
                        className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${
                          index === currentMediaIndex 
                            ? 'border-primary ring-2 ring-primary/20' 
                            : 'border-border hover:border-muted-foreground'
                        }`}
                      >
                        {media.type === 'image' ? (
                          <img
                            src={media.url}
                            alt={`Média ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-black flex items-center justify-center">
                            <Play className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Informations du projet */}
              <div className="space-y-6">
                {portfolio.featured && (
                  <Badge className="bg-secondary gap-1 px-3 py-1 text-base">
                    <Star className="w-4 h-4 fill-current" />
                    Projet phare
                  </Badge>
                )}
                
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                    {portfolio.title}
                  </h1>
                  <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {portfolio.description}
                  </p>
                </div>

                <div className="border-t border-border pt-6 space-y-4">
                  <h2 className="text-xl font-semibold text-foreground">Détails du projet</h2>
                  
                  <div className="grid gap-4">
                    {portfolio.client_name && (
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <Star className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Client</p>
                          <p className="text-base font-semibold text-foreground">{portfolio.client_name}</p>
                        </div>
                      </div>
                    )}

                    {portfolio.location && (
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Localisation</p>
                          <p className="text-base font-semibold text-foreground">{portfolio.location}</p>
                        </div>
                      </div>
                    )}

                    {portfolio.project_date && (
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Date du projet</p>
                          <p className="text-base font-semibold text-foreground">
                            {new Date(portfolio.project_date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
