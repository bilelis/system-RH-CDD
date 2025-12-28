import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { RefreshCw } from 'lucide-react';
import { Contract } from '../../lib/mockData';
import { api } from '../../lib/api';
import { toast } from 'sonner';

interface RenewalRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract?: Contract;
}

export function RenewalRequestDialog({ open, onOpenChange, contract }: RenewalRequestDialogProps) {
  const [formData, setFormData] = useState({
    requestedEndDate: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (!contract) {
        toast.error('Aucun contrat sélectionné');
        return;
      }
      
      const renewalData = {
        contratId: contract.id,
        salarieId: contract.employeeId,
        demDateSouhaitee: formData.requestedEndDate,
        demMotif: formData.reason,
      };
      
      const response = await api.createRenewal(renewalData);
      
      if (response.success) {
        toast.success('Demande de renouvellement envoyée avec succès');
        onOpenChange(false);
        setFormData({
          requestedEndDate: '',
          reason: '',
        });
      } else {
        toast.error(response.message || 'Erreur lors de l\'envoi de la demande');
      }
    } catch (error: any) {
      console.error('Error submitting renewal request:', error);
      toast.error(error.message || 'Erreur lors de l\'envoi de la demande');
    } finally {
      setLoading(false);
    }
  };

  if (!contract) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Demande de renouvellement de contrat</DialogTitle>
          <DialogDescription>
            Soumettre une demande de prolongation de votre contrat CDD
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-gray-50 rounded-lg space-y-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Contrat actuel</p>
                  <p className="text-gray-900">{contract.id}</p>
                </div>
                <div>
                  <p className="text-gray-600">Poste</p>
                  <p className="text-gray-900">{contract.position}</p>
                </div>
                <div>
                  <p className="text-gray-600">Date de fin actuelle</p>
                  <p className="text-gray-900">
                    {new Date(contract.endDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Département</p>
                  <p className="text-gray-900">{contract.department}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="requestedEndDate">Nouvelle date de fin demandée</Label>
              <Input
                id="requestedEndDate"
                type="date"
                value={formData.requestedEndDate}
                onChange={(e) => setFormData({ ...formData, requestedEndDate: e.target.value })}
                min={contract.endDate}
                required
              />
              <p className="text-xs text-gray-600">
                La date doit être postérieure à la date de fin actuelle
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Motif de la demande</Label>
              <Textarea
                id="reason"
                placeholder="Expliquez les raisons de votre demande de renouvellement..."
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={4}
                required
              />
              <p className="text-xs text-gray-600">
                Décrivez pourquoi vous souhaitez prolonger votre contrat
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Soumettre la demande
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
