import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { Building2, Sparkles, Car, Plane, ArrowRight, Phone, CheckCircle, Clock, Users, FileText, Award } from 'lucide-react';
import { useVisitorLogs } from '@/hooks/use-visitor-logs';
import { useAnchorScroll } from '@/hooks/use-mobile';
import { useEffect, useState } from 'react';
import { QuoteModal } from '@/components/QuoteModal';

import immobilierImage from '@/assets/gesib-immo-hero.jpg';
import cleaningImage from '@/assets/gesi-cleaning.jpg';
import transportImage from '@/assets/gesi-transport.jpg';
import voyageImage from '@/assets/gesi-voyage.jpg';

const ServicesPage = () => {
  // Gestion du scroll pour les ancres
  useAnchorScroll();
  const { logPageView } = useVisitorLogs();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<typeof services[0] | null>(null);

  useEffect(() => {
    // Tracker la vue de la page Services
    logPageView('Services', {
      section: 'services',
      timestamp: new Date().toISOString()
    });
  }, [logPageView]);

  const handleQuoteClick = (service: typeof services[0]) => {
    setSelectedService(service);
    setQuoteModalOpen(true);
  };

  const services = [
    {
      id: 'immo',
      title: 'GESIB IMMO',
      subtitle: 'Immobilier & Construction',
      description: 'Notre expertise immobilière couvre tous les aspects de vos projets : de la recherche du bien idéal à la gestion locative, en passant par la construction, rénovation, conseil et formation.',
      features: [
        'Vente immobilière résidentielle et commerciale',
        'Location meublée et non meublée',
        'Gestion locative complète',
        'Construction de bâtiments résidentiels et commerciaux',
        'Rénovation et réhabilitation de biens',
        'Conseil immobilier et évaluation',
        'Formation en gestion immobilière',
        'Accompagnement juridique et administratif'
      ],
      icon: Building2,
      image: immobilierImage,
      contact: '+221 33 864 46 56',
      contactName: 'Abdoulaye TIMERA',
      contactEmail: 'abdoulaye_timera@gesibimmo.com',
      gradient: 'from-primary to-primary-light',
      whatsappMsg: 'Bonjour, je souhaite en savoir plus sur vos services immobiliers GESIB IMMO.'
    },
    {
      id: 'cleaning',
      title: 'GESIB CLEANING',
      subtitle: 'Nettoyage & Gardiennage',
      description: 'Services de nettoyage professionnel et gardiennage pour entreprises, bureaux, résidences et sites industriels. Équipe formée et équipements professionnels.',
      features: [
        'Nettoyage de bureaux et espaces commerciaux',
        'Nettoyage industriel et de chantiers',
        'Services de gardiennage 24h/24',
        'Maintenance et entretien d\'espaces verts',
        'Nettoyage après travaux',
        'Désinfection et assainissement',
        'Entretien de copropriétés',
        'Services ponctuels ou contrats'
      ],
      icon: Sparkles,
      image: cleaningImage,
      contact: '+221 33 864 46 56',
      contactName: 'Mamadou Traoré',
      contactEmail: 'mamadou_traore@gesibimmo.com',
      gradient: 'from-secondary to-secondary-light',
      whatsappMsg: 'Bonjour, je souhaite obtenir un devis pour vos services de nettoyage GESIB CLEANING.'
    },
    {
      id: 'transport',
      title: 'GESIB TRANSPORT',
      subtitle: 'Transport & Location',
      description: 'Transport du personnel avec ou sans chauffeur (Dakar et régions). Location de véhicules avec chauffeurs professionnels. Transport utilitaire pour vos marchandises et solutions logistiques complètes adaptées à tous vos besoins.',
      features: [
        'Transport du personnel avec ou sans chauffeur',
        'Location de véhicules (Dakar et régions)',
        'Transport utilitaire pour marchandises',
        'Vente de véhicules neufs et d\'occasion',
        'Transport d\'entreprise et VIP',
        'Solutions logistiques et livraisons',
        'Service aéroport et transferts',
        'Chauffeurs professionnels et courtois',
        'Véhicules récents et entretenus',
        'Disponibilité 24h/24 et 7j/7'
      ],
      icon: Car,
      image: transportImage,
      contact: '+221 77 063 76 34',
      contactName: 'Abdoulaye TIMERA',
      contactEmail: 'abdoulaye_timera@gesibimmo.com',
      gradient: 'from-success to-green-400',
      whatsappMsg: 'Bonjour, je souhaite en savoir plus sur vos services de transport GESIB TRANSPORT.'
    },
    {
      id: 'voyage',
      title: 'GESIB VOYAGE',
      subtitle: 'Agence de Voyage',
      description: 'Votre partenaire voyage pour découvrir le Sénégal et l\'Afrique de l\'Ouest. Circuits touristiques, réservation de billets, assistance visa, préinscription et conseil personnalisé pour des expériences inoubliables.',
      features: [
        'Réservation de billets d\'avion et de transport',
        'Assistance visa et formalités administratives',
        'Préinscription pour études et formations',
        'Circuits touristiques au Sénégal',
        'Voyages organisés en Afrique de l\'Ouest',
        'Réservations hôtels et restaurants',
        'Planification de séjours sur mesure',
        'Excursions et activités culturelles',
        'Guide touristique professionnel',
        'Transport touristique climatisé',
        'Conseil et accompagnement voyage'
      ],
      icon: Plane,
      image: voyageImage,
      contact: '+221 77 508 59 10',
      contactName: 'Mr Youssouph Timera',
      contactEmail: 'youssouf.timera@gesibimmo.com',
      gradient: 'from-purple-500 to-purple-400',
      whatsappMsg: 'Bonjour, je souhaite planifier un voyage avec GESIB VOYAGE.'
    }
  ];

  return (
    <div className="min-h-screen">
      <SimpleSEO 
        title="Nos Services - GESIB Immobilier, Nettoyage, Transport, Voyage | Sénégal"
        description="Découvrez les 4 services intégrés GESIB au Sénégal : GESIB IMMO (immobilier & construction), GESI CLEANING (nettoyage professionnel), GESI TRANSPORT (transport sécurisé) et GESI VOYAGE (voyages organisés). Solutions complètes pour particuliers et entreprises."
        keywords="services GESIB, GESIB IMMO, GESI CLEANING, GESI TRANSPORT, GESI VOYAGE, immobilier construction Sénégal, nettoyage professionnel Dakar, transport sécurisé, voyage organisé, services intégrés"
        url="/services"
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Service",
          "provider": {
            "@type": "Organization",
            "name": "GESIB"
          },
          "serviceType": "Services intégrés",
          "hasOfferCatalog": [
            {
              "@type": "OfferCatalog",
              "name": "GESIB IMMO",
              "description": "Services immobiliers et construction",
              "itemListElement": [
                {
                  "@type": "Offer",
                  "itemOffered": {
                    "@type": "Service",
                    "name": "Vente immobilière",
                    "description": "Vente de biens résidentiels et commerciaux"
                  }
                },
                {
                  "@type": "Offer",
                  "itemOffered": {
                    "@type": "Service",
                    "name": "Location immobilière",
                    "description": "Location meublée et non meublée"
                  }
                },
                {
                  "@type": "Offer",
                  "itemOffered": {
                    "@type": "Service",
                    "name": "Construction",
                    "description": "Construction de bâtiments résidentiels et commerciaux"
                  }
                }
              ]
            },
            {
              "@type": "OfferCatalog",
              "name": "GESI CLEANING",
              "description": "Services de nettoyage professionnel"
            },
            {
              "@type": "OfferCatalog",
              "name": "GESI TRANSPORT",
              "description": "Services de transport sécurisé"
            },
            {
              "@type": "OfferCatalog",
              "name": "GESI VOYAGE",
              "description": "Services de voyage organisé"
            }
          ]
        }}
      />
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="gesib-hero-bg gesib-section relative">
          <div className="gesib-container relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="font-montserrat font-bold text-4xl md:text-5xl mb-6">
                Nos <span className="text-primary">Services</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                GESIB, votre interlocuteur unique pour tous vos besoins professionnels et personnels au Sénégal
              </p>
              
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">4</div>
                  <div className="text-sm text-muted-foreground">Services intégrés</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">500+</div>
                  <div className="text-sm text-muted-foreground">Clients satisfaits</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-success mb-2">24/7</div>
                  <div className="text-sm text-muted-foreground">Disponibilité</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-warning mb-2">5+</div>
                  <div className="text-sm text-muted-foreground">Années d'expérience</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Details */}
        <section className="gesib-section">
          <div className="gesib-container">
            <div className="space-y-20">
              {services.map((service, index) => {
                const IconComponent = service.icon;
                const isEven = index % 2 === 0;
                
                return (
                  <div key={service.id} id={service.id} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${!isEven ? 'lg:grid-flow-col-dense' : ''}`}>
                    {/* Content */}
                    <div className={isEven ? '' : 'lg:col-start-2'}>
                      <div className="flex items-center mb-6">
                        <div className={`bg-gradient-to-r ${service.gradient} p-3 rounded-lg mr-4`}>
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h2 className="font-montserrat font-bold text-2xl md:text-3xl">{service.title}</h2>
                          <p className="text-muted-foreground">{service.subtitle}</p>
                        </div>
                      </div>
                      
                      <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                        {service.description}
                      </p>

                      {/* Features Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                        {service.features.map((feature) => (
                          <div key={feature} className="flex items-start">
                            <CheckCircle className="w-5 h-5 text-success mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </div>
                        ))}
                      </div>


                      {/* Contact Info */}
                      <div className="border-t border-border/50 pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="font-semibold">{service.contactName}</div>
                            <div className="flex items-center text-primary text-sm">
                              <Phone className="w-4 h-4 mr-1" />
                              {service.contact}
                            </div>
                            {service.contactEmail && (
                              <div className="text-xs text-muted-foreground mt-1">
                                {service.contactEmail}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center text-success text-sm">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>Disponible maintenant</span>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <a 
                            href={`https://wa.me/221${service.contact.replace(/\s/g, '')}?text=${encodeURIComponent(service.whatsappMsg)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gesib-btn-primary flex-1 text-center group"
                          >
                            Contacter sur WhatsApp
                            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                          </a>
                          <button 
                            onClick={() => handleQuoteClick(service)}
                            className="gesib-btn-outline px-6 whitespace-nowrap"
                          >
                            <FileText className="w-4 h-4 inline-block mr-1" />
                            Devis gratuit
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Image */}
                    <div className={isEven ? '' : 'lg:col-start-1'}>
                      <div className="relative rounded-2xl overflow-hidden shadow-elegant group">
                        <img 
                          src={service.image} 
                          alt={`${service.title} - Services professionnels au Sénégal`}
                          className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className={`absolute inset-0 bg-gradient-to-t ${service.gradient} opacity-60`}></div>
                        
                        {/* Service Badge */}
                        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm rounded-lg p-4">
                          <div className="flex items-center">
                            <IconComponent className="w-6 h-6 text-gray-700 mr-2" />
                            <div>
                              <div className="font-semibold text-sm">{service.title}</div>
                              <div className="text-xs text-muted-foreground">Service professionnel</div>
                            </div>
                          </div>
                        </div>

                        {/* Stats Badge */}
                        <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-sm rounded-lg p-4">
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="text-center">
                              <Users className="w-4 h-4 mx-auto mb-1 text-primary" />
                              <div className="font-bold">100+</div>
                              <div className="text-xs text-muted-foreground">Clients</div>
                            </div>
                            <div className="text-center">
                              <Clock className="w-4 h-4 mx-auto mb-1 text-success" />
                              <div className="font-bold">24h</div>
                              <div className="text-xs text-muted-foreground">Support</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Choose GESIB */}
        <section className="gesib-section bg-muted/30">
          <div className="gesib-container">
            <div className="text-center mb-16">
              <h2 className="font-montserrat font-bold text-3xl mb-4">
                Pourquoi choisir <span className="text-primary">GESIB</span> ?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Notre approche intégrée et notre expertise locale font la différence
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="gesib-card text-center group hover:scale-105 transition-transform duration-300">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="font-montserrat font-semibold mb-2">Interlocuteur Unique</h3>
                <p className="text-sm text-muted-foreground">Un seul contact pour tous vos besoins professionnels et personnels</p>
              </div>

              <div className="gesib-card text-center group hover:scale-105 transition-transform duration-300">
                <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary group-hover:text-white transition-all duration-300">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="font-montserrat font-semibold mb-2">Expertise Locale</h3>
                <p className="text-sm text-muted-foreground">Connaissance approfondie du marché sénégalais et de ses spécificités</p>
              </div>

              <div className="gesib-card text-center group hover:scale-105 transition-transform duration-300">
                <div className="bg-success/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-success group-hover:text-white transition-all duration-300">
                  <Clock className="w-8 h-8" />
                </div>
                <h3 className="font-montserrat font-semibold mb-2">Disponibilité 24/7</h3>
                <p className="text-sm text-muted-foreground">Service client réactif et disponible pour répondre à vos urgences</p>
              </div>

              <div className="gesib-card text-center group hover:scale-105 transition-transform duration-300">
                <div className="bg-warning/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-warning group-hover:text-white transition-all duration-300">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="font-montserrat font-semibold mb-2">Qualité Garantie</h3>
                <p className="text-sm text-muted-foreground">Standards de qualité élevés et satisfaction client garantie</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="gesib-section">
          <div className="gesib-container">
            <div className="gesib-card max-w-4xl mx-auto text-center">
              <h2 className="font-montserrat font-bold text-3xl mb-4">
                Prêt à démarrer votre projet ?
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Contactez notre équipe pour discuter de vos besoins et obtenir un devis personnalisé
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a 
                  href="https://wa.me/221773635765?text=Bonjour GESIB, j'aimerais discuter de mes besoins en services."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gesib-btn-primary"
                >
                  Demander un devis gratuit
                </a>
                <a 
                  href="#contact" 
                  className="gesib-btn-outline"
                >
                  Nous contacter
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quote Modal */}
      {selectedService && (
        <QuoteModal
          open={quoteModalOpen}
          onOpenChange={setQuoteModalOpen}
          serviceTitle={selectedService.title}
          serviceName={selectedService.title}
          contactName={selectedService.contactName}
          contactPhone={selectedService.contact}
        />
      )}

      <Footer />
    </div>
  );
};

export default ServicesPage;