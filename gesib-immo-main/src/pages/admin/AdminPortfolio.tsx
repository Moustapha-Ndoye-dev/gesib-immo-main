import { useState } from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Portfolio, ServiceCategory, PortfolioInsert } from '@/types/portfolio';
import { Button } from '@/components/ui/button';
import { PortfolioPreviewModal } from '@/components/admin/PortfolioPreviewModal';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Star, Eye, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { MediaUpload } from '@/components/ui/media-upload';
import { Textarea } from '@/components/ui/textarea';

export default function AdminPortfolio() {
  const { portfolios, loading, addPortfolio, updatePortfolio, deletePortfolio } = usePortfolio();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null);
  const [previewPortfolio, setPreviewPortfolio] = useState<Portfolio | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [formData, setFormData] = useState<Partial<PortfolioInsert>>({
    service_category: 'immo',
    title: '',
    description: '',
    images: [],
    videos: [],
    featured: false,
    status: 'publié',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPortfolio) {
      await updatePortfolio(editingPortfolio.id, formData);
    } else {
      await addPortfolio(formData as PortfolioInsert);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      service_category: 'immo',
      title: '',
      description: '',
      images: [],
      videos: [],
      featured: false,
      status: 'publié',
    });
    setEditingPortfolio(null);
  };

  const handleEdit = (portfolio: Portfolio) => {
    setEditingPortfolio(portfolio);
    setFormData(portfolio);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      await deletePortfolio(deleteId);
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const getCategoryLabel = (category: ServiceCategory) => {
    const labels = {
      immo: 'Immobilier',
      cleaning: 'Nettoyage',
      transport: 'Transport',
      voyage: 'Voyage'
    };
    return labels[category];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'publié': return 'bg-green-100 text-green-800';
      case 'brouillon': return 'bg-yellow-100 text-yellow-800';
      case 'archivé': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Pagination
  const totalPages = Math.ceil(portfolios.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPortfolios = portfolios.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePreview = (portfolio: Portfolio) => {
    setPreviewPortfolio(portfolio);
    setIsPreviewOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Portfolio</h1>
          <p className="text-muted-foreground">Gérez vos réalisations par service</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une réalisation
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPortfolio ? 'Modifier' : 'Ajouter'} une réalisation
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Catégorie de service *</Label>
                <Select
                  value={formData.service_category}
                  onValueChange={(value) => setFormData({ ...formData, service_category: value as ServiceCategory })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immo">Immobilier</SelectItem>
                    <SelectItem value="cleaning">Nettoyage</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="voyage">Voyage</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Titre *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date du projet</Label>
                  <Input
                    type="date"
                    value={formData.project_date || ''}
                    onChange={(e) => setFormData({ ...formData, project_date: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nom du client</Label>
                  <Input
                    value={formData.client_name || ''}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Localisation</Label>
                <Input
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Images et Vidéos</Label>
                <MediaUpload
                  images={formData.images || []}
                  videos={formData.videos || []}
                  onImagesChange={(images) => setFormData({ ...formData, images })}
                  onVideosChange={(videos) => setFormData({ ...formData, videos })}
                  maxImages={10}
                  maxVideos={5}
                  bucketName="portfolio-media"
                  folderPath="portfolio"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>Projet mis en avant</Label>
                <Switch
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Statut</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="publié">Publié</SelectItem>
                    <SelectItem value="brouillon">Brouillon</SelectItem>
                    <SelectItem value="archivé">Archivé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingPortfolio ? 'Mettre à jour' : 'Ajouter'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des portfolios ({portfolios.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : portfolios.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucune réalisation. Commencez par en ajouter une.</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Photo</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPortfolios.map((portfolio) => (
                    <TableRow key={portfolio.id}>
                      <TableCell>
                        <div className="w-16 h-12 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                          {portfolio.images?.[0] ? (
                            <img 
                              src={portfolio.images[0]} 
                              alt={portfolio.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-medium">{portfolio.title}</div>
                            {portfolio.client_name && (
                              <div className="text-sm text-muted-foreground">Client: {portfolio.client_name}</div>
                            )}
                          </div>
                          {portfolio.featured && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getCategoryLabel(portfolio.service_category)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {portfolio.project_date ? new Date(portfolio.project_date).toLocaleDateString('fr-FR') : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(portfolio.status || 'publié')}>
                          {portfolio.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handlePreview(portfolio)}
                            title="Voir"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleEdit(portfolio)}
                            title="Modifier"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(portfolio.id)}
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} sur {totalPages} ({portfolios.length} réalisations)
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <PortfolioPreviewModal
        portfolio={previewPortfolio}
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
      />

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer la réalisation"
        description="Êtes-vous sûr de vouloir supprimer cette réalisation ? Cette action est irréversible."
      />
    </div>
  );
}
