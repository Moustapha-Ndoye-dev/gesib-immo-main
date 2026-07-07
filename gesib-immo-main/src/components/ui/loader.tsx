import React from 'react';
import logoImage from '@/assets/logo_gesib.png';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'logo' | 'fullscreen';
  text?: string;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ 
  size = 'md', 
  variant = 'spinner', 
  text = 'Chargement...', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg'
  };

  // Variant fullscreen - Écran complet avec backdrop
  if (variant === 'fullscreen') {
    return (
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
                     <div className={`${sizeClasses.xl} animate-spin`}>
             <img 
               src={logoImage} 
               alt="GESIB Logo" 
               className="w-full h-full object-contain"
             />
           </div>
          {text && (
            <p className={`text-muted-foreground ${textSizes.lg} font-medium`}>
              {text}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Variant logo - Logo avec animation de rotation
  if (variant === 'logo') {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <div className={`${sizeClasses[size]} animate-spin`}>
          <img 
            src={logoImage} 
            alt="GESIB Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        {text && (
          <p className={`mt-2 text-muted-foreground ${textSizes[size]}`}>
            {text}
          </p>
        )}
      </div>
    );
  }

  // Variant dots - Trois points qui rebondissent
  if (variant === 'dots') {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <div className={`${sizeClasses.sm} bg-sky-600 rounded-full animate-bounce`} style={{ animationDelay: '0ms' }}></div>
        <div className={`${sizeClasses.sm} bg-orange-500 rounded-full animate-bounce`} style={{ animationDelay: '150ms' }}></div>
        <div className={`${sizeClasses.sm} bg-sky-600 rounded-full animate-bounce`} style={{ animationDelay: '300ms' }}></div>
        {text && (
          <span className={`ml-2 text-muted-foreground ${textSizes[size]}`}>
            {text}
          </span>
        )}
      </div>
    );
  }

  // Variant spinner - Spinner classique
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className={`animate-spin rounded-full border-2 border-gray-200 border-t-sky-600 ${sizeClasses[size]}`}></div>
      {text && (
        <p className={`mt-2 text-muted-foreground ${textSizes[size]}`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
