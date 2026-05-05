import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useDispatch } from 'react-redux';
import Loading from '@/common/Loading';
import { entreeService, historyService } from '@/services/paieAppService';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';

const EntreeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const entreeId = parseInt(id || '0');

  // Get entree details
  const { data: entree, isLoading } = useQuery({
    queryKey: ['entree-paie', entreeId],
    queryFn: () => entreeService.getById(entreeId),
    enabled: !!entreeId,
  });

  // Get modification history
  const { data: history } = useQuery({
    queryKey: ['entree-history', entreeId],
    queryFn: () => historyService.getEntreeHistory(entreeId),
    enabled: !!entreeId,
  });

  // Recalculate mutation
  const recalculateMutation = useMutation({
    mutationFn: () => entreeService.recalculateEntree(entreeId),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Entrée recalculée avec succès',
        life: 3000
      }));
      queryClient.invalidateQueries({ queryKey: ['entree-paie', entreeId] });
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du recalcul',
        life: 3000
      }));
    },
  });

  if (isLoading) {
    return <Loading />;
  }

  if (!entree) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Entrée non trouvée</h2>
          <p className="text-muted-foreground mt-2">L'entrée demandée n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/paie/entrees')}
          />
        </div>
      </div>
    );
  }

  const handleRecalculate = () => {
    confirmDialog({
      message: 'Voulez-vous recalculer cette entrée de paie ?',
      header: 'Confirmation',
      icon: 'pi pi-refresh',
      acceptLabel: 'Recalculer',
      rejectLabel: 'Annuler',
      accept: () => recalculateMutation.mutate(),
    });
  };

  // Parse details_calcul if available
  const detailsCalcul = entree.details_calcul || {};
  const ireDetails = detailsCalcul.ire_details || {};
  const deductions = detailsCalcul.deductions || [];

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Détails de l'entrée de paie</h1>
          <p className="text-muted-foreground mt-1">
            Informations complètes et calculs détaillés
          </p>
        </div>
        <div className="flex gap-2">
          <Can resource="entree" action="update">
            <Button
              label="Modifier"
              icon="pi pi-pencil"
              severity="warning"
              onClick={() => navigate(`/paie/entrees/${entreeId}/edit`)}
            />
          </Can>
          <Can resource="entree" action="update">
            <Button
              label="Recalculer"
              icon="pi pi-refresh"
              severity="secondary"
              onClick={handleRecalculate}
              loading={recalculateMutation.isPending}
            />
          </Can>
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => navigate('/paie/entrees')}
          />
        </div>
      </div>

      {/* Summary Card */}
      <Card className="mb-4">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-xl font-bold">
                {entree.employe?.nom} {entree.employe?.prenom}
              </h2>
              <Tag
                value={entree.est_valide ? 'Validé' : 'Non validé'}
                severity={entree.est_valide ? 'success' : 'warning'}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground text-sm">Matricule:</span>
                <p className="font-medium">{entree.employe?.matricule || '-'}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Service:</span>
                <p className="font-medium">{entree.employe?.service?.nom || '-'}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Période:</span>
                <p className="font-medium">
                  {entree.periode_paie?.mois}/{entree.periode_paie?.annee}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Salaire net:</span>
                <p className="font-medium text-green-600 text-xl">
                  {formatCurrency(entree.salaire_net)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Card 1: Employee Information */}
      <Card title="Informations employé" className="mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Nom complet</label>
            <p className="font-medium">{entree.employe?.nom} {entree.employe?.prenom}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Matricule</label>
            <p className="font-medium">{entree.employe?.matricule || '-'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Service</label>
            <p className="font-medium">{entree.employe?.service?.nom || '-'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Poste</label>
            <p className="font-medium">{entree.employe?.poste?.titre || '-'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Email</label>
            <p className="font-medium">{entree.employe?.email || '-'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Téléphone</label>
            <p className="font-medium">{entree.employe?.telephone || '-'}</p>
          </div>
        </div>
      </Card>

      {/* Card 2: Gross Salary */}
      <Card title="Salaire brut" className="mb-4">
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Salaire de base</span>
            <span className="font-semibold">{formatCurrency(entree.salaire_base)}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Primes</span>
            <span className="font-semibold">{formatCurrency(entree.primes)}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Heures supplémentaires</span>
            <span className="font-semibold">{formatCurrency(entree.heures_supplementaires)}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Allocations familiales</span>
            <span className="font-semibold">{formatCurrency(entree.allocations_familiales)}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Autres gains</span>
            <span className="font-semibold">{formatCurrency(entree.autres_gains)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 bg-muted p-3 rounded">
            <span className="font-bold text-lg">Total salaire brut</span>
            <span className="font-bold text-xl text-blue-600">{formatCurrency(entree.salaire_brut)}</span>
          </div>
          <div className="text-sm text-muted-foreground mt-2">
            <strong>Formule:</strong> Salaire brut = Salaire base + Primes + Heures supp. + Allocations + Autres gains
          </div>
        </div>
      </Card>

      {/* Card 3: INSS Contributions */}
      <Card title="Cotisations INSS" className="mb-4">
        <div className="space-y-3">
          <div className="bg-blue-50 p-3 rounded">
            <h4 className="font-semibold mb-2">Cotisations employeur</h4>
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="text-muted-foreground">INSS Pension (employeur)</span>
              <span className="font-semibold">{formatCurrency(entree.inss_pension_employeur)}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="text-muted-foreground">INSS Risque (employeur)</span>
              <span className="font-semibold">{formatCurrency(entree.inss_risque_employeur)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold">Total INSS employeur</span>
              <span className="font-bold text-blue-600">{formatCurrency(entree.inss_total_employeur)}</span>
            </div>
          </div>

          <div className="bg-orange-50 p-3 rounded">
            <h4 className="font-semibold mb-2">Cotisations employé</h4>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">INSS Employé (3.5%)</span>
              <span className="font-bold text-orange-600">{formatCurrency(entree.inss_employe)}</span>
            </div>
          </div>

          <div className="text-sm text-muted-foreground mt-2">
            <strong>Formule:</strong> INSS Employé = Salaire brut × 3.5%
          </div>
        </div>
      </Card>

      {/* Card 4: IRE (Tax) */}
      <Card title="Impôt sur les revenus (IRE)" className="mb-4">
        <div className="space-y-3">
          {ireDetails.tranches && ireDetails.tranches.length > 0 ? (
            <>
              <div className="text-sm text-muted-foreground mb-2">
                <strong>Base imposable:</strong> {formatCurrency(ireDetails.base_imposable || 0)}
              </div>
              <DataTable value={ireDetails.tranches} size="small">
                <Column field="tranche" header="Tranche" />
                <Column
                  field="taux"
                  header="Taux"
                  body={(row) => `${row.taux}%`}
                />
                <Column
                  field="montant_tranche"
                  header="Montant tranche"
                  body={(row) => formatCurrency(row.montant_tranche)}
                />
                <Column
                  field="ire_tranche"
                  header="IRE tranche"
                  body={(row) => formatCurrency(row.ire_tranche)}
                />
              </DataTable>
            </>
          ) : (
            <div className="text-muted-foreground">Détails de calcul non disponibles</div>
          )}

          <div className="flex justify-between items-center pt-2 bg-muted p-3 rounded">
            <span className="font-bold text-lg">Total IRE</span>
            <span className="font-bold text-xl text-red-600">{formatCurrency(entree.ire)}</span>
          </div>

          <div className="text-sm text-muted-foreground mt-2">
            <strong>Formule:</strong> IRE calculé par tranches progressives sur la base imposable (Salaire brut - INSS employé)
          </div>
        </div>
      </Card>

      {/* Card 5: Deductions */}
      <Card title="Retenues diverses" className="mb-4">
        <div className="space-y-3">
          {deductions && deductions.length > 0 ? (
            <DataTable value={deductions} size="small">
              <Column field="type" header="Type" />
              <Column field="description" header="Description" />
              <Column
                field="montant"
                header="Montant"
                body={(row) => formatCurrency(row.montant)}
              />
            </DataTable>
          ) : (
            <div className="text-muted-foreground">Aucune retenue appliquée</div>
          )}

          <div className="flex justify-between items-center pt-2 bg-muted p-3 rounded">
            <span className="font-bold text-lg">Total retenues</span>
            <span className="font-bold text-xl text-red-600">{formatCurrency(entree.retenues_diverses)}</span>
          </div>
        </div>
      </Card>

      {/* Card 6: Final Net Salary */}
      <Card title="Salaire net final" className="mb-4 bg-green-50">
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Salaire brut</span>
            <span className="font-semibold">{formatCurrency(entree.salaire_brut)}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b text-red-600">
            <span>- INSS employé</span>
            <span className="font-semibold">({formatCurrency(entree.inss_employe)})</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b text-red-600">
            <span>- IRE</span>
            <span className="font-semibold">({formatCurrency(entree.ire)})</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b text-red-600">
            <span>- Retenues diverses</span>
            <span className="font-semibold">({formatCurrency(entree.retenues_diverses)})</span>
          </div>
          <div className="flex justify-between items-center pt-3 bg-green-100 p-4 rounded-lg">
            <span className="font-bold text-2xl">Salaire net à payer</span>
            <span className="font-bold text-3xl text-green-600">{formatCurrency(entree.salaire_net)}</span>
          </div>

          <div className="text-sm text-muted-foreground mt-2">
            <strong>Formule:</strong> Salaire net = Salaire brut - INSS employé - IRE - Retenues diverses
          </div>
        </div>
      </Card>

      {/* Modification History */}
      {history && history.length > 0 && (
        <Card title="Historique des modifications" className="mb-4">
          <DataTable value={history} size="small">
            <Column field="date" header="Date" body={(row) => formatDate(row.date)} />
            <Column field="user" header="Utilisateur" />
            <Column field="action" header="Action" />
            <Column field="details" header="Détails" />
          </DataTable>
        </Card>
      )}

      {/* Notes */}
      {entree.notes && (
        <Card title="Notes" className="mb-4">
          <p className="text-muted-foreground">{entree.notes}</p>
        </Card>
      )}
    </div>
  );
};

export default EntreeDetailPage;
