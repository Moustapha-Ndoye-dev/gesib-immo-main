import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
}

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  const location = useLocation();
  
  // Génération automatique des breadcrumbs basée sur l'URL si aucun item fourni
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const pathnames = location.pathname.split('/').filter(x => x);
    
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Accueil', href: '/' }
    ];
    
    const pathMap: { [key: string]: string } = {
      'a-propos': 'À propos',
      'services': 'Nos Services',
      'biens': 'Biens Immobiliers',
      'contact': 'Contact'
    };
    
    pathnames.forEach((pathname, index) => {
      const href = `/${pathnames.slice(0, index + 1).join('/')}`;
      const label = pathMap[pathname] || pathname.charAt(0).toUpperCase() + pathname.slice(1);
      
      breadcrumbs.push({
        label,
        href: index === pathnames.length - 1 ? undefined : href // Dernier élément sans lien
      });
    });
    
    return breadcrumbs;
  };
  
  const breadcrumbItems = items || generateBreadcrumbs();
  
  if (breadcrumbItems.length <= 1) return null;
  
  // Données structurées pour les breadcrumbs
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      ...(item.href && { "item": `https://gesib.sn${item.href}` })
    }))
  };
  
  return (
    <>
      {/* Données structurées pour les breadcrumbs */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
      
      {/* Breadcrumbs visuels */}
      <nav aria-label="Fil d'Ariane" className="py-4 border-b border-border/20">
        <div className="gesib-container">
          <ol className="flex items-center space-x-2 text-sm">
            {breadcrumbItems.map((item, index) => (
              <li key={`breadcrumb-${item.label}-${index}`} className="flex items-center">
                {index > 0 && (
                  <ChevronRight className="w-4 h-4 text-muted-foreground mx-2" />
                )}
                
                {item.href ? (
                  <Link 
                    to={item.href}
                    className="flex items-center text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {index === 0 && <Home className="w-4 h-4 mr-1" />}
                    {item.label}
                  </Link>
                ) : (
                  <span className="flex items-center text-foreground font-medium">
                    {index === 0 && <Home className="w-4 h-4 mr-1" />}
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </>
  );
};

export default Breadcrumbs;
