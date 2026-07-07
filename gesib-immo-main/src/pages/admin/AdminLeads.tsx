import { useState } from 'react';
import { useLeads } from '@/hooks/useSupabaseData';
import { Button } from '@/components/ui/button';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, Phone, Mail, Trash2, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  property_id?: string;
  message: string;
  status: 'nouveau' | 'contacte' | 'qualifie' | 'converti';
  created_at: string;
  updated_at: string;
}
export function AdminLeads() {
  const {
    leads,
    loading,
    updateLead,
    deleteLead
  } = useLeads();
  const {
    toast
  } = useToast();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const handleStatusChange = async (leadId: string, newStatus: Lead['status']) => {
    try {
      const result = await updateLead(leadId, {
        status: newStatus
      });
      if (result.success) {
        toast({
          title: "Succès",
          description: "Statut mis à jour avec succès"
        });
      } else {
        throw new Error('Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive"
      });
    }
  };
  const handleDelete = (id: string) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };
  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const result = await deleteLead(deleteId);
      if (result.success) {
        toast({
          title: "Succès",
          description: "Contact supprimé avec succès"
        });
        setIsDeleteDialogOpen(false);
        setDeleteId(null);
      } else {
        throw new Error('Erreur lors de la suppression');
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le contact",
        variant: "destructive"
      });
    }
  };
  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDialogOpen(true);
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'nouveau':
        return 'bg-blue-100 text-blue-800';
      case 'contacte':
        return 'bg-yellow-100 text-yellow-800';
      case 'qualifie':
        return 'bg-orange-100 text-orange-800';
      case 'converti':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };
  const openWhatsApp = (phone: string, message: string) => {
    const cleanPhone = phone.replace(/\s/g, '');
    const whatsappUrl = `https://wa.me/221${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };
  const openEmail = (email: string, subject: string) => {
    const emailUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    window.open(emailUrl);
  };
  const statusOptions: {
    value: Lead['status'];
    label: string;
  }[] = [{
    value: 'nouveau',
    label: 'Nouveau'
  }, {
    value: 'contacte',
    label: 'Contacté'
  }, {
    value: 'qualifie',
    label: 'Qualifié'
  }, {
    value: 'converti',
    label: 'Converti'
  }];
  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>;
  }
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Contacts & Prospects</h1>
          <p className="text-muted-foreground">Gérez vos contacts et suivez vos prospects ({leads.length} contacts)</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {statusOptions.map(({
        value,
        label
      }) => {
        const count = leads.filter(lead => lead.status === value).length;
        return <Card key={value}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{count}</div>
              </CardContent>
            </Card>;
      })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des contacts ({leads.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun contact trouvé</p>
            </div> : <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map(lead => <TableRow key={lead.id}>
                    <TableCell className="font-medium">{lead.name}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">{lead.email}</div>
                        <div className="text-sm text-muted-foreground">{lead.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>{lead.service}</TableCell>
                    <TableCell>
                      <Select value={lead.status} onValueChange={(value: Lead['status']) => handleStatusChange(lead.id, value)}>
                        <SelectTrigger className="w-32">
                          <Badge className={getStatusColor(lead.status)}>
                            {statusOptions.find(s => s.value === lead.status)?.label}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map(({
                      value,
                      label
                    }) => <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(lead.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => handleViewDetails(lead)} title="Voir détails">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => window.open(`tel:${lead.phone}`)} title="Appeler">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEmail(lead.email, `Re: ${lead.service}`)} title="Envoyer un email">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(lead.id)} title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>)}
              </TableBody>
            </Table>}
        </CardContent>
      </Card>

      {/* Lead Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du contact</DialogTitle>
          </DialogHeader>
          {selectedLead && <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold">Informations personnelles</h3>
                  <div className="space-y-2 mt-2">
                    <p><strong>Nom:</strong> {selectedLead.name}</p>
                    <p><strong>Email:</strong> {selectedLead.email}</p>
                    <p><strong>Téléphone:</strong> {selectedLead.phone}</p>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold">Demande</h3>
                  <div className="space-y-2 mt-2">
                    <p><strong>Service:</strong> {selectedLead.service}</p>
                    <p><strong>Date:</strong> {formatDate(selectedLead.created_at)}</p>
                    <div>
                      <strong>Statut:</strong>
                      <Badge className={`ml-2 ${getStatusColor(selectedLead.status)}`}>
                        {statusOptions.find(s => s.value === selectedLead.status)?.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold">Message</h3>
                <div className="mt-2 p-3 bg-muted rounded-md">
                  <p>{selectedLead.message}</p>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => openEmail(selectedLead.email, `Re: ${selectedLead.service}`)}>
                  <Mail className="mr-2 h-4 w-4" />
                  Envoyer Email
                </Button>
                <Button onClick={() => openWhatsApp(selectedLead.phone, `Bonjour ${selectedLead.name}, nous avons bien reçu votre demande concernant ${selectedLead.service}.`)}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  WhatsApp
                </Button>
              </div>
            </div>}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen} onConfirm={confirmDelete} title="Supprimer le contact" description="Êtes-vous sûr de vouloir supprimer ce contact ? Cette action est irréversible." />
    </div>;
}