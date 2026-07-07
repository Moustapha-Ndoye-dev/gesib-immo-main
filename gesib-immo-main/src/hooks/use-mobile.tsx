import { useState, useEffect } from 'react';

export function useMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

export function useAnchorScroll() {
  useEffect(() => {
    const handleAnchorScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        // Délai pour laisser le temps à la page de se charger
        setTimeout(() => {
          const element = document.querySelector(hash);
          if (element) {
            const headerHeight = 120; // Hauteur approximative du header
            const elementPosition = (element as HTMLElement).offsetTop - headerHeight;
            window.scrollTo({
              top: elementPosition,
              behavior: 'smooth'
            });
          }
        }, 100);
      } else {
        // Si pas de hash, aller en haut de la page
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }
    };

    // Appliquer le scroll au chargement de la page
    handleAnchorScroll();

    // Écouter les changements de hash
    window.addEventListener('hashchange', handleAnchorScroll);
    
    // Écouter les changements de route (pour les liens inter-pages)
    window.addEventListener('popstate', handleAnchorScroll);
    
    return () => {
      window.removeEventListener('hashchange', handleAnchorScroll);
      window.removeEventListener('popstate', handleAnchorScroll);
    };
  }, []);
}
