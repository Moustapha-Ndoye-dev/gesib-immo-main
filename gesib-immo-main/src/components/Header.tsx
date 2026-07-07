import { useState } from 'react';
import { Phone, Menu, X, MapPin, ChevronDown, Building2, Car, Building, Sparkles, Truck, Plane } from 'lucide-react';
import Logo from '@/components/ui/logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-background/95 backdrop-blur-sm border-b border-border/50 sticky top-0 z-50">
      {/* Top contact bar */}
      <div className="bg-primary text-primary-foreground py-2">
        <div className="gesib-container">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-3 md:gap-6 flex-wrap">
              <div className="flex items-center gap-1">
                <Phone className="w-4 h-4" />
                <a href="tel:+221764035710" className="hover:underline">+221 76 403 57 10</a>
              </div>
              <div className="hidden sm:flex items-center gap-1">
                <Phone className="w-4 h-4" />
                <a href="tel:+221777355765" className="hover:underline">+221 77 735 57 65</a>
              </div>
              <div className="hidden md:flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>Cité Mixta, Dakar</span>
              </div>
            </div>
            <div className="hidden md:block">
              <a href="mailto:info@gesibimmo.com" className="hover:underline">info@gesibimmo.com</a>
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="gesib-container py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Logo size="md" variant="full" />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="/" className="text-foreground hover:text-primary transition-colors duration-300 font-medium">
              Accueil
            </a>
            <a href="/services" className="text-foreground hover:text-primary transition-colors duration-300 font-medium">
              Services
            </a>
            
            {/* Dropdown for Biens */}
            <DropdownMenu>
              <DropdownMenuTrigger className="text-foreground hover:text-primary transition-colors duration-300 font-medium flex items-center gap-1 outline-none">
                Biens
                <ChevronDown className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-background border border-border shadow-lg min-w-[200px]">
                <DropdownMenuItem asChild>
                  <a href="/biens/immobilier" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Biens Immobiliers
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/biens/automobiles" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Car className="w-4 h-4" />
                    Automobiles
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Dropdown for Portfolio */}
            <DropdownMenu>
              <DropdownMenuTrigger className="text-foreground hover:text-primary transition-colors duration-300 font-medium flex items-center gap-1 outline-none">
                Portfolio
                <ChevronDown className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-background border border-border shadow-lg min-w-[200px]">
                <DropdownMenuItem asChild>
                  <a href="/portfolio/immobilier" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Immobilier
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/portfolio/nettoyage" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Nettoyage
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/portfolio/transport" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Truck className="w-4 h-4" />
                    Transport
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/portfolio/voyage" className="w-full cursor-pointer px-3 py-2 flex items-center gap-2">
                    <Plane className="w-4 h-4" />
                    Voyage
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <a href="/a-propos" className="text-foreground hover:text-primary transition-colors duration-300 font-medium">
              À propos
            </a>
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <a 
              href="/#contact" 
              className="gesib-btn-secondary"
            >
              Contactez-nous
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-primary"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border/50 pt-4">
            <div className="flex flex-col space-y-4">
              <a 
                href="/" 
                className="text-foreground hover:text-primary transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Accueil
              </a>
              <a 
                href="/services" 
                className="text-foreground hover:text-primary transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Services
              </a>
              
              {/* Mobile Submenu for Biens */}
              <div className="flex flex-col space-y-2 pl-2">
                <span className="text-foreground/70 text-sm font-medium">Biens</span>
                <a 
                  href="/biens/immobilier" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Building2 className="w-4 h-4" />
                  Biens Immobiliers
                </a>
                <a 
                  href="/biens/automobiles" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Car className="w-4 h-4" />
                  Automobiles
                </a>
              </div>

              {/* Mobile Submenu for Portfolio */}
              <div className="flex flex-col space-y-2 pl-2">
                <span className="text-foreground/70 text-sm font-medium">Portfolio</span>
                <a 
                  href="/portfolio/immobilier" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Building className="w-4 h-4" />
                  Immobilier
                </a>
                <a 
                  href="/portfolio/nettoyage" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Sparkles className="w-4 h-4" />
                  Nettoyage
                </a>
                <a 
                  href="/portfolio/transport" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Truck className="w-4 h-4" />
                  Transport
                </a>
                <a 
                  href="/portfolio/voyage" 
                  className="pl-4 text-foreground hover:text-primary transition-colors duration-300 flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Plane className="w-4 h-4" />
                  Voyage
                </a>
              </div>
              
              <a 
                href="/a-propos" 
                className="text-foreground hover:text-primary transition-colors duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                À Propos
              </a>
              <a 
                href="#contact" 
                className="text-foreground hover:text-primary transition-colors duration-300 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </a>
              <a 
                href="#contact" 
                className="gesib-btn-secondary w-fit"
                onClick={() => setIsMenuOpen(false)}
              >
                Contactez-nous
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;