import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, User, Star } from "lucide-react";
import { Portfolio } from "@/types/portfolio";

interface PortfolioPreviewModalProps {
  portfolio: Portfolio | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PortfolioPreviewModal = ({ portfolio, open, onOpenChange }: PortfolioPreviewModalProps) => {
  if (!portfolio) return null;

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      'immo': 'Immobilier',
      'cleaning': 'Nettoyage',
      'transport': 'Transport',
      'voyage': 'Voyage'
    };
    return categories[category] || category;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">{portfolio.title}</DialogTitle>
            {portfolio.featured && (
              <Badge variant="default" className="gap-1">
                <Star className="h-3 w-3" />
                Mis en avant
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Media Gallery */}
          {portfolio.images && portfolio.images.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {portfolio.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${portfolio.title} - Image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
              ))}
            </div>
          )}

          {/* Videos */}
          {portfolio.videos && portfolio.videos.length > 0 && (
            <div className="grid grid-cols-1 gap-4">
              {portfolio.videos.map((video, index) => (
                <video
                  key={index}
                  src={video}
                  controls
                  className="w-full rounded-lg"
                >
                  Votre navigateur ne supporte pas la lecture de vidéos.
                </video>
              ))}
            </div>
          )}

          {/* Category and Status */}
          <div className="flex gap-2">
            <Badge variant="outline">{getCategoryLabel(portfolio.service_category)}</Badge>
            <Badge variant={portfolio.status === 'publié' ? 'default' : 'secondary'}>
              {portfolio.status}
            </Badge>
          </div>

          {/* Project Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {portfolio.client_name && (
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-semibold">{portfolio.client_name}</p>
                </div>
              </div>
            )}

            {portfolio.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Localisation</p>
                  <p className="font-semibold">{portfolio.location}</p>
                </div>
              </div>
            )}

            {portfolio.project_date && (
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-semibold">
                    {new Date(portfolio.project_date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          {portfolio.description && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Description du projet</h3>
              <p className="text-muted-foreground whitespace-pre-line">{portfolio.description}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
