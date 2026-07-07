import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { Home, Search, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <SimpleSEO 
        title="Page non trouvée - Erreur 404 | GESIB"
        description="La page que vous recherchez n'existe pas ou a été déplacée. Retournez à l'accueil pour découvrir nos services immobiliers, de nettoyage, transport et voyage au Sénégal."
        keywords="erreur 404, page non trouvée, GESIB, retour accueil"
        url={location.pathname}
        noIndex={true}
      />
      <Header />
      
      <main className="gesib-section flex items-center justify-center min-h-[600px]">
        <div className="gesib-container text-center">
          <div className="max-w-2xl mx-auto">
            {/* Icône d'erreur stylée */}
            <div className="mb-8">
              <div className="w-32 h-32 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-6xl font-bold text-white">404</span>
              </div>
            </div>
            
            {/* Titre et description */}
            <h1 className="font-montserrat font-bold text-4xl mb-4">
              Page non trouvée
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Désolé, la page que vous recherchez n'existe pas ou a été déplacée. 
              Ne vous inquiétez pas, nous sommes là pour vous aider !
            </p>
            
            {/* Suggestions d'actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Link 
                to="/" 
                className="gesib-card group hover:scale-[1.02] transition-all duration-300 text-center p-6"
              >
                <Home className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Accueil</h3>
                <p className="text-sm text-muted-foreground">Retour à la page d'accueil</p>
              </Link>
              
              <Link 
                to="/services" 
                className="gesib-card group hover:scale-[1.02] transition-all duration-300 text-center p-6"
              >
                <Search className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Nos Services</h3>
                <p className="text-sm text-muted-foreground">Découvrir nos services</p>
              </Link>
              
              <Link 
                to="/biens" 
                className="gesib-card group hover:scale-[1.02] transition-all duration-300 text-center p-6"
              >
                <Search className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Biens Immobiliers</h3>
                <p className="text-sm text-muted-foreground">Parcourir nos biens</p>
              </Link>
            </div>
            
            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => window.history.back()}
                className="gesib-btn-secondary flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour en arrière
              </button>
              
              <Link to="/" className="gesib-btn-primary">
                Retour à l'accueil
              </Link>
            </div>
            
            {/* URL tentée (pour debug) */}
            <div className="mt-8 p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">
                URL tentée : <code className="bg-background px-2 py-1 rounded text-xs">{location.pathname}</code>
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default NotFound;
