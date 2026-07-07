import { Phone, Mail, MapPin } from 'lucide-react';
import Logo from '@/components/ui/logo';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Main Footer Content */}
      <div className="gesib-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center mb-6">
              <Logo size="lg" variant="full" className="filter brightness-0 invert" />
            </div>
            
            <p className="text-primary-foreground/90 mb-6 leading-relaxed">
              GESIB (Global Entrepreneurship Innovation Bâtiment) est votre interlocuteur unique pour 
              l'immobilier, le nettoyage, le transport et le voyage au Sénégal. Nous accompagnons 
              particuliers et entreprises avec des solutions complètes et personnalisées.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <MapPin className="w-5 h-5 mr-3 text-secondary" />
                <span className="text-primary-foreground/90">Cité Mixta, Îlot 33 E02, Dakar</span>
              </div>
              <div className="flex items-center">
                <Phone className="w-5 h-5 mr-3 text-secondary" />
                <div className="flex flex-col gap-1">
                  <span className="text-primary-foreground/90">+221 76 403 57 10 / +221 77 735 57 65</span>
                </div>
              </div>
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-secondary" />
                <span className="text-primary-foreground/90">info@gesibimmo.com</span>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-montserrat font-semibold text-lg mb-6">Nos Services</h4>
            <ul className="space-y-3">
              <li>
                <a href="/services#immo" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  GESIB IMMO
                </a>
              </li>
              <li>
                <a href="/services#cleaning" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  GESIB CLEANING
                </a>
              </li>
              <li>
                <a href="/services#transport" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  GESIB TRANSPORT
                </a>
              </li>
              <li>
                <a href="/services#voyage" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  GESIB VOYAGE
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-montserrat font-semibold text-lg mb-6">Liens Rapides</h4>
            <ul className="space-y-3">
              <li>
                <a href="/#accueil" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  Accueil
                </a>
              </li>
              <li>
                <a href="/a-propos" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  À Propos
                </a>
              </li>
              <li>
                <a href="/#biens" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  Biens Immobiliers
                </a>
              </li>
              <li>
                <a href="/#contact" className="text-primary-foreground/80 hover:text-white transition-colors duration-300">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/20">
        <div className="gesib-container py-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-primary-foreground/80 text-sm mb-4 md:mb-0">
              © {currentYear} GESIB. Tous droits réservés. RCCM: SN DKR.2025.B.10907 | NINEA: 011998963
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;