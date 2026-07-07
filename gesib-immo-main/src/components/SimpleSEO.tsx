import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  structuredData?: object;
  noIndex?: boolean;
  canonical?: string;
}

const SimpleSEO = ({
  title = 'GESIB - Immobilier, Nettoyage, Transport & Voyage au Sénégal',
  description = 'GESIB, votre partenaire de confiance au Sénégal pour l\'immobilier, nettoyage professionnel, transport et voyage. Solutions complètes depuis 2020. Contactez-nous !',
  keywords = 'immobilier Sénégal, nettoyage professionnel Dakar, transport Sénégal, voyage Sénégal, GESIB, agence immobilière Dakar, location Dakar, vente immobilière, services intégrés',
  image = 'https://gesib.sn/og-image.jpg',
  url,
  type = 'website',
  publishedTime,
  modifiedTime,
  author = 'GESIB',
  structuredData,
  noIndex = false,
  canonical
}: SEOProps) => {
  
  useEffect(() => {
    const siteUrl = 'https://gesib.sn';
    const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
    const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`;

    // Titre de la page
    document.title = title;

    // Fonction pour créer ou mettre à jour une balise meta
    const setMeta = (selector: string, content: string) => {
      let meta = document.querySelector(selector) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        if (selector.includes('name=')) {
          meta.name = selector.match(/name="([^"]*)"/)![1];
        } else if (selector.includes('property=')) {
          meta.setAttribute('property', selector.match(/property="([^"]*)"/)![1]);
        }
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // Meta tags de base
    setMeta('meta[name="description"]', description);
    setMeta('meta[name="keywords"]', keywords);
    setMeta('meta[name="author"]', author);

    // Robots
    if (noIndex) {
      setMeta('meta[name="robots"]', 'noindex,nofollow');
    } else {
      setMeta('meta[name="robots"]', 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1');
    }

    // Open Graph
    setMeta('meta[property="og:type"]', type);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:image"]', fullImage);
    setMeta('meta[property="og:url"]', fullUrl);
    setMeta('meta[property="og:site_name"]', 'GESIB');
    setMeta('meta[property="og:locale"]', 'fr_SN');

    // Twitter Cards
    setMeta('meta[name="twitter:card"]', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:image"]', fullImage);
    setMeta('meta[name="twitter:site"]', '@gesib_sn');

    // Meta tags additionnels
    setMeta('meta[name="geo.region"]', 'SN');
    setMeta('meta[name="geo.placename"]', 'Dakar');

    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical || fullUrl;

    // Données structurées
    if (structuredData) {
      // Supprimer les anciens scripts LD+JSON
      const oldScripts = document.querySelectorAll('script[type="application/ld+json"]');
      oldScripts.forEach(script => script.remove());

      // Ajouter le nouveau script
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    // Données structurées par défaut
    const defaultStructuredData = {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "GESIB",
      "description": "Groupe d'entreprises spécialisé dans l'immobilier, le nettoyage, le transport et le voyage au Sénégal",
      "url": siteUrl,
      "logo": `${siteUrl}/logo.png`,
      "foundingDate": "2020",
      "founder": {
        "@type": "Person",
        "name": "Aboubacar TIMERA"
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Cité Mixta, Îlot 33 E02 en face Cité Damel",
        "addressLocality": "Dakar",
        "addressCountry": "SN"
      },
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+221-77-998-60-73",
          "contactType": "customer service",
          "availableLanguage": ["French", "Wolof"]
        }
      ],
      "sameAs": [
        "https://www.facebook.com/gesib.sn",
        "https://www.instagram.com/gesib.sn",
        "https://www.linkedin.com/company/gesib"
      ],
      "areaServed": {
        "@type": "Country",
        "name": "Sénégal"
      }
    };

    // Ajouter les données structurées par défaut si pas de structuredData personnalisées
    if (!structuredData) {
      const defaultScript = document.createElement('script');
      defaultScript.type = 'application/ld+json';
      defaultScript.textContent = JSON.stringify(defaultStructuredData);
      document.head.appendChild(defaultScript);
    }

  }, [title, description, keywords, image, url, type, publishedTime, modifiedTime, author, structuredData, noIndex, canonical]);

  return null; // Ce composant ne rend rien visuellement
};

export default SimpleSEO;
