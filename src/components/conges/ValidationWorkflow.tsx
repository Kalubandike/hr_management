import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { ProgressBar } from 'primereact/progressbar';
import { DemandeConge, Delegation } from '@/types/conge_app';
import { useApproveRejectDemande, useDelegations } from '@/hooks/useCongeApp';
import { useRBAC } from '@/hooks/useRBAC';
import { useQuery } from '@tanstack/react-query';
import { employeService } from '@/services/userAppService';

interface ValidationWorkflowProps {
  demande: DemandeConge;
  onValidationComplete?: () => void;
  className?: string;
}

const ValidationWorkflow: React.FC<ValidationWorkflowProps> = ({
  demande,
  onValidationComplete,
  className,
}) => {
  const { hasPermission } = useRBAC();
  const { approveDemande, rejectDemande, isApproving, isRejecting } = useApproveRejectDemande();
  const { delegations } = useDelegations();

  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showDelegateDialog, setShowDelegateDialog] = useState(false);
  const [commentaire, setCommentaire] = useState('');
  const [selectedDelegue, setSelectedDelegue] = useState<number | null>(null);

  // Get list of potential delegates (employees with approval permission)
  const { data: employesData } = useQuery({
    queryKey: ['employes-validateurs'],
    queryFn: () => employeService.getAll({ no_pagination: true }),
    staleTime: 10 * 60 * 1000,
  });

  const canApprove = hasPermission('conge', 'approve') && demande.statut === 'EN_ATTENTE';
  const canReject = hasPermission('conge', 'reject') && demande.statut === 'EN_ATTENTE';
  const canDelegate = hasPermission('conge', 'delegate') && demande.statut === 'EN_ATTENTE';

  const niveauActuel = demande.niveau_validation_actuel || 0;
  const niveauTotal = demande.type_conge?.niveaux_validation || 1;
  const progressPercent = (niveauActuel / niveauTotal) * 100;

  const handleApprove = () => {
    approveDemande(
      { demandeId: demande.id, commentaire: commentaire || undefined },
      {
        onSuccess: () => {
          setShowApproveDialog(false);
          setCommentaire('');
          onValidationComplete?.();
        },
      }
    );
  };

  const handleReject = () => {
    if (!commentaire.trim()) {
      return;
    }
    rejectDemande(
      { demandeId: demande.id, commentaire },
      {
        onSuccess: () => {
          setShowRejectDialog(false);
          setCommentaire('');
          onValidationComplete?.();
        },
      }
    );
  };

  const handleDelegate = () => {
    // TODO: Implement delegation logic when backend endpoint is ready
    console.log('Délégation à:', selectedDelegue);
    setShowDelegateDialog(false);
    setSelectedDelegue(null);
  };

  const getStatusSeverity = (statut: string) => {
    switch (statut) {
      case 'APPROUVEE':
        return 'success';
      case 'REJETEE':
        return 'danger';
      case 'EN_ATTENTE':
        return 'warning';
      case 'ANNULEE':
        return 'secondary';
      case 'BROUILLON':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getStatusLabel = (statut: string) => {
    switch (statut) {
      case 'APPROUVEE':
        return 'Approuvée';
      case 'REJETEE':
        return 'Rejetée';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'ANNULEE':
        return 'Annulée';
      case 'BROUILLON':
        return 'Brouillon';
      default:
        return statut;
    }
  };

  return (
    <div className={className}>
      <Card>
        <div className="space-y-4">
          {/* Current Status */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Statut de validation</h3>
              <Tag
                value={getStatusLabel(demande.statut)}
                severity={getStatusSeverity(demande.statut)}
                className="text-base"
              />
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground mb-1">Niveau de validation</div>
              <div className="text-2xl font-bold text-primary">
                {niveauActuel} / {niveauTotal}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Progression</span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <ProgressBar value={progressPercent} showValue={false} />
          </div>

          {/* Validation Info */}
          {demande.statut === 'EN_ATTENTE' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <i className="pi pi-info-circle text-blue-600 mt-1" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900">
                    Validation niveau {niveauActuel + 1} requise
                  </p>
                  <p className="text-blue-700 mt-1">
                    Cette demande nécessite {niveauTotal - niveauActuel} validation(s) supplémentaire(s)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Active Delegations */}
          {delegations.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <i className="pi pi-users text-purple-600 mt-1" />
                <div className="text-sm">
                  <p className="font-medium text-purple-900">Délégations actives</p>
                  <ul className="mt-1 space-y-1">
                    {delegations.map((delegation) => (
                      <li key={delegation.id} className="text-purple-700">
                        {delegation.validateur?.full_name} → {delegation.delegue?.full_name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {demande.statut === 'EN_ATTENTE' && (
            <div className="flex gap-2 pt-2">
              {canApprove && (
                <Button
                  label="Approuver"
                  icon="pi pi-check"
                  severity="success"
                  onClick={() => setShowApproveDialog(true)}
                  loading={isApproving}
                  className="flex-1"
                />
              )}
              {canReject && (
                <Button
                  label="Rejeter"
                  icon="pi pi-times"
                  severity="danger"
                  onClick={() => setShowRejectDialog(true)}
                  loading={isRejecting}
                  className="flex-1"
                />
              )}
              {canDelegate && (
                <Button
                  label="Déléguer"
                  icon="pi pi-users"
                  severity="info"
                  outlined
                  onClick={() => setShowDelegateDialog(true)}
                />
              )}
            </div>
          )}

          {/* Rejection Comment */}
          {demande.commentaire_refus && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <i className="pi pi-exclamation-triangle text-red-600 mt-1" />
                <div className="text-sm">
                  <p className="font-medium text-red-900">Motif de rejet</p>
                  <p className="text-red-700 mt-1">{demande.commentaire_refus}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Approve Dialog */}
      <Dialog
        header="Approuver la demande de congé"
        visible={showApproveDialog}
        onHide={() => setShowApproveDialog(false)}
        style={{ width: '500px' }}
        modal
      >
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <i className="pi pi-check-circle text-green-600 text-xl mt-1" />
              <div>
                <p className="font-medium text-green-900">Confirmation d'approbation</p>
                <p className="text-sm text-green-700 mt-1">
                  Vous êtes sur le point d'approuver cette demande de congé.
                  {niveauActuel + 1 < niveauTotal
                    ? ` Elle passera au niveau de validation ${niveauActuel + 2}.`
                    : ' Elle sera définitivement approuvée et le solde sera mis à jour.'}
                </p>
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="approve-comment" className="font-medium">
              Commentaire (optionnel)
            </label>
            <InputTextarea
              id="approve-comment"
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={3}
              placeholder="Ajoutez un commentaire..."
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              label="Annuler"
              severity="secondary"
              onClick={() => {
                setShowApproveDialog(false);
                setCommentaire('');
              }}
              disabled={isApproving}
            />
            <Button
              label="Approuver"
              icon="pi pi-check"
              severity="success"
              onClick={handleApprove}
              loading={isApproving}
            />
          </div>
        </div>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        header="Rejeter la demande de congé"
        visible={showRejectDialog}
        onHide={() => setShowRejectDialog(false)}
        style={{ width: '500px' }}
        modal
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <i className="pi pi-times-circle text-red-600 text-xl mt-1" />
              <div>
                <p className="font-medium text-red-900">Confirmation de rejet</p>
                <p className="text-sm text-red-700 mt-1">
                  Vous êtes sur le point de rejeter cette demande de congé. Cette action est définitive.
                </p>
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="reject-comment" className="font-medium">
              Motif du rejet <span className="text-red-500">*</span>
            </label>
            <InputTextarea
              id="reject-comment"
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={4}
              placeholder="Veuillez indiquer le motif du rejet..."
              className={`w-full ${!commentaire.trim() ? 'p-invalid' : ''}`}
            />
            {!commentaire.trim() && (
              <small className="p-error">Le motif du rejet est obligatoire</small>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              label="Annuler"
              severity="secondary"
              onClick={() => {
                setShowRejectDialog(false);
                setCommentaire('');
              }}
              disabled={isRejecting}
            />
            <Button
              label="Rejeter"
              icon="pi pi-times"
              severity="danger"
              onClick={handleReject}
              loading={isRejecting}
              disabled={!commentaire.trim()}
            />
          </div>
        </div>
      </Dialog>

      {/* Delegate Dialog */}
      <Dialog
        header="Déléguer la validation"
        visible={showDelegateDialog}
        onHide={() => setShowDelegateDialog(false)}
        style={{ width: '500px' }}
        modal
      >
        <div className="space-y-4">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <i className="pi pi-users text-purple-600 text-xl mt-1" />
              <div>
                <p className="font-medium text-purple-900">Délégation de validation</p>
                <p className="text-sm text-purple-700 mt-1">
                  Sélectionnez un utilisateur qui pourra valider cette demande à votre place.
                </p>
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="delegue" className="font-medium">
              Déléguer à <span className="text-red-500">*</span>
            </label>
            <Dropdown
              id="delegue"
              value={selectedDelegue}
              onChange={(e) => setSelectedDelegue(e.value)}
              options={employesData?.results || []}
              optionLabel="full_name"
              optionValue="id"
              placeholder="Sélectionnez un employé"
              filter
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              label="Annuler"
              severity="secondary"
              onClick={() => {
                setShowDelegateDialog(false);
                setSelectedDelegue(null);
              }}
            />
            <Button
              label="Déléguer"
              icon="pi pi-users"
              severity="info"
              onClick={handleDelegate}
              disabled={!selectedDelegue}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default ValidationWorkflow;
