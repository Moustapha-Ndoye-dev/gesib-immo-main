import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, User, Users, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import Loader from '@/components/ui/loader';

interface AdminUser {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
  updated_at: string;
  properties_count?: number;
  vehicles_count?: number;
  portfolios_count?: number;
  services_count?: number;
  leads_count?: number;
}

export function AdminUsers() {
  const { createAdminUser, deleteAdminUser, user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [creatingUser, setCreatingUser] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch admin users from profiles table with their roles and stats
  const fetchUsers = useCallback(async () => {
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) {
        console.error('Erreur lors du chargement des utilisateurs:', profilesError);
        toast({
          title: "Erreur",
          description: "Impossible de charger les utilisateurs",
          variant: "destructive",
        });
        return;
      }

      // Fetch roles from user_roles table
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) {
        console.error('Erreur lors du chargement des rôles:', rolesError);
      }

      // Fetch counts for each user's created content
      const usersWithStats = await Promise.all(
        (profilesData || []).map(async (profile) => {
          const userRole = rolesData?.find(r => r.user_id === profile.user_id);
          
          // Count properties
          const { count: propertiesCount } = await supabase
            .from('properties')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', profile.user_id);

          // Count vehicles
          const { count: vehiclesCount } = await supabase
            .from('vehicles')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', profile.user_id);

          // Count portfolios
          const { count: portfoliosCount } = await supabase
            .from('portfolios')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', profile.user_id);

          // Count services
          const { count: servicesCount } = await supabase
            .from('services')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', profile.user_id);

          return {
            ...profile,
            role: userRole?.role || 'user',
            properties_count: propertiesCount || 0,
            vehicles_count: vehiclesCount || 0,
            portfolios_count: portfoliosCount || 0,
            services_count: servicesCount || 0,
          };
        })
      );

      setUsers(usersWithStats);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const emailAlreadyExists = formData.email && users.some(
    (u) => u.email.toLowerCase() === formData.email.toLowerCase()
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password || !formData.fullName) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir une adresse email valide",
        variant: "destructive",
      });
      return;
    }

    // Vérifier si l'email existe déjà (vérifié aussi côté UI mais double sécurité)
    const existingUser = users.find(u => u.email.toLowerCase() === formData.email.toLowerCase());
    if (existingUser) {
      toast({
        title: "Email déjà enregistré",
        description: `L'adresse ${formData.email} est déjà associée au compte de ${existingUser.full_name}. Utilisez une autre adresse email.`,
        variant: "destructive",
      });
      return;
    }

    // Validation du mot de passe
    if (formData.password.length < 6) {
      toast({
        title: "Erreur",
        description: "Le mot de passe doit contenir au moins 6 caractères",
        variant: "destructive",
      });
      return;
    }

    // Validation de la confirmation du mot de passe
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
        variant: "destructive",
      });
      return;
    }

    setCreatingUser(true);

    try {
      // Créer l'utilisateur admin via edge function (ne déconnecte pas l'admin actuel)
      const result = await createAdminUser(formData.email, formData.password, formData.fullName);
      
      if (result.error) {
        // Traduire les erreurs courantes en français
        let errorMessage = result.error.message;
        
        if (errorMessage.includes('already been registered') || errorMessage.includes('email_exists')) {
          errorMessage = `Un compte avec l'email ${formData.email} existe déjà dans le système.`;
        } else if (errorMessage.includes('password')) {
          errorMessage = "Le mot de passe ne respecte pas les exigences de sécurité.";
        } else if (errorMessage.includes('invalid email')) {
          errorMessage = "L'adresse email n'est pas valide.";
        }
        
        toast({
          title: "Erreur de création",
          description: errorMessage,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Succès",
        description: "Utilisateur admin créé avec succès",
      });

      // Reset form and refresh data
      setFormData({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
      });
      setShowPassword(false);
      setShowConfirmPassword(false);
      setIsDialogOpen(false);
      
      // Rafraîchir la liste des utilisateurs
      setTimeout(() => {
        fetchUsers();
      }, 500);
      
    } catch (error) {
      console.error('Erreur:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création",
        variant: "destructive",
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUserToDelete(userId);
    setIsDeleteDialogOpen(true);
  };


  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour supprimer un utilisateur",
        variant: "destructive",
      });
      return;
    }

    setDeletingUser(true);

    try {
      console.log('[AdminUsers] Calling deleteAdminUser for:', userToDelete);
      
      // Utiliser la nouvelle edge function qui gère tout
      const result = await deleteAdminUser(userToDelete);
      
      if (result.error) {
        console.error('[AdminUsers] Delete error:', result.error);
        toast({
          title: "Erreur de suppression",
          description: result.error.message || "Impossible de supprimer l'utilisateur",
          variant: "destructive",
        });
        return;
      }

      console.log('[AdminUsers] User deleted successfully');
      toast({
        title: "Succès",
        description: "Utilisateur supprimé complètement de toutes les bases de données.",
      });

      // Rafraîchir la liste
      setTimeout(() => {
        fetchUsers();
      }, 500);
    } catch (error) {
      console.error('[AdminUsers] Unexpected error:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression",
        variant: "destructive",
      });
    } finally {
      setDeletingUser(false);
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'admin': return 'Admin';
      default: return role;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader variant="logo" size="lg" text="Chargement des utilisateurs..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            Utilisateurs Admin
          </h1>
          <p className="text-muted-foreground">Gérez les comptes administrateurs ({users.length} utilisateur{users.length !== 1 ? 's' : ''})</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setFormData({
                email: '',
                password: '',
                confirmPassword: '',
                fullName: '',
              });
              setShowPassword(false);
              setShowConfirmPassword(false);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un admin
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Créer un nouvel utilisateur admin</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="admin@gesib.sn"
                  required
                />
                {emailAlreadyExists && (
                  <p className="text-xs text-destructive mt-1">
                    Un utilisateur avec cet email existe déjà. Veuillez choisir une autre adresse.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Nom complet *</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Nom de l'administrateur"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe *</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={creatingUser}>
                  Annuler
                </Button>
                <Button type="submit" disabled={creatingUser || !!emailAlreadyExists}>
                  {creatingUser ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Création...
                    </>
                  ) : (
                    'Créer l\'utilisateur'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des utilisateurs admin</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">Aucun utilisateur admin trouvé</p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="mt-4"
              >
                Créer le premier utilisateur
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Date de création</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">{user.full_name}</div>
                          <div className="text-sm text-muted-foreground">ID: {user.user_id.slice(0, 8)}...</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{user.email}</span>
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                          Compte actif
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRoleColor(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(user.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteUser(user.user_id)}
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
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer cet utilisateur admin ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          
          {userToDelete && (() => {
            const userToDeleteData = users.find(u => u.user_id === userToDelete);
            const totalContent = (userToDeleteData?.properties_count || 0) + 
                                (userToDeleteData?.vehicles_count || 0) + 
                                (userToDeleteData?.portfolios_count || 0) + 
                                (userToDeleteData?.services_count || 0);
            
            return userToDeleteData && (
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{userToDeleteData.full_name}</p>
                    <p className="text-xs text-muted-foreground">{userToDeleteData.email}</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Contenu créé par cet admin :</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-between items-center px-2 py-1 bg-background/50 rounded">
                      <span className="text-muted-foreground">Propriétés</span>
                      <Badge variant="secondary" className="font-mono">{userToDeleteData.properties_count || 0}</Badge>
                    </div>
                    <div className="flex justify-between items-center px-2 py-1 bg-background/50 rounded">
                      <span className="text-muted-foreground">Véhicules</span>
                      <Badge variant="secondary" className="font-mono">{userToDeleteData.vehicles_count || 0}</Badge>
                    </div>
                    <div className="flex justify-between items-center px-2 py-1 bg-background/50 rounded">
                      <span className="text-muted-foreground">Portfolio</span>
                      <Badge variant="secondary" className="font-mono">{userToDeleteData.portfolios_count || 0}</Badge>
                    </div>
                    <div className="flex justify-between items-center px-2 py-1 bg-background/50 rounded">
                      <span className="text-muted-foreground">Services</span>
                      <Badge variant="secondary" className="font-mono">{userToDeleteData.services_count || 0}</Badge>
                    </div>
                  </div>
                  
                  {totalContent > 0 && (
                    <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
                      ⚠️ Tout ce contenu sera également supprimé définitivement.
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={deletingUser}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={confirmDeleteUser} disabled={deletingUser}>
              {deletingUser ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Suppression...
                </>
              ) : (
                'Supprimer définitivement'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
