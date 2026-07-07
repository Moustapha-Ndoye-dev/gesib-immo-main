import { ArrowRight, Building, Users, Award } from 'lucide-react';
import heroImage from '@/assets/gesib-immo-hero.jpg';
import Logo from '@/components/ui/logo';

const Hero = () => {
  return (
    <section id="accueil" className="gesib-hero-bg gesib-section relative overflow-hidden">
      <div className="gesib-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <h1 className="font-montserrat font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">
              <span className="text-primary">Votre interlocuteur unique</span>
              <br />
              <span className="text-foreground">pour tous vos besoins</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
              GESIB accompagne particuliers et entreprises au Sénégal avec des solutions complètes : 
              immobilier, nettoyage, transport et voyage. <span className="font-semibold text-primary">Faire l'immobilier autrement...</span>
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2 mx-auto">
                  <Building className="w-6 h-6 text-primary" />
                </div>
                <div className="font-bold text-2xl text-primary">200+</div>
                <div className="text-sm text-muted-foreground">Biens gérés</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-secondary/10 rounded-lg mb-2 mx-auto">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div className="font-bold text-2xl text-secondary">500+</div>
                <div className="text-sm text-muted-foreground">Clients satisfaits</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-success/10 rounded-lg mb-2 mx-auto">
                  <Award className="w-6 h-6 text-success" />
                </div>
                <div className="font-bold text-2xl text-success">5+</div>
                <div className="text-sm text-muted-foreground">Années d'expérience</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a 
                href="#biens" 
                className="gesib-btn-primary group"
              >
                Découvrir nos biens
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </a>
              <a 
                href="#services" 
                className="gesib-btn-outline"
              >
                Tous nos services
              </a>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-elegant">
              <img 
                src={heroImage} 
                alt="Bâtiments modernes GESIB IMMO Dakar Sénégal" 
                className="w-full h-[400px] lg:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent"></div>
              
              {/* Floating card */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Logo size="sm" variant="icon" />
                    <div>
                      <h3 className="font-montserrat font-semibold text-foreground">GESIB IMMO</h3>
                      <p className="text-sm text-muted-foreground">Cité Mixta, Dakar</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-primary font-bold">RCCM: SN DKR.2025.B.10907</div>
                    <div className="text-xs text-muted-foreground">NINEA: 011998963</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-secondary rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-primary rounded-full opacity-10 animate-pulse delay-1000"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;