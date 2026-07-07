import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { PropertyPreviewModal } from '@/components/admin/PropertyPreviewModal';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, Eye, Search, Filter, Image, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Loader from '@/components/ui/loader';
import { ImageUploadSupabase } from '@/components/ui/image-upload-supabase';
import { Property, PropertyType, PropertyCategory, PropertyStatus } from '@/types/property';

export function AdminProperties() {
  const { toast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [previewProperty, setPreviewProperty] = useState<Property | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    type: 'vente' as PropertyType,
    property_type: 'appartement' as PropertyCategory,
    surface: '',
    rooms: '',
    bathrooms: '',
    status: 'disponible' as PropertyStatus,
    images: [] as string[],
    // Champs spécifiques à la location
    deposit: '',
    utilities_included: false,
    furnished: false,
    // Champs spécifiques à la vente
    year_built: '',
    parking_spaces: '',
    garden: false,
    pool: false,
    // Champs spécifiques aux terrains
    zoning: '',
    utilities_available: false,
  });

  // Fetch properties from Supabase
  const fetchProperties = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des biens:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les biens",
          variant: "destructive",
        });
        return;
      }

      setProperties((data as Property[]) || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.price || !formData.location) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      const propertyData = {
        title: formData.title,
        description: formData.description,
        price: parseInt(formData.price),
        location: formData.location,
        type: formData.type,
        property_type: formData.property_type,
        surface: parseInt(formData.surface) || 0,
        rooms: parseInt(formData.rooms) || 0,
        status: formData.status,
        images: formData.images,
      };

      let result;
      if (editingProperty) {
        // Update existing property
        const { error } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', editingProperty.id);
        result = { error };
      } else {
        // Create new property
        const { error } = await supabase
          .from('properties')
          .insert([propertyData]);
        result = { error };
      }

      if (result.error) {
        toast({
          title: "Erreur",
          description: result.error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Succès",
        description: editingProperty ? "Bien modifié avec succès" : "Bien ajouté avec succès",
      });

      // Reset form and refresh data
      setFormData({
        title: '',
        description: '',
        price: '',
        location: '',
        type: 'vente',
        property_type: 'appartement',
        surface: '',
        rooms: '',
        bathrooms: '',
        status: 'disponible',
        images: [],
        // Champs spécifiques à la location
        deposit: '',
        utilities_included: false,
        furnished: false,
        // Champs spécifiques à la vente
        year_built: '',
        parking_spaces: '',
        garden: false,
        pool: false,
        // Champs spécifiques aux terrains
        zoning: '',
        utilities_available: false,
      });
      setEditingProperty(null);
      setIsDialogOpen(false);
      fetchProperties();
    } catch (error) {
      console.error('Erreur:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (property: Property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      description: property.description,
      price: property.price.toString(),
      location: property.location,
      type: property.type,
      property_type: property.property_type,
      surface: property.surface.toString(),
      rooms: property.rooms.toString(),
      bathrooms: '',
      status: property.status,
      images: property.images || [],
      // Champs spécifiques à la location
      deposit: '',
      utilities_included: false,
      furnished: false,
      // Champs spécifiques à la vente
      year_built: '',
      parking_spaces: '',
      garden: false,
      pool: false,
      // Champs spécifiques aux terrains
      zoning: '',
      utilities_available: false,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (propertyId: string) => {
    setPropertyToDelete(propertyId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!propertyToDelete) return;

    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyToDelete);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Bien supprimé avec succès",
      });
      fetchProperties();
    } catch (error) {
      console.error('Erreur:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le bien",
        variant: "destructive",
      });
    } finally {
      setIsDeleteDialogOpen(false);
      setPropertyToDelete(null);
    }
  };

  const formatPrice = (price: number, type: string) => {
    return new Intl.NumberFormat('fr-FR').format(price) + (type === 'vente' ? ' FCFA' : ' FCFA/mois');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponible': return 'bg-green-100 text-green-800';
      case 'vendu': return 'bg-red-100 text-red-800';
      case 'loue': return 'bg-blue-100 text-blue-800';
      case 'suspendu': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'vente': return 'Vente';
      case 'location': return 'Location';
      default: return type;
    }
  };

  const getPropertyTypeLabel = (type: string) => {
    switch (type) {
      case 'appartement': return 'Appartement';
      case 'maison': return 'Maison';
      case 'bureau': return 'Bureau';
      case 'terrain': return 'Terrain';
      default: return type;
    }
  };

  // Fonctions pour déterminer quels champs afficher
  const isLocationType = () => formData.type === 'location';
  const isSaleType = () => formData.type === 'vente';
  const isTerrainType = () => formData.property_type === 'terrain';
  const isBuildingType = () => ['appartement', 'maison', 'bureau'].includes(formData.property_type);

  // Fonction pour obtenir le placeholder du prix selon le type
  const getPricePlaceholder = () => {
    if (isLocationType()) {
      return 'Loyer mensuel en FCFA';
    }
    return 'Prix de vente en FCFA';
  };

  // Fonction pour obtenir le label du prix selon le type
  const getPriceLabel = () => {
    if (isLocationType()) {
      return 'Loyer mensuel *';
    }
    return 'Prix de vente *';
  };

  // Filter properties
  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || property.status === statusFilter;
    const matchesType = typeFilter === 'all' || property.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProperties = filteredProperties.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePreview = (property: Property) => {
    setPreviewProperty(property);
    setIsPreviewOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader variant="logo" size="lg" text="Chargement des biens..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Biens Immobiliers</h1>
          <p className="text-muted-foreground">Gérez votre portefeuille immobilier ({properties.length} biens)</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingProperty(null);
              setFormData({
                title: '',
                description: '',
                price: '',
                location: '',
                type: 'vente',
                property_type: 'appartement',
                surface: '',
                rooms: '',
                bathrooms: '',
                status: 'disponible',
                images: [],
                // Champs spécifiques à la location
                deposit: '',
                utilities_included: false,
                furnished: false,
                // Champs spécifiques à la vente
                year_built: '',
                parking_spaces: '',
                garden: false,
                pool: false,
                // Champs spécifiques aux terrains
                zoning: '',
                utilities_available: false,
              });
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un bien
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProperty ? 'Modifier le bien' : 'Ajouter un nouveau bien'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Titre du bien"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Localisation *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Adresse du bien"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description détaillée du bien"
                  rows={3}
                />
              </div>

              {/* Prix et informations de base */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">{getPriceLabel()}</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder={getPricePlaceholder()}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surface">Surface (m²)</Label>
                  <Input
                    id="surface"
                    type="number"
                    value={formData.surface}
                    onChange={(e) => setFormData({ ...formData, surface: e.target.value })}
                    placeholder="Surface en m²"
                  />
                </div>
                {isBuildingType() && (
                  <div className="space-y-2">
                    <Label htmlFor="rooms">Pièces</Label>
                    <Input
                      id="rooms"
                      type="number"
                      value={formData.rooms}
                      onChange={(e) => setFormData({ ...formData, rooms: e.target.value })}
                      placeholder="Nombre de pièces"
                    />
                  </div>
                )}
              </div>

              {/* Champs spécifiques aux bâtiments */}
              {isBuildingType() && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bathrooms">Salles de bain</Label>
                    <Input
                      id="bathrooms"
                      type="number"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                      placeholder="Nombre de salles de bain"
                    />
                  </div>
                  {isSaleType() && (
                    <div className="space-y-2">
                      <Label htmlFor="year_built">Année de construction</Label>
                      <Input
                        id="year_built"
                        type="number"
                        value={formData.year_built}
                        onChange={(e) => setFormData({ ...formData, year_built: e.target.value })}
                        placeholder="Ex: 2020"
                        min="1900"
                        max={new Date().getFullYear()}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Champs spécifiques à la location */}
              {isLocationType() && isBuildingType() && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="deposit">Caution</Label>
                      <Input
                        id="deposit"
                        type="number"
                        value={formData.deposit}
                        onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                        placeholder="Montant de la caution en FCFA"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Options incluses</Label>
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="utilities_included"
                          checked={formData.utilities_included}
                          onCheckedChange={(checked) => setFormData({ ...formData, utilities_included: !!checked })}
                        />
                        <Label htmlFor="utilities_included" className="text-sm">
                          Charges incluses
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="furnished"
                          checked={formData.furnished}
                          onCheckedChange={(checked) => setFormData({ ...formData, furnished: !!checked })}
                        />
                        <Label htmlFor="furnished" className="text-sm">
                          Meublé
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Champs spécifiques à la vente */}
              {isSaleType() && isBuildingType() && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="parking_spaces">Places de parking</Label>
                      <Input
                        id="parking_spaces"
                        type="number"
                        value={formData.parking_spaces}
                        onChange={(e) => setFormData({ ...formData, parking_spaces: e.target.value })}
                        placeholder="Nombre de places"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Équipements</Label>
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="garden"
                          checked={formData.garden}
                          onCheckedChange={(checked) => setFormData({ ...formData, garden: !!checked })}
                        />
                        <Label htmlFor="garden" className="text-sm">
                          Jardin
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="pool"
                          checked={formData.pool}
                          onCheckedChange={(checked) => setFormData({ ...formData, pool: !!checked })}
                        />
                        <Label htmlFor="pool" className="text-sm">
                          Piscine
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Champs spécifiques aux terrains */}
              {isTerrainType() && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="zoning">Zone d'urbanisation</Label>
                      <Input
                        id="zoning"
                        value={formData.zoning}
                        onChange={(e) => setFormData({ ...formData, zoning: e.target.value })}
                        placeholder="Ex: Zone résidentielle, commerciale..."
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Équipements disponibles</Label>
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="utilities_available"
                          checked={formData.utilities_available}
                          onCheckedChange={(checked) => setFormData({ ...formData, utilities_available: !!checked })}
                        />
                        <Label htmlFor="utilities_available" className="text-sm">
                          Viabilisé (eau, électricité, assainissement)
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sélecteurs de type et statut */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type de transaction *</Label>
                  <Select value={formData.type} onValueChange={(value: PropertyType) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vente">Vente</SelectItem>
                      <SelectItem value="location">Location</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_type">Type de bien *</Label>
                  <Select value={formData.property_type} onValueChange={(value: PropertyCategory) => setFormData({ ...formData, property_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appartement">Appartement</SelectItem>
                      <SelectItem value="maison">Maison</SelectItem>
                      <SelectItem value="bureau">Bureau</SelectItem>
                      <SelectItem value="terrain">Terrain</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status} onValueChange={(value: PropertyStatus) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="disponible">Disponible</SelectItem>
                      <SelectItem value="vendu">Vendu</SelectItem>
                      <SelectItem value="loue">Loué</SelectItem>
                      <SelectItem value="suspendu">Suspendu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Indicateur des champs spécifiques */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Champs spécifiques activés</span>
                </div>
                <div className="text-xs text-blue-700">
                  {isLocationType() && isBuildingType() && "• Caution, charges incluses, meublé"}
                  {isSaleType() && isBuildingType() && "• Année de construction, parking, jardin, piscine"}
                  {isTerrainType() && "• Zone d'urbanisation, viabilisation"}
                  {!isLocationType() && !isSaleType() && !isTerrainType() && "Sélectionnez un type de transaction et de bien pour voir les champs spécifiques"}
                </div>
              </div>

              {/* Section Images */}
              <div className="space-y-4">
                <ImageUploadSupabase
                  images={formData.images}
                  onImagesChange={(images) => setFormData({ ...formData, images })}
                  maxImages={10}
                  propertyId={editingProperty?.id}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={submitting}>
                  Annuler
                </Button>
                <Button type="submit" disabled={submitting}>
                  {(() => {
                    if (submitting) {
                      return (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          {editingProperty ? 'Modification...' : 'Ajout...'}
                        </>
                      );
                    }
                    return editingProperty ? 'Modifier' : 'Ajouter';
                  })()}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtres et recherche
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Recherche</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par titre ou localisation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="disponible">Disponible</SelectItem>
                  <SelectItem value="vendu">Vendu</SelectItem>
                  <SelectItem value="loue">Loué</SelectItem>
                  <SelectItem value="suspendu">Suspendu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="vente">Vente</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Résultats</Label>
              <div className="text-sm text-muted-foreground pt-2">
                {filteredProperties.length} biens trouvés
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Liste des biens ({filteredProperties.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProperties.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun bien trouvé</p>
              {properties.length === 0 && (
                <Button 
                  onClick={() => setIsDialogOpen(true)}
                  className="mt-4"
                >
                  Ajouter votre premier bien
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Photo</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Localisation</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Prix</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedProperties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell>
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                        {property.images && property.images.length > 0 ? (
                          <img 
                            src={property.images[0]} 
                            alt={property.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`w-full h-full flex items-center justify-center ${property.images && property.images.length > 0 ? 'hidden' : ''}`}>
                          <Image className="w-6 h-6 text-muted-foreground" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {property.title}
                    </TableCell>
                    <TableCell className="max-w-[150px] truncate">
                      {property.location}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant="outline">
                          {getTypeLabel(property.type)}
                        </Badge>
                        <div className="text-xs text-muted-foreground">
                          {getPropertyTypeLabel(property.property_type)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatPrice(property.price, property.type)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(property.status)}>
                        {property.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handlePreview(property)}
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEdit(property)}
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(property.id)}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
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
                    Page {currentPage} sur {totalPages} ({filteredProperties.length} biens)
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

      <PropertyPreviewModal
        property={previewProperty}
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
      />

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer le bien"
        description="Êtes-vous sûr de vouloir supprimer ce bien ? Cette action est irréversible."
      />
    </div>
  );
}