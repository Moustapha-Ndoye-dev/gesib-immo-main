import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import Properties from '@/components/Properties';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { useAnchorScroll } from '@/hooks/use-mobile';
import { useVisitorLogs } from '@/hooks/use-visitor-logs';
import { useEffect } from 'react';

const Index = () => {
  // Gestion du scroll pour les ancres
  useAnchorScroll();
  
  // Tracking des vues de pages
  const { logPageView } = useVisitorLogs();

  useEffect(() => {
    // Tracker la vue de la page d'accueil
    logPageView('Accueil', {
      section: 'homepage',
      timestamp: new Date().toISOString()
    });
  }, [logPageView]);

  return (
    <div className="min-h-screen">
      <SimpleSEO 
        title="GESIB - Immobilier, Nettoyage, Transport & Voyage au Sénégal | Solutions Complètes"
        description="GESIB, leader des services intégrés au Sénégal depuis 2020. Immobilier (vente, location), nettoyage professionnel, transport sécurisé et voyages organisés. Plus de 500 clients satisfaits à Dakar et dans tout le Sénégal. Contactez-nous !"
        keywords="immobilier Dakar, agence immobilière Sénégal, location Dakar, vente immobilière, nettoyage professionnel Dakar, transport Sénégal, voyage organisé Sénégal, GESIB, services intégrés, Aboubacar TIMERA, Cité Mixta"
        url="/"
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "GESIB",
          "url": "https://gesib.sn",
          "description": "Services intégrés au Sénégal : immobilier, nettoyage, transport et voyage",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://gesib.sn/biens?search={search_term_string}",
            "query-input": "required name=search_term_string"
          },
          "publisher": {
            "@type": "Organization",
            "name": "GESIB",
            "logo": {
              "@type": "ImageObject",
              "url": "https://gesib.sn/logo.png"
            }
          }
        }}
      />
      <Header />
      <main>
        <Hero />
        <Services />
        <Properties />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
