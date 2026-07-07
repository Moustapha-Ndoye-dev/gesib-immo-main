import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleSEO from '@/components/SimpleSEO';
import { Users, Target, Award, Heart, Building2, Handshake } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';

const About = () => {
  const { settings } = useSettings();
  const values = [
    {
      icon: Target,
      title: "Excellence",
      description: "Nous visons l'excellence dans chaque projet et service que nous offrons à nos clients."
    },
    {
      icon: Handshake,
      title: "Confiance",
      description: "La confiance est la base de nos relations durables avec nos partenaires et clients."
    },
    {
      icon: Heart,
      title: "Engagement",
      description: "Nous nous engageons pleinement pour la satisfaction et le succès de nos clients."
    },
    {
      icon: Award,
      title: "Qualité",
      description: "La qualité de nos services est notre priorité absolue dans tous nos domaines d'activité."
    }
  ];

  const teamMembers = [
    {
      name: 'Aboubacar TIMERA',
      role: 'Directeur Général',
      phone: '77 998 60 73',
      email: 'direction@gesib.sn',
      description: 'Leader visionnaire avec plus de 15 ans d\'expérience dans le secteur immobilier sénégalais.'
    },
    {
      name: 'Abdoulaye TIMERA',
      role: 'Responsable Commercial IMMO',
      phone: '77 063 76 34',
      email: 'commercial@gesib.sn',
      description: 'Expert en transactions immobilières avec une connaissance approfondie du marché dakarois.'
    },
    {
      name: 'BADIAKHA',
      role: 'Comptabilité & Finance',
      phone: '77 500 01 30',
      email: 'finance@gesib.sn',
      description: 'Responsable financier garantissant la transparence et la rigueur de nos opérations.'
    },
    {
      name: 'Bakary Ganesse',
      role: 'Construction & Travaux',
      phone: '77 080 91 75',
      email: 'travaux@gesib.sn',
      description: 'Ingénieur expérimenté spécialisé dans la construction et les aménagements.'
    },
    {
      name: 'Issa Tandjigora',
      role: 'Marketing & Communication',
      phone: '78 384 18 55',
      email: 'marketing@gesib.sn',
      description: 'Stratège marketing développant notre présence et notre image de marque.'
    },
    {
      name: 'Aissata Diallo',
      role: 'Secrétariat & Accueil',
      phone: '77 370 91 59',
      email: 'accueil@gesib.sn',
      description: 'Premier contact client, garantissant un accueil chaleureux et professionnel.'
    }
  ];

  return (
    <div className="min-h-screen">
      <SimpleSEO 
        title="À Propos de GESIB - Histoire, Équipe et Valeurs | Immobilier Sénégal"
        description="Découvrez GESIB, fondée en 2020 par Aboubacar TIMERA. Plus de 500 clients satisfaits, 200+ biens gérés. Notre équipe expérimentée vous accompagne dans l'immobilier, le nettoyage, le transport et le voyage au Sénégal."
        keywords="GESIB histoire, Aboubacar TIMERA, équipe GESIB, agence immobilière Dakar, fondée 2020, Cité Mixta, valeurs entreprise, excellence immobilier Sénégal, équipe professionnelle"
        url="/a-propos"
        type="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "mainEntity": {
            "@type": "Organization",
            "name": "GESIB",
            "foundingDate": "2020",
            "founder": {
              "@type": "Person",
              "name": "Aboubacar TIMERA",
              "jobTitle": "Directeur Général"
            },
            "numberOfEmployees": 6,
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Cité Mixta, Îlot 33 E02 en face Cité Damel",
              "addressLocality": "Dakar",
              "addressCountry": "SN"
            },
            "description": "Plus qu'une agence immobilière, GESIB est votre partenaire de confiance pour tous vos projets au Sénégal depuis 2020.",
            "knowsAbout": ["Immobilier", "Nettoyage professionnel", "Transport", "Voyage"],
            "slogan": "Faire l'immobilier autrement, c'est placer l'humain au centre de chaque transaction"
          }
        }}
      />
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="gesib-hero-bg gesib-section relative">
          <div className="gesib-container relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="font-montserrat font-bold text-4xl md:text-5xl mb-6">
                À Propos de <span className="text-primary">GESIB</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Plus qu'une agence immobilière, GESIB est votre partenaire de confiance pour 
                tous vos projets au Sénégal depuis 2020.
              </p>
            </div>
          </div>
        </section>

        {/* Company Story */}
        <section className="gesib-section">
          <div className="gesib-container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-montserrat font-bold text-3xl mb-6">Notre Histoire</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    Fondée en 2020, GESIB (Global Entrepreneurship Innovation Bâtiment) est née 
                    de la vision d'offrir aux Sénégalais un <strong className="text-primary">interlocuteur unique</strong>{' '}
                    pour leurs besoins en immobilier et services associés.
                  </p>
                  <p>
                    Nous avons rapidement élargi notre offre pour devenir un groupe multiservices, 
                    intégrant le nettoyage professionnel, le transport et les services de voyage, 
                    répondant ainsi aux besoins complets de nos clients.
                  </p>
                  <p>
                    Aujourd'hui, GESIB accompagne plus de 500 clients particuliers et entreprises 
                    avec des solutions personnalisées et une approche humaine qui nous distingue 
                    sur le marché sénégalais.
                  </p>
                </div>
              </div>
              
              <div className="relative">
                <div className="gesib-card">
                  <div className="flex items-center mb-6">
                    <Building2 className="w-8 h-8 text-primary mr-3" />
                    <h3 className="font-montserrat font-semibold text-xl">GESIB en chiffres</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">200+</div>
                      <div className="text-sm text-muted-foreground">Biens gérés</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-secondary mb-2">500+</div>
                      <div className="text-sm text-muted-foreground">Clients satisfaits</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-success mb-2">4</div>
                      <div className="text-sm text-muted-foreground">Services intégrés</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-warning mb-2">5+</div>
                      <div className="text-sm text-muted-foreground">Années d'expérience</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="gesib-section bg-muted/30">
          <div className="gesib-container">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="gesib-card">
                <h3 className="font-montserrat font-bold text-2xl mb-4 text-primary">Notre Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Simplifier et accompagner nos clients dans leurs projets immobiliers et leurs 
                  besoins de services au Sénégal, en offrant des solutions complètes, transparentes 
                  et adaptées à chaque situation.
                </p>
              </div>
              
              <div className="gesib-card">
                <h3 className="font-montserrat font-bold text-2xl mb-4 text-secondary">Notre Vision</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Devenir la référence incontournable des services intégrés au Sénégal, 
                  reconnus pour notre excellence, notre innovation et notre engagement 
                  envers la satisfaction client.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="gesib-section">
          <div className="gesib-container">
            <div className="text-center mb-16">
              <h2 className="font-montserrat font-bold text-3xl mb-4">
                Nos <span className="text-primary">Valeurs</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Les principes qui guident notre action quotidienne et nos relations avec nos clients
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => {
                const IconComponent = value.icon;
                return (
                  <div key={value.title} className="text-center group">
                    <div className="bg-primary/10 group-hover:bg-primary group-hover:text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300">
                      <IconComponent className="w-8 h-8" />
                    </div>
                    <h3 className="font-montserrat font-semibold text-lg mb-2">{value.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="gesib-section bg-muted/30">
          <div className="gesib-container">
            <div className="text-center mb-16">
              <h2 className="font-montserrat font-bold text-3xl mb-4">
                Notre <span className="text-primary">Équipe</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Des professionnels expérimentés à votre service pour vous accompagner dans tous vos projets
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {teamMembers.map((member, index) => (
                <div key={member.name} className="gesib-card text-center group hover:scale-[1.02] transition-all duration-300">
                  <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-montserrat font-semibold text-lg mb-1">{member.name}</h3>
                  <p className="text-primary font-medium mb-2">{member.role}</p>
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{member.description}</p>
                  
                  <div className="border-t border-border/50 pt-4 space-y-2">
                    <div className="text-sm">
                      <span className="font-medium">Tél:</span> {member.phone}
                    </div>
                    <a 
                      href={`https://wa.me/221${member.phone.replace(/\s/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gesib-btn-primary text-xs px-4 py-2 mt-3"
                    >
                      Contacter
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications */}
        <section className="gesib-section">
          <div className="gesib-container">
            <div className="gesib-card max-w-4xl mx-auto text-center">
              <h2 className="font-montserrat font-bold text-2xl mb-6">Nos Certifications</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Informations Légales</h3>
                  <div className="space-y-2 text-muted-foreground">
                    <p><strong>RCCM:</strong> SN DKR.2025.B.10907</p>
                    <p><strong>NINEA:</strong> 011998963</p>
                    <p><strong>Siège social:</strong> Cité Mixta, Îlot 33 E02 en face Cité Damel, Dakar</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg mb-2">Nos Engagements</h3>
                  <div className="space-y-2 text-muted-foreground">
                    <p>✓ Transparence totale dans nos transactions</p>
                    <p>✓ Respect des délais et engagements</p>
                    <p>✓ Service client disponible 6j/7</p>
                    <p>✓ Suivi personnalisé de chaque dossier</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border/50">
                <p className="text-muted-foreground italic">
                  "Faire l'immobilier autrement, c'est placer l'humain au centre de chaque transaction 
                  et accompagner nos clients avec transparence et professionnalisme."
                </p>
                <p className="font-semibold mt-2">- Aboubacar TIMERA, Directeur Général</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;