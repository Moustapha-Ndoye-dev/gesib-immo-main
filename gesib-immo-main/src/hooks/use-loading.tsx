import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface LoadingState {
  isLoading: boolean;
  message: string;
}

export function useLoading() {
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    message: 'Chargement...'
  });

  const startLoading = (message: string = 'Chargement...') => {
    setLoadingState({ isLoading: true, message });
  };

  const stopLoading = () => {
    setLoadingState({ isLoading: false, message: 'Chargement...' });
  };

  return {
    ...loadingState,
    startLoading,
    stopLoading
  };
}

// Hook pour le loading de navigation avec React Router
export function useNavigationLoading() {
  const [isNavigating, setIsNavigating] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Démarrer le loading quand la route change
    setIsNavigating(true);
    
    // Arrêter le loading après un court délai pour simuler le chargement
    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 800); // 800ms pour voir le spinner

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return isNavigating;
}
