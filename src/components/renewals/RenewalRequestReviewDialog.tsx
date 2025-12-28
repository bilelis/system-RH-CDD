import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { CheckCircle, XCircle } from 'lucide-react';
import { RenewalRequest } from '../../lib/mockData';
import { Badge } from '../ui/badge';
import { api } from '../../lib/api';
import { toast } from 'sonner';

interface RenewalRequestReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: RenewalRequest;
  reviewerName: string;
}

export function RenewalRequestReviewDialog({ 
  open, 
  onOpenChange, 
  request,
  reviewerName 
}: RenewalRequestReviewDialogProps) {
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    try {
      const response = await api.updateRenewal(request.id, 'approved', comments);
      
      if (response.success) {
        toast.success(`Demande ${request.id} approuvée avec succès`);
        onOpenChange(false);
        setComments('');
      } else {
        toast.error(response.message || 'Erreur lors de l\'approbation de la demande');
      }
    } catch (error: any) {
      console.error('Error approving renewal request:', error);
      toast.error(error.message || 'Erreur lors de l\'approbation de la demande');
    } finally {
      setLoading(false);
    }
  };

  const handleRefuse = async () => {
    if (!comments.trim()) {
      toast.error('Veuillez fournir un motif de refus');
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.updateRenewal(request.id, 'refused', comments);
      
      if (response.success) {
        toast.success(`Demande ${request.id} refusée avec succès`);
        onOpenChange(false);
        setComments('');
      } else {
        toast.error(response.message || 'Erreur lors du refus de la demande');
      }
    } catch (error: any) {
      console.error('Error refusing renewal request:', error);
      toast.error(error.message || 'Erreur lors du refus de la demande');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Examiner la demande de renouvellement</DialogTitle>
          <DialogDescription>
            Approuver ou refuser cette demande de prolongation de contrat
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Request Details */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-gray-900">Détails de la demande</h3>
              <Badge variant="secondary">Demande #{request.id}</Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Salarié</p>
                <p className="text-gray-900">{request.employeeName}</p>
              </div>
              <div>
                <p className="text-gray-600">Matricule</p>
                <p className="text-gray-900">{request.employeeId}</p>
              </div>
              <div>
                <p className="text-gray-600">Poste</p>
                <p className="text-gray-900">{request.position}</p>
              </div>
              <div>
                <p className="text-gray-600">Département</p>
                <p className="text-gray-900">{request.department}</p>
              </div>
              <div>
                <p className="text-gray-600">Date de fin actuelle</p>
                <p className="text-gray-900">
                  {new Date(request.currentEndDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Date de fin demandée</p>
                <p className="text-gray-900">
                  {new Date(request.requestedEndDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Motif de la demande</p>
              <p className="text-sm text-gray-900 p-3 bg-white rounded border">
                {request.reason}
              </p>
            </div>

            <div className="text-xs text-gray-500">
              Demandée le {new Date(request.requestDate).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-2">
            <Label htmlFor="comments">Commentaires (optionnel pour approbation, requis pour refus)</Label>
            <Textarea
              id="comments"
              placeholder="Ajoutez vos commentaires sur cette demande..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
            />
          </div>

          {/* Decision Info */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
            <p>
              Cette décision sera enregistrée sous le nom de <strong>{reviewerName}</strong> et
              notifiée au salarié concerné.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
            disabled={loading}
          >
            Annuler
          </Button>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              type="button"
              variant="destructive"
              onClick={handleRefuse}
              className="flex-1 sm:flex-none"
              disabled={loading}
            >
              {loading ? (
                <>
                  <XCircle className="w-4 h-4 mr-2 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 mr-2" />
                  Refuser
                </>
              )}
            </Button>
            <Button 
              type="button"
              onClick={handleApprove}
              className="flex-1 sm:flex-none"
              disabled={loading}
            >
              {loading ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approuver
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
