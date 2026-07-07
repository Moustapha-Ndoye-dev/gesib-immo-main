import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useSettings } from '@/hooks/use-settings';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { Building2, AlertCircle } from 'lucide-react';
import Loader from '@/components/ui/loader';

export function AdminSettings() {
  const { toast } = useToast();
  const { settings, loading, error, updateSettings } = useSettings();
  const { user } = useAuth();
  
  const [companyInfo, setCompanyInfo] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    whatsapp_phone: '',
    company_address: '',
    company_rccm: '',
    company_ninea: '',
    company_description: '',
  });
  
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (settings) {
      const newInfo = {
        company_name: settings.company_name || '',
        company_email: settings.company_email || '',
        company_phone: settings.company_phone || '',
        whatsapp_phone: settings.whatsapp_phone || '',
        company_address: settings.company_address || '',
        company_rccm: settings.company_rccm || '',
        company_ninea: settings.company_ninea || '',
        company_description: settings.company_description || '',
      };
      setCompanyInfo(newInfo);
      setHasChanges(false);
    }
  }, [settings]);

  // Détecter les changements
  useEffect(() => {
    if (settings) {
      const hasChanged = Object.keys(companyInfo).some(key => 
        companyInfo[key as keyof typeof companyInfo] !== (settings[key as keyof typeof settings] || '')
      );
      setHasChanges(hasChanged);
    }
  }, [companyInfo, settings]);

  const handleSaveCompanyInfo = async () => {
    try {
      await updateSettings(companyInfo);
      toast({
        title: "Succès",
        description: "Informations de l'entreprise mises à jour avec succès",
        duration: 3000,
      });
      setHasChanges(false);
    } catch (error) {
      console.error('Erreur lors de la mise à jour des paramètres:', error);
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les modifications",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader variant="logo" size="lg" text="Chargement des paramètres..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Paramètres</h1>
          <p className="text-muted-foreground">Gérez les paramètres de votre application</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Erreur lors du chargement des paramètres: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Paramètres</h1>
          <p className="text-muted-foreground">Gérez les paramètres de votre application</p>
        </div>
        {hasChanges && (
          <Alert className="w-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Vous avez des modifications non sauvegardées
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Informations de l'entreprise
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Nom de l'entreprise *</Label>
              <Input
                id="company-name"
                value={companyInfo.company_name}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_name: e.target.value })}
                placeholder="GESIB IMMO"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-email">Email principal *</Label>
              <Input
                id="company-email"
                type="email"
                value={companyInfo.company_email}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_email: e.target.value })}
                placeholder="contact@gesib.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-phone">Téléphone principal *</Label>
              <Input
                id="company-phone"
                value={companyInfo.company_phone}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_phone: e.target.value })}
                placeholder="33 864 46 56"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp-phone">Numéro WhatsApp (pour les biens) *</Label>
              <Input
                id="whatsapp-phone"
                value={companyInfo.whatsapp_phone}
                onChange={(e) => setCompanyInfo({ ...companyInfo, whatsapp_phone: e.target.value })}
                placeholder="77 063 76 34"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-address">Adresse *</Label>
              <Input
                id="company-address"
                value={companyInfo.company_address}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_address: e.target.value })}
                placeholder="Cité Mixta, Dakar"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-rccm">RCCM</Label>
              <Input
                id="company-rccm"
                value={companyInfo.company_rccm}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_rccm: e.target.value })}
                placeholder="SN DKR 2021 A 18567"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-ninea">NINEA</Label>
              <Input
                id="company-ninea"
                value={companyInfo.company_ninea}
                onChange={(e) => setCompanyInfo({ ...companyInfo, company_ninea: e.target.value })}
                placeholder="006584397"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company-description">Description</Label>
            <Textarea
              id="company-description"
              value={companyInfo.company_description}
              onChange={(e) => setCompanyInfo({ ...companyInfo, company_description: e.target.value })}
              rows={3}
              placeholder="Description de l'entreprise..."
            />
          </div>

          <Button onClick={handleSaveCompanyInfo} className="w-full">
            Sauvegarder les informations
          </Button>
        </CardContent>
      </Card>

      {/* Admin Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Compte Administrateur</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">{user?.email}</h3>
              <p className="text-sm text-muted-foreground">Administrateur principal</p>
            </div>
            <div className="text-right">
              <Badge variant="outline">Actif</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}