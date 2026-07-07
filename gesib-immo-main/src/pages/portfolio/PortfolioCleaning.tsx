import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { PortfolioSection } from '@/components/PortfolioSection';
import { Sparkles } from 'lucide-react';

export default function PortfolioCleaning() {
  return (
    <>
      <SimpleSEO
        title="Portfolio Nettoyage - GESIB"
        description="Découvrez nos réalisations en nettoyage : entretien de bureaux, espaces commerciaux et résidences à Dakar."
      />
      
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-grow">
          {/* Hero Section */}
          <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Portfolio Nettoyage
                </h1>
                <p className="text-xl text-muted-foreground">
                  Nos réalisations en nettoyage professionnel et entretien
                </p>
              </div>
            </div>
          </section>

          {/* Portfolio Section */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <PortfolioSection category="cleaning" />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
