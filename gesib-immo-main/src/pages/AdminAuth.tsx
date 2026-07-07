import { useState, useEffect } from 'react';
import { useNavigate} from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import Logo from '@/components/ui/logo';
import { supabase } from '@/integrations/supabase/client';

export function AdminAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading, signIn, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // La redirection sera gérée après vérification du rôle admin
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn(email, password);

      if (result.error) {
        toast({
          title: "Erreur de connexion",
          description: result.error.message,
          variant: "destructive",
        });
      } else {
        // Vérifier que l'utilisateur est bien admin via la fonction is_admin côté serveur
        const { data, error } = await supabase.rpc('is_admin');

        if (error) {
          console.error('Erreur lors de la vérification du rôle admin:', error);
          toast({
            title: "Erreur",
            description: "Impossible de vérifier vos droits d'accès. Réessayez plus tard.",
            variant: "destructive",
          });
          await signOut();
          return;
        }

        if (!data) {
          toast({
            title: "Accès refusé",
            description: "Votre compte ne dispose pas des droits administrateur.",
            variant: "destructive",
          });
          await signOut();
          return;
        }

        toast({
          title: "Connexion réussie",
          description: "Redirection vers le tableau de bord...",
        });
        navigate('/secure200', { replace: true });
      }
    } catch (error: unknown) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur inconnue s'est produite",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Afficher un loader pendant le chargement initial de l'auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  // Si déjà connecté mais sans droits admin, on affiche juste le formulaire (le check se fait à la connexion)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <Logo size="lg" variant="icon" />
          </div>
          <CardTitle className="text-2xl text-center">
            Connexion Admin
          </CardTitle>
          <p className="text-center text-muted-foreground">
            Accédez au tableau de bord GESIB
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@entreprise.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </Button>
          </form>

          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <strong>Accès sécurisé:</strong><br/>
              Seuls les administrateurs autorisés peuvent accéder à cette section.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}