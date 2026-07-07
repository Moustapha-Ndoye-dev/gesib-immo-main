import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { useState } from 'react';
import { useLeads } from '@/hooks/useSupabaseData';
import { useToast } from '@/hooks/use-toast';

const Contact = () => {
  const { addLead } = useLeads();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const leadData = {
        name: formData.name,
        email: formData.email || 'non-renseigné@gesib.sn', // Email obligatoire
        phone: formData.phone,
        service: formData.service || 'Général',
        message: formData.message,
        status: 'nouveau'
        // Supprimé 'source' car la colonne n'existe pas
      };

      console.log('📤 Envoi des données:', leadData);

      const result = await addLead(leadData);
      
      console.log('📥 Résultat:', result);
      
      if (result.error) {
        console.error('❌ Erreur détaillée:', result.error);
        toast({
          title: "Erreur",
          description: "Impossible d'envoyer votre message. Veuillez réessayer.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Message envoyé !",
        description: "Votre message a été envoyé avec succès. Nous vous contacterons bientôt.",
      });

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        service: '',
        message: ''
      });

    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi du message.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };



  return (
    <section id="contact" className="gesib-section bg-muted/30">
      <div className="gesib-container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-foreground mb-4">
            Contactez <span className="text-primary">GESIB</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Notre équipe est à votre disposition pour répondre à tous vos besoins
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <div className="gesib-card mb-8">
              <h3 className="font-montserrat font-semibold text-xl mb-6">Informations de Contact</h3>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Adresse</h4>
                    <p className="text-muted-foreground">Cité Mixta, Îlot 33 E02<br />en face Cité Damel, Dakar</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-secondary/10 p-3 rounded-lg">
                    <Phone className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Téléphone</h4>
                    <p className="text-muted-foreground">+221 77 063 76 34</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-success/10 p-3 rounded-lg">
                    <Mail className="w-6 h-6 text-success" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Email</h4>
                    <p className="text-muted-foreground">info@gesibimmo.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-warning/10 p-3 rounded-lg">
                    <Clock className="w-6 h-6 text-warning" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Horaires</h4>
                    <div className="space-y-1 text-muted-foreground">
                      <p>Lun - Ven: 8h00 - 18h00</p>
                      <p>Sam: 9h00 - 15h00</p>
                      <p>Dim: Urgences uniquement</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legal Information */}
              <div className="mt-6 pt-6 border-t border-border/50">
                <h4 className="font-semibold mb-2">Informations Légales</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>RCCM: SN DKR.2025.B.10907</p>
                  <p>NINEA: 011998963</p>
                </div>
              </div>
            </div>

            {/* Quick WhatsApp */}
            <div className="gesib-card">
              <h3 className="font-montserrat font-semibold text-xl mb-4">Contact Rapide</h3>
              <p className="text-muted-foreground mb-4">Besoin d'une réponse immédiate ? Contactez-nous directement sur WhatsApp</p>
              <a 
                href="https://wa.me/221773635765?text=Bonjour GESIB, j'aimerais avoir des informations sur vos services."
                target="_blank"
                rel="noopener noreferrer"
                className="gesib-btn-secondary w-full text-center group"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                WhatsApp Direct
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <div className="gesib-card">
              <h3 className="font-montserrat font-semibold text-xl mb-6">Envoyez-nous un message</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-2">Nom complet *</label>
                    <input
                      id="name"
                      type="text"
                      required
                      className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                      placeholder="Votre nom"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium mb-2">Téléphone *</label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                      placeholder="77 XXX XX XX"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                  <input
                    id="email"
                    type="email"
                    className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    placeholder="votre.email@exemple.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div>
                  <label htmlFor="service" className="block text-sm font-medium mb-2">Service concerné</label>
                  <select
                    id="service"
                    className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    value={formData.service}
                    onChange={(e) => setFormData({...formData, service: e.target.value})}
                  >
                    <option value="">Sélectionnez un service</option>
                    <option value="GESIB IMMO">GESIB IMMO - Immobilier</option>
                    <option value="GESIB CLEANING">GESIB CLEANING - Nettoyage</option>
                    <option value="GESIB TRANSPORT">GESIB TRANSPORT - Transport</option>
                    <option value="GESIB VOYAGE">GESIB VOYAGE - Voyage</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">Message *</label>
                  <textarea
                    id="message"
                    required
                    rows={4}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors resize-none"
                    placeholder="Décrivez votre besoin..."
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="gesib-btn-primary w-full group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                      Envoyer le message
                    </>
                  )}
                </button>
              </form>
            </div>


          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;