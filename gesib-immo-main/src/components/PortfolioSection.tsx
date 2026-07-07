import { useState } from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { ServiceCategory } from '@/types/portfolio';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Star, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

interface PortfolioSectionProps {
  category: ServiceCategory;
}

const ITEMS_PER_PAGE = 12;

export const PortfolioSection = ({ category }: PortfolioSectionProps) => {
  const { portfolios, loading } = usePortfolio(category);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination
  const totalPages = Math.ceil(portfolios.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedPortfolios = portfolios.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <Skeleton className="aspect-[4/3] w-full" />
            <CardContent className="p-4 space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (portfolios.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Aucune réalisation disponible pour le moment.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedPortfolios.map((portfolio) => (
        <Card 
          key={portfolio.id} 
          className="group overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
          onClick={() => navigate(`/portfolio/${category}/${portfolio.id}`)}
        >
            <div className="relative aspect-[4/3] overflow-hidden">
              {portfolio.images?.[0] ? (
                <img
                  src={portfolio.images[0]}
                  alt={portfolio.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Aucune image</span>
                </div>
              )}
              {portfolio.featured && (
                <Badge className="absolute top-3 right-3 bg-secondary gap-1">
                  <Star className="w-3 h-3 fill-current" />
                  Projet phare
                </Badge>
              )}
              {(portfolio.images && portfolio.images.length > 1) || (portfolio.videos && portfolio.videos.length > 0) ? (
                <Badge className="absolute bottom-3 right-3 bg-background/80 text-foreground">
                  {((portfolio.images?.length || 0) + (portfolio.videos?.length || 0))} médias
                </Badge>
              ) : null}
            </div>

            <CardContent className="p-4 space-y-3">
              <h3 className="font-bold text-lg text-foreground line-clamp-2">
                {portfolio.title}
              </h3>

            <p className="text-sm text-muted-foreground line-clamp-3">
              {portfolio.description}
            </p>

            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {portfolio.project_date && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(portfolio.project_date).toLocaleDateString('fr-FR')}</span>
                </div>
              )}
              {portfolio.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{portfolio.location}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
              <span>Voir le projet</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) handlePageChange(currentPage - 1);
                  }}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(page);
                    }}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext 
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) handlePageChange(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </>
  );
};
