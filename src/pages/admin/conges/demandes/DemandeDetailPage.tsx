import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { confirmDialog } from 'primereact/confirmdialog';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import Loading from '@/common/Loading';
import { demandeCongeService, historiqueCongeService } from '@/services/congeAppService';
import { DemandeConge, HistoriqueConge } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';
import { useRBAC } from '@/hooks/useRBAC';
import WorkflowTimeline from '@/components/conges/WorkflowTimeline';
import ValidationWorkflow from '@/components/conges/ValidationWorkflow';

const DemandeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { hasPermission } = useRBAC();
  const queryClient = useQueryClient();
  const [activeIndex, setActiveIndex] = useState(0);

  const demandeId = parseInt(id || '0');

  // Get demande details with expanded relations
  const { data: demande, isLoading } = useQuery({
    queryKey: ['demande-conge', demandeId],
    queryFn: async () => {
      const response = await demandeCongeService.getById(demandeId);
      // Fetch with expand to get related data
      const expandedResponse = await demandeCongeService.getWithFilters({
        expand: 'employe,type_conge',
        no_pagination: true,
      });
      const foundDemande = expandedResponse.results.find(d => d.id === demandeId);
      return foundDemande || response;
    },
    enabled: !!demandeId,
  });

  // Get validation history
  const { data: historiqueData } = useQuery({
    queryKey: ['historique-conge', demandeId],
    queryFn: () => historiqueCongeService.getByDemande(demandeId),
    enabled: !!demandeId,
  });

  const historique = historiqueData?.results || [];

  // Mutations for actions
  const approveMutation = useMutation({
    mutationFn: (commentaire?: string) => demandeCongeService.approve(demandeId, commentaire),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande approuvée avec succès',
        life: 3000,
      }));
      queryClient.invalidateQueries({ queryKey: ['demande-conge', demandeId] });
      queryClient.invalidateQueries({ queryKey: ['historique-conge', demandeId] });
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'approbation',
        life: 3000,
      }));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (commentaire: string) => demandeCongeService.reject(demandeId, commentaire),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande rejetée',
        life: 3000,
      }));
      queryClient.invalidateQueries({ queryKey: ['demande-conge', demandeId] });
      queryClient.invalidateQueries({ queryKey: ['historique-conge', demandeId] });
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du rejet',
        life: 3000,
      }));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => demandeCongeService.cancel(demandeId),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Demande annulée',
        life: 3000,
      }));
      queryClient.invalidateQueries({ queryKey: ['demande-conge', demandeId] });
      queryClient.invalidateQueries({ queryKey: ['historique-conge', demandeId] });
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'annulation',
        life: 3000,
      }));
    },
  });

  if (isLoading) {
    return <Loading />;
  }

  if (!demande) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Demande non trouvée</h2>
          <p className="text-muted-foreground mt-2">La demande demandée n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/hr/conges/demandes')}
          />
        </div>
      </div>
    );
  }

  const handleApprove = () => {
    confirmDialog({
      message: 'Voulez-vous approuver cette demande de congé ?',
      header: 'Confirmation',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Approuver',
      rejectLabel: 'Annuler',
      accept: () => approveMutation.mutate(undefined),
    });
  };

  const handleReject = () => {
    confirmDialog({
      message: 'Voulez-vous rejeter cette demande de congé ? Veuillez fournir un commentaire.',
      header: 'Confirmation',
      icon: 'pi pi-times-circle',
      acceptLabel: 'Rejeter',
      rejectLabel: 'Annuler',
      accept: () => {
        const commentaire = prompt('Commentaire de rejet (obligatoire):');
        if (commentaire) {
          rejectMutation.mutate(commentaire);
        } else {
          dispatch(setToastAction({
            severity: 'warning',
            summary: 'Erreur',
            detail: 'Le commentaire est obligatoire pour rejeter une demande',
            life: 3000,
          }));
        }
      },
    });
  };

  const handleCancel = () => {
    confirmDialog({
      message: 'Voulez-vous annuler cette demande de congé ?',
      header: 'Confirmation',
      icon: 'pi pi-ban',
      acceptLabel: 'Annuler la demande',
      rejectLabel: 'Fermer',
      accept: () => cancelMutation.mutate(),
    });
  };

  const handleBack = () => {
    navigate('/hr/conges/demandes');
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

  const canApprove = hasPermission('conge', 'approve') && demande.statut === 'EN_ATTENTE';
  const canReject = hasPermission('conge', 'reject') && demande.statut === 'EN_ATTENTE';
  const canCancel = hasPermission('conge', 'create') && (demande.statut === 'EN_ATTENTE' || demande.statut === 'APPROUVEE');

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Détails de la demande de congé</h1>
          <p className="text-muted-foreground mt-1">
            Informations complètes et historique de validation
          </p>
        </div>
        <div className="flex gap-2">
          {canApprove && (
            <Button
              label="Approuver"
              icon="pi pi-check"
              severity="success"
              onClick={handleApprove}
              loading={approveMutation.isPending}
            />
          )}
          {canReject && (
            <Button
              label="Rejeter"
              icon="pi pi-times"
              severity="danger"
              onClick={handleReject}
              loading={rejectMutation.isPending}
            />
          )}
          {canCancel && (
            <Button
              label="Annuler"
              icon="pi pi-ban"
              severity="warning"
              onClick={handleCancel}
              loading={cancelMutation.isPending}
            />
          )}
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={handleBack}
          />
        </div>
      </div>

      {/* Summary Card */}
      <Card className="mb-4">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-xl font-bold">
                {demande.employe?.full_name || `Employé #${demande.employe_id}`}
              </h2>
              <Tag
                value={getStatusLabel(demande.statut)}
                severity={getStatusSeverity(demande.statut)}
                className="text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground text-sm">Type de congé:</span>
                <p className="font-medium">{demande.type_conge?.nom || 'N/A'}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Période:</span>
                <p className="font-medium">
                  {formatDate(demande.date_debut)} - {formatDate(demande.date_fin)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Nombre de jours:</span>
                <p className="font-medium">{demande.nb_jours_ouvrables} jours ouvrables</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Niveau de validation:</span>
                <p className="font-medium">
                  {demande.niveau_validation_actuel} / {demande.type_conge?.niveaux_validation || 'N/A'}
                </p>
              </div>
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div><strong>Créée le:</strong> {formatDate(demande.created_at)}</div>
            <div><strong>Modifiée le:</strong> {formatDate(demande.updated_at)}</div>
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Statut</p>
              <p className="text-2xl font-bold" style={{ color: `var(--${getStatusSeverity(demande.statut)}-500)` }}>
                {getStatusLabel(demande.statut)}
              </p>
            </div>
            <div className="p-3 rounded-full" style={{ backgroundColor: `var(--${getStatusSeverity(demande.statut)}-100)` }}>
              <i className={`pi ${demande.statut === 'APPROUVEE' ? 'pi-check-circle' : demande.statut === 'REJETEE' ? 'pi-times-circle' : 'pi-clock'} text-xl`} style={{ color: `var(--${getStatusSeverity(demande.statut)}-500)` }}></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Jours demandés</p>
              <p className="text-2xl font-bold text-blue-600">
                {demande.nb_jours_ouvrables}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-calendar text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Validation</p>
              <p className="text-2xl font-bold text-purple-600">
                {demande.niveau_validation_actuel}/{demande.type_conge?.niveaux_validation || 0}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-shield text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Historique</p>
              <p className="text-2xl font-bold text-green-600">
                {historique.length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <i className="pi pi-history text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background rounded-lg shadow">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header="Informations" leftIcon="pi pi-info-circle">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Informations de la demande">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Employé</label>
                    <p className="font-medium">{demande.employe?.full_name || `#${demande.employe_id}`}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Type de congé</label>
                    <div className="flex items-center gap-2 mt-1">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: demande.type_conge?.couleur || '#ccc' }}
                      />
                      <p className="font-medium">{demande.type_conge?.nom || 'N/A'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date de début</label>
                    <p className="font-medium">
                      {formatDate(demande.date_debut)}
                      {demande.demi_journee_debut && ` (${demande.demi_journee_debut})`}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date de fin</label>
                    <p className="font-medium">
                      {formatDate(demande.date_fin)}
                      {demande.demi_journee_fin && ` (${demande.demi_journee_fin})`}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Nombre de jours ouvrables</label>
                    <p className="font-medium">{demande.nb_jours_ouvrables} jours</p>
                  </div>
                  {demande.motif && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Motif</label>
                      <p className="font-medium">{demande.motif}</p>
                    </div>
                  )}
                </div>
              </Card>

              <Card title="Statut et validation">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Statut actuel</label>
                    <div className="mt-1">
                      <Tag
                        value={getStatusLabel(demande.statut)}
                        severity={getStatusSeverity(demande.statut)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Niveau de validation actuel</label>
                    <p className="font-medium">
                      Niveau {demande.niveau_validation_actuel} sur {demande.type_conge?.niveaux_validation || 0}
                    </p>
                  </div>
                  {demande.commentaire_refus && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Commentaire de refus</label>
                      <p className="font-medium text-red-600">{demande.commentaire_refus}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date de création</label>
                    <p className="font-medium">{formatDate(demande.created_at)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Dernière modification</label>
                    <p className="font-medium">{formatDate(demande.updated_at)}</p>
                  </div>
                </div>
              </Card>
            </div>

            {demande.employe && (
              <Card title="Informations employé" className="mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Nom complet</label>
                    <p className="font-medium">{demande.employe.full_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Matricule</label>
                    <p className="font-medium">{demande.employe.matricule || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Service</label>
                    <p className="font-medium">{demande.employe.poste?.service?.titre || '-'}</p>
                  </div>
                </div>
              </Card>
            )}
          </TabPanel>

          <TabPanel header="Validation" leftIcon="pi pi-check-square">
            <ValidationWorkflow 
              demande={demande} 
              onValidationComplete={() => {
                queryClient.invalidateQueries({ queryKey: ['demande-conge', demandeId] });
                queryClient.invalidateQueries({ queryKey: ['historique-conge', demandeId] });
              }}
            />
          </TabPanel>

          <TabPanel header="Historique des validations" leftIcon="pi pi-history">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Timeline du workflow de validation</h3>
                <div className="text-sm text-muted-foreground">
                  Total: {historique.length} événements
                </div>
              </div>

              <WorkflowTimeline historique={historique} />
            </div>
          </TabPanel>

          <TabPanel header="Documents joints" leftIcon="pi pi-paperclip">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Documents attachés</h3>
                <Button
                  label="Ajouter un document"
                  icon="pi pi-plus"
                  size="small"
                  disabled
                />
              </div>

              <div className="text-center py-8 text-muted-foreground">
                <i className="pi pi-file text-4xl mb-4"></i>
                <p>Aucun document attaché</p>
                <p className="text-sm mt-2">La fonctionnalité de gestion des documents sera disponible prochainement</p>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
};

export default DemandeDetailPage;
