import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { PortfolioSection } from '@/components/PortfolioSection';
import { Building } from 'lucide-react';

export default function PortfolioImmo() {
  return (
    <>
      <SimpleSEO
        title="Portfolio Immobilier - GESIB"
        description="Découvrez nos réalisations en immobilier : projets de vente, location et gestion immobilière à Dakar."
      />
      
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-grow">
          {/* Hero Section */}
          <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                  <Building className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Portfolio Immobilier
                </h1>
                <p className="text-xl text-muted-foreground">
                  Nos réalisations en vente, location et gestion immobilière
                </p>
              </div>
            </div>
          </section>

          {/* Portfolio Section */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <PortfolioSection category="immo" />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
