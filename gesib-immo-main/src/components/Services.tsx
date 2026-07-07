import { useNavigate } from 'react-router-dom';
import { Building2, Sparkles, Car, Plane, ArrowRight, Phone, FileText } from 'lucide-react';
import { useState } from 'react';
import { QuoteModal } from '@/components/QuoteModal';
import immobilierImage from '@/assets/gesib-immo-hero.jpg';
import cleaningImage from '@/assets/gesi-cleaning.jpg';
import transportImage from '@/assets/gesi-transport.jpg';
import voyageImage from '@/assets/gesi-voyage.jpg';

const services = [
  {
    id: 'immo',
    title: 'GESIB IMMO',
    subtitle: 'Immobilier & Construction',
    description: 'Vente, location, gestion locative, construction, rénovation, conseil et formation. Votre partenaire immobilier de confiance à Dakar.',
    features: ['Vente immobilière', 'Location résidentielle', 'Gestion locative', 'Construction', 'Rénovation', 'Conseil', 'Formation'],
    icon: Building2,
    image: immobilierImage,
    contact: '+221 33 864 46 56',
    contactName: 'Abdoulaye TIMERA',
    contactEmail: 'abdoulaye_timera@gesibimmo.com',
    gradient: 'from-primary to-primary-light',
    whatsappMsg: 'Bonjour, je souhaite en savoir plus sur vos services immobiliers GESIB IMMO.',
    route: '/services#immo'
  },
  {
    id: 'cleaning',
    title: 'GESIB CLEANING',
    subtitle: 'Nettoyage & Gardiennage',
    description: 'Services de nettoyage professionnel, industriel et gardiennage pour entreprises et particuliers.',
    features: ['Nettoyage professionnel', 'Nettoyage industriel', 'Services de gardiennage', 'Maintenance d\'espaces', 'Entretien bureaux'],
    icon: Sparkles,
    image: cleaningImage,
    contact: '+221 33 864 46 56',
    contactName: 'Mamadou Traoré',
    contactEmail: 'mamadou_traore@gesibimmo.com',
    gradient: 'from-secondary to-secondary-light',
    whatsappMsg: 'Bonjour, je souhaite obtenir un devis pour vos services de nettoyage GESIB CLEANING.',
    route: '/services#cleaning'
  },
  {
    id: 'transport',
    title: 'GESIB TRANSPORT',
    subtitle: 'Transport & Location',
    description: 'Transport du personnel avec ou sans chauffeur (Dakar et régions). Location de véhicules et transport utilitaire pour vos marchandises. Solutions complètes adaptées à vos besoins professionnels.',
    features: ['Transport du personnel avec/sans chauffeur', 'Location de véhicules (Dakar et régions)', 'Transport utilitaire', 'Vente de véhicules', 'Solutions logistiques', 'Service 24h/24'],
    icon: Car,
    image: transportImage,
    contact: '+221 77 063 76 34',
    contactName: 'Abdoulaye TIMERA',
    contactEmail: 'abdoulaye_timera@gesibimmo.com',
    gradient: 'from-success to-green-400',
    whatsappMsg: 'Bonjour, je souhaite en savoir plus sur vos services de transport GESIB TRANSPORT.',
    route: '/services#transport'
  },
  {
    id: 'voyage',
    title: 'GESIB VOYAGE',
    subtitle: 'Agence de Voyage',
    description: 'Intermédiation touristique, réservation de billets, assistance visa, préinscription et planification complète de vos déplacements.',
    features: ['Intermédiation touristique', 'Réservation de billets', 'Assistance visa', 'Préinscription', 'Conseil voyage', 'Planification voyage', 'Circuits personnalisés'],
    icon: Plane,
    image: voyageImage,
    contact: '+221 77 508 59 10',
    contactName: 'Mr Youssouph Timera',
    contactEmail: 'youssouf.timera@gesibimmo.com',
    gradient: 'from-purple-500 to-purple-400',
    whatsappMsg: 'Bonjour, je souhaite planifier un voyage avec GESIB VOYAGE.',
    route: '/services#voyage'
  }
];

const Services = () => {
  const navigate = useNavigate();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<typeof services[0] | null>(null);

  const handleQuoteClick = (service: typeof services[0]) => {
    setSelectedService(service);
    setQuoteModalOpen(true);
  };

  return (
    <section id="services" className="gesib-section bg-muted/30">
      <div className="gesib-container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-foreground mb-4">
            Nos <span className="text-primary">Services</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            GESIB, votre interlocuteur unique pour tous vos besoins professionnels et personnels au Sénégal
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <div 
                key={service.id}
                className="gesib-card group hover:scale-[1.02] transition-all duration-500"
              >
                <div className="relative overflow-hidden rounded-lg mb-6">
                  <img 
                    src={service.image} 
                    alt={`${service.title} - Services professionnels au Sénégal`}
                    className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${service.gradient} opacity-80`}></div>
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3">
                      <IconComponent className="w-6 h-6 text-gray-700" />
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="font-montserrat font-bold text-xl">{service.title}</h3>
                    <p className="text-white/90 text-sm">{service.subtitle}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    {service.description}
                  </p>

                  <div className="space-y-2">
                    {service.features.slice(0, 3).map((feature) => (
                      <div key={feature} className="flex items-center text-sm">
                        <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                        <span>{feature}</span>
                      </div>
                    ))}
                    {service.features.length > 3 && (
                      <div className="text-sm text-muted-foreground">
                        +{service.features.length - 3} autres services...
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="font-semibold text-sm">{service.contactName}</div>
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
                    </div>

                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleQuoteClick(service)}
                        className="gesib-btn-secondary flex-1 text-center group"
                      >
                        <FileText className="w-4 h-4 inline-block mr-1" />
                        Devis gratuit
                      </button>
                      <button 
                        onClick={() => navigate(service.route)}
                        className="gesib-btn-primary flex-1 text-center group"
                      >
                        Découvrir
                        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform inline-block" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
    </section>
  );
};

export default Services;