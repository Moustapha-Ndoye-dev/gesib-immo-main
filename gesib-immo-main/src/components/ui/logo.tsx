import React from 'react';
import logoImage from '@/assets/logo_gesib.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon' | 'text';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', variant = 'full', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  // Variant icon - juste l'image du logo
  if (variant === 'icon') {
    return (
      <div className={`${sizeClasses[size]} ${className}`}>
        <img 
          src={logoImage} 
          alt="GESIB Logo" 
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  // Variant text - juste le texte
  if (variant === 'text') {
    return (
      <div className={`flex flex-col ${className}`}>
        <h1 className={`font-montserrat font-bold ${textSizes[size]} text-sky-600`}>
          GESIB
        </h1>
        <p className="text-xs text-muted-foreground">Faire l'immobilier autrement</p>
      </div>
    );
  }

  // Variant full - Logo complet avec texte
  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className={sizeClasses[size]}>
        <img 
          src={logoImage} 
          alt="GESIB Logo" 
          className="w-full h-full object-contain"
        />
      </div>
      <div className="flex flex-col">
        <h1 className={`font-montserrat font-bold ${textSizes[size]} text-sky-600`}>
          GESIB
        </h1>
        <p className="text-xs text-muted-foreground">Faire l'immobilier autrement</p>
      </div>
    </div>
  );
};

export default Logo;
