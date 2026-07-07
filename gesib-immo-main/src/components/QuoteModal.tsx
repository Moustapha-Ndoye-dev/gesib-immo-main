import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { useLeads } from '@/hooks/useSupabaseData';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';

const quoteSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100, "Le nom ne peut pas dépasser 100 caractères"),
  phone: z.string().trim().regex(/^(\+221|00221)?[0-9\s\-()]{9,}$/, "Numéro de téléphone invalide"),
  email: z.string().trim().email("Email invalide").max(255, "L'email ne peut pas dépasser 255 caractères"),
  message: z.string().trim().min(10, "Le message doit contenir au moins 10 caractères").max(1000, "Le message ne peut pas dépasser 1000 caractères")
});

interface QuoteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceTitle: string;
  serviceName: string;
  contactName?: string;
  contactPhone?: string;
}

export const QuoteModal = ({ 
  open, 
  onOpenChange, 
  serviceTitle,
  serviceName,
  contactName,
  contactPhone 
}: QuoteModalProps) => {
  const { addLead } = useLeads();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      // Validate form data
      const validated = quoteSchema.parse(formData);

      // Submit lead
      const leadData = {
        name: validated.name,
        email: validated.email,
        phone: validated.phone,
        service: serviceName,
        message: `DEMANDE DE DEVIS - ${serviceTitle}\n\n${validated.message}`,
        status: 'nouveau',
        lead_type: 'devis_gratuit'
      };

      const result = await addLead(leadData);

      if (result.error) {
        toast({
          title: "Erreur",
          description: "Impossible d'envoyer votre demande. Veuillez réessayer.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Demande envoyée !",
        description: contactName && contactPhone 
          ? `Votre demande de devis a été envoyée avec succès. ${contactName} vous contactera au ${contactPhone}.`
          : "Votre demande de devis a été envoyée avec succès. Nous vous contacterons très bientôt.",
      });

      // Reset form and close
      setFormData({ name: '', phone: '', email: '', message: '' });
      onOpenChange(false);

    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      } else {
        toast({
          title: "Erreur",
          description: "Une erreur est survenue lors de l'envoi de votre demande.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-montserrat">
            Demande de <span className="text-primary">Devis Gratuit</span>
          </DialogTitle>
          <DialogDescription>
            {serviceTitle} - Remplissez le formulaire et nous vous contacterons rapidement avec un devis personnalisé.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom complet *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Votre nom complet"
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone *</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+221 77 XXX XX XX"
              className={errors.phone ? "border-destructive" : ""}
            />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="votre@email.com"
              className={errors.email ? "border-destructive" : ""}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Détails de votre projet *</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Décrivez votre projet en détail pour obtenir un devis précis..."
              rows={5}
              className={errors.message ? "border-destructive" : ""}
            />
            {errors.message && <p className="text-sm text-destructive">{errors.message}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Envoi...
                </>
              ) : (
                "Envoyer la demande"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
