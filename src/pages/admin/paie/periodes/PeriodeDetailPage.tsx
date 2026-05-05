import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Timeline } from 'primereact/timeline';
import { useQuery } from '@tanstack/react-query';
import Loading from '@/common/Loading';
import AccessDenied from '@/common/AccessDenied';
import { periodeService, entreeService, alertService } from '@/services/paieAppService';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { PeriodePaie, EntreePaie, Alert, PERIOD_STATUS } from '@/types/paie_app';
import { formatDate, formatCurrency } from '@/utils/formatters';
import PeriodeActions from '@/components/paie/PeriodeActions';

const PeriodeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  const [activeIndex, setActiveIndex] = useState(0);

  const periodeId = parseInt(id || '0');

  // Check permissions
  const canView = hasPermission('periode', 'view');

  // Get periode details
  const { data: periode, isLoading } = useQuery({
    queryKey: ['periode-paie', periodeId],
    queryFn: () => periodeService.getById(periodeId),
    enabled: !!periodeId,
  });

  // Get entrees for this periode
  const { data: entreesData } = useQuery({
    queryKey: ['entrees-paie', periodeId],
    queryFn: () => entreeService.getWithFilters({ periode_paie_id: periodeId }),
    enabled: !!periodeId,
  });

  const entrees = entreesData?.results || [];

  // Get alerts for this periode
  const { data: alertsData } = useQuery({
    queryKey: ['alerts-paie', periodeId],
    queryFn: () => alertService.getWithFilters({ periode_paie_id: periodeId }),
    enabled: !!periodeId,
  });

  const alerts = alertsData?.results || [];

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les détails de cette période" />
    );
  }

  if (isLoading) {
    return <Loading />;
  }

  if (!periode) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Période non trouvée</h2>
          <p className="text-muted-foreground mt-2">La période demandée n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/paie/periodes')}
          />
        </div>
      </div>
    );
  }

  const getStatutSeverity = (statut: string) => {
    switch (statut) {
      case PERIOD_STATUS.APPROVED:
      case PERIOD_STATUS.PAID:
        return 'success';
      case PERIOD_STATUS.PROCESSING:
      case PERIOD_STATUS.COMPLETED:
        return 'warning';
      case PERIOD_STATUS.FINALIZED:
        return 'info';
      case PERIOD_STATUS.DRAFT:
        return 'secondary';
      case PERIOD_STATUS.ARCHIVED:
        return 'secondary';
      default:
        return 'info';
    }
  };

  const getStatutLabel = (statut: string) => {
    switch (statut) {
      case PERIOD_STATUS.DRAFT: return 'Brouillon';
      case PERIOD_STATUS.PROCESSING: return 'En traitement';
      case PERIOD_STATUS.COMPLETED: return 'Terminée';
      case PERIOD_STATUS.FINALIZED: return 'Finalisée';
      case PERIOD_STATUS.APPROVED: return 'Approuvée';
      case PERIOD_STATUS.PAID: return 'Payée';
      case PERIOD_STATUS.ARCHIVED: return 'Archivée';
      default: return statut;
    }
  };

  const getMoisLabel = (mois: number): string => {
    const moisLabels = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return moisLabels[mois - 1] || '';
  };

  const handleBack = () => {
    navigate('/paie/periodes');
  };

  // Timeline events for workflow
  const getTimelineEvents = () => {
    const events = [];
    
    if (periode.created_at) {
      events.push({
        status: 'Créée',
        date: periode.created_at,
        icon: 'pi pi-plus',
        color: '#9C27B0',
      });
    }
    
    if (periode.date_traitement) {
      events.push({
        status: 'Traitée',
        date: periode.date_traitement,
        icon: 'pi pi-cog',
        color: '#FF9800',
      });
    }
    
    if (periode.date_finalisation) {
      events.push({
        status: 'Finalisée',
        date: periode.date_finalisation,
        icon: 'pi pi-check',
        color: '#2196F3',
      });
    }
    
    if (periode.date_approbation) {
      events.push({
        status: 'Approuvée',
        date: periode.date_approbation,
        icon: 'pi pi-check-circle',
        color: '#4CAF50',
      });
    }
    
    if (periode.date_paiement) {
      events.push({
        status: 'Payée',
        date: periode.date_paiement,
        icon: 'pi pi-money-bill',
        color: '#4CAF50',
      });
    }
    
    return events;
  };

  const timelineEvents = getTimelineEvents();

  const getAlertSeverity = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'danger';
      case 'HIGH': return 'danger';
      case 'MEDIUM': return 'warning';
      case 'LOW': return 'info';
      default: return 'info';
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Période {getMoisLabel(periode.mois)} {periode.annee}
          </h1>
          <p className="text-muted-foreground mt-1">
            Détails et gestion de la période de paie
          </p>
        </div>
        <div className="flex gap-2">
          <PeriodeActions periode={periode} />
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
                {getMoisLabel(periode.mois)} {periode.annee}
              </h2>
              <Tag
                value={getStatutLabel(periode.statut)}
                severity={getStatutSeverity(periode.statut)}
                className="text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground text-sm">Période:</span>
                <p className="font-medium">
                  {formatDate(periode.date_debut)} - {formatDate(periode.date_fin)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Nombre d'employés:</span>
                <p className="font-medium">{periode.nombre_employes}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Montant total brut:</span>
                <p className="font-medium">{formatCurrency(periode.montant_total_brut)}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-sm">Montant total net:</span>
                <p className="font-medium text-green-600">{formatCurrency(periode.montant_total_net)}</p>
              </div>
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div><strong>Créée le:</strong> {formatDate(periode.created_at)}</div>
            <div><strong>Modifiée le:</strong> {formatDate(periode.updated_at)}</div>
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Employés</p>
              <p className="text-2xl font-bold text-blue-600">
                {periode.nombre_employes}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-users text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">INSS Total</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(periode.montant_total_inss_employeur + periode.montant_total_inss_employe)}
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
              <p className="text-sm text-muted-foreground">IRE Total</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatCurrency(periode.montant_total_ire)}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <i className="pi pi-percentage text-orange-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Retenues</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(periode.montant_total_retenues)}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <i className="pi pi-minus-circle text-red-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background rounded-lg shadow">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header="Récapitulatif" leftIcon="pi pi-chart-bar">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Informations générales">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Période</label>
                    <p className="font-medium">{getMoisLabel(periode.mois)} {periode.annee}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Dates</label>
                    <p className="font-medium">
                      {formatDate(periode.date_debut)} - {formatDate(periode.date_fin)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Statut</label>
                    <div className="mt-1">
                      <Tag
                        value={getStatutLabel(periode.statut)}
                        severity={getStatutSeverity(periode.statut)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Nombre d'employés</label>
                    <p className="font-medium">{periode.nombre_employes}</p>
                  </div>
                  {periode.notes && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Notes</label>
                      <p className="font-medium">{periode.notes}</p>
                    </div>
                  )}
                </div>
              </Card>

              <Card title="Montants">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Salaire brut total</label>
                    <p className="font-medium text-lg">{formatCurrency(periode.montant_total_brut)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">INSS Employeur</label>
                    <p className="font-medium">{formatCurrency(periode.montant_total_inss_employeur)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">INSS Employé</label>
                    <p className="font-medium">{formatCurrency(periode.montant_total_inss_employe)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">IRE</label>
                    <p className="font-medium">{formatCurrency(periode.montant_total_ire)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Retenues diverses</label>
                    <p className="font-medium">{formatCurrency(periode.montant_total_retenues)}</p>
                  </div>
                  <div className="pt-2 border-t">
                    <label className="text-sm font-medium text-muted-foreground">Salaire net total</label>
                    <p className="font-bold text-xl text-green-600">{formatCurrency(periode.montant_total_net)}</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabPanel>

          <TabPanel header="Entrées" leftIcon="pi pi-list">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Entrées de paie</h3>
                <div className="text-sm text-muted-foreground">
                  Total: {entrees.length} entrées
                </div>
              </div>

              <DataTable
                value={entrees}
                paginator
                rows={10}
                emptyMessage="Aucune entrée de paie"
                className="p-datatable-sm"
              >
                <Column
                  field="employe"
                  header="Employé"
                  body={(rowData: EntreePaie) => (
                    <div>
                      <div className="font-medium">
                        {rowData.employe?.nom} {rowData.employe?.prenom}
                      </div>
                      <small className="text-muted-foreground">
                        {rowData.employe?.service?.nom || 'Sans service'}
                      </small>
                    </div>
                  )}
                />
                <Column
                  field="salaire_brut"
                  header="Salaire Brut"
                  body={(rowData: EntreePaie) => formatCurrency(rowData.salaire_brut)}
                />
                <Column
                  field="salaire_net"
                  header="Salaire Net"
                  body={(rowData: EntreePaie) => (
                    <span className="font-medium text-green-600">
                      {formatCurrency(rowData.salaire_net)}
                    </span>
                  )}
                />
                <Column
                  field="est_valide"
                  header="Validé"
                  body={(rowData: EntreePaie) => (
                    <Tag
                      value={rowData.est_valide ? 'Oui' : 'Non'}
                      severity={rowData.est_valide ? 'success' : 'warning'}
                    />
                  )}
                />
                <Column
                  header="Actions"
                  body={(rowData: EntreePaie) => (
                    <Can resource="entree" action="view">
                      <Button
                        icon="pi pi-eye"
                        size="small"
                        severity="info"
                        tooltip="Voir détails"
                        onClick={() => navigate(`/paie/entrees/${rowData.id}`)}
                      />
                    </Can>
                  )}
                />
              </DataTable>
            </div>
          </TabPanel>

          <TabPanel header="Alertes" leftIcon="pi pi-exclamation-triangle">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Alertes de la période</h3>
                <div className="text-sm text-muted-foreground">
                  Total: {alerts.length} alertes
                </div>
              </div>

              {alerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <i className="pi pi-check-circle text-4xl mb-4 text-green-500"></i>
                  <p>Aucune alerte pour cette période</p>
                </div>
              ) : (
                <DataTable
                  value={alerts}
                  paginator
                  rows={10}
                  className="p-datatable-sm"
                >
                  <Column
                    field="severity"
                    header="Sévérité"
                    body={(rowData: Alert) => (
                      <Tag
                        value={rowData.severity}
                        severity={getAlertSeverity(rowData.severity)}
                      />
                    )}
                  />
                  <Column field="title" header="Titre" />
                  <Column field="message" header="Message" />
                  <Column
                    field="status"
                    header="Statut"
                    body={(rowData: Alert) => (
                      <Tag
                        value={rowData.status}
                        severity={rowData.status === 'RESOLVED' ? 'success' : 'warning'}
                      />
                    )}
                  />
                  <Column
                    field="created_at"
                    header="Date"
                    body={(rowData: Alert) => formatDate(rowData.created_at)}
                  />
                </DataTable>
              )}
            </div>
          </TabPanel>

          <TabPanel header="Historique" leftIcon="pi pi-history">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Timeline du workflow</h3>
                <div className="text-sm text-muted-foreground">
                  {timelineEvents.length} événements
                </div>
              </div>

              {timelineEvents.length > 0 ? (
                <Timeline
                  value={timelineEvents}
                  align="alternate"
                  className="customized-timeline"
                  marker={(item) => (
                    <span
                      className="flex w-8 h-8 items-center justify-center text-white rounded-full z-10 shadow-sm"
                      style={{ backgroundColor: item.color }}
                    >
                      <i className={item.icon}></i>
                    </span>
                  )}
                  content={(item) => (
                    <Card>
                      <div className="flex flex-col">
                        <span className="font-semibold text-lg">{item.status}</span>
                        <span className="text-sm text-muted-foreground">
                          {formatDate(item.date)}
                        </span>
                      </div>
                    </Card>
                  )}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <i className="pi pi-clock text-4xl mb-4"></i>
                  <p>Aucun événement dans l'historique</p>
                </div>
              )}
            </div>
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
};

export default PeriodeDetailPage;
