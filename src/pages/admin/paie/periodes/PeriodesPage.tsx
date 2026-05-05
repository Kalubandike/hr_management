import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { usePeriodes } from '@/hooks/usePaieApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { PeriodePaie, PeriodStatus, PERIOD_STATUS } from '@/types/paie_app';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';
import PeriodeDialog from '@/components/paie/PeriodeDialog';
import PeriodeActions from '@/components/paie/PeriodeActions';

const PeriodesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('periode', 'view');
  const canCreate = hasPermission('periode', 'create');
  const canUpdate = hasPermission('periode', 'update');
  
  // Filters state
  const [anneeFilter, setAnneeFilter] = useState<number | null>(null);
  const [moisFilter, setMoisFilter] = useState<number | null>(null);
  const [statutFilter, setStatutFilter] = useState<PeriodStatus | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-annee,-mois');

  // Dialog state
  const [showDialog, setShowDialog] = useState(false);

  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
    };
    
    if (anneeFilter) params.annee = anneeFilter;
    if (moisFilter) params.mois = moisFilter;
    if (statutFilter) params.statut = statutFilter;
    
    return params;
  }, [anneeFilter, moisFilter, statutFilter, ordering, page, limit]);
  
  // Data hooks
  const { periodes, totalCount, isLoading } = usePeriodes(apiFilters);

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les périodes de paie" />
    );
  }

  // Options for dropdowns
  const currentYear = new Date().getFullYear();
  const anneeOptions = [
    { label: 'Toutes les années', value: null },
    ...Array.from({ length: 5 }, (_, i) => ({
      label: String(currentYear - i),
      value: currentYear - i,
    })),
  ];

  const moisOptions = [
    { label: 'Tous les mois', value: null },
    { label: 'Janvier', value: 1 },
    { label: 'Février', value: 2 },
    { label: 'Mars', value: 3 },
    { label: 'Avril', value: 4 },
    { label: 'Mai', value: 5 },
    { label: 'Juin', value: 6 },
    { label: 'Juillet', value: 7 },
    { label: 'Août', value: 8 },
    { label: 'Septembre', value: 9 },
    { label: 'Octobre', value: 10 },
    { label: 'Novembre', value: 11 },
    { label: 'Décembre', value: 12 },
  ];

  const statutOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Brouillon', value: PERIOD_STATUS.DRAFT },
    { label: 'En traitement', value: PERIOD_STATUS.PROCESSING },
    { label: 'Terminée', value: PERIOD_STATUS.COMPLETED },
    { label: 'Finalisée', value: PERIOD_STATUS.FINALIZED },
    { label: 'Approuvée', value: PERIOD_STATUS.APPROVED },
    { label: 'Payée', value: PERIOD_STATUS.PAID },
    { label: 'Archivée', value: PERIOD_STATUS.ARCHIVED },
  ];

  // Get status badge severity
  const getStatutSeverity = (statut: PeriodStatus): 'success' | 'warning' | 'danger' | 'info' | 'secondary' => {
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

  // Get status label
  const getStatutLabel = (statut: PeriodStatus): string => {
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

  // Get month name
  const getMoisLabel = (mois: number): string => {
    const moisLabels = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return moisLabels[mois - 1] || '';
  };

  // Handle ordering
  const handleSort = (field: string) => {
    if (ordering === field) {
      setOrdering(`-${field}`);
    } else if (ordering === `-${field}`) {
      setOrdering('');
    } else {
      setOrdering(field);
    }
  };

  const getSortIcon = (field: string) => {
    if (ordering === field) return 'pi pi-sort-amount-up';
    if (ordering === `-${field}`) return 'pi pi-sort-amount-down';
    return 'pi pi-sort-alt';
  };

  // Table columns
  const columns: any[] = [
    {
      field: 'periode',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('annee')}>
          Période
          <i className={getSortIcon('annee')} />
        </div>
      ),
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <div>
          <div className="font-medium">{getMoisLabel(rowData.mois)} {rowData.annee}</div>
          <small className="text-muted-foreground">
            {formatDate(rowData.date_debut)} - {formatDate(rowData.date_fin)}
          </small>
        </div>
      ),
    },
    {
      field: 'statut',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('statut')}>
          Statut
          <i className={getSortIcon('statut')} />
        </div>
      ),
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <Tag
          value={getStatutLabel(rowData.statut)}
          severity={getStatutSeverity(rowData.statut)}
        />
      ),
    },
    {
      field: 'nombre_employes',
      header: 'Employés',
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <div className="text-center">
          <span className="font-semibold">{rowData.nombre_employes}</span>
        </div>
      ),
    },
    {
      field: 'montant_total_brut',
      header: 'Montant Brut',
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <div className="text-right font-medium">
          {formatCurrency(rowData.montant_total_brut)}
        </div>
      ),
    },
    {
      field: 'montant_total_net',
      header: 'Montant Net',
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <div className="text-right font-medium text-green-600">
          {formatCurrency(rowData.montant_total_net)}
        </div>
      ),
    },
    {
      field: 'date_traitement',
      header: 'Date traitement',
      sortable: false,
      body: (rowData: PeriodePaie) => (
        <div className="text-sm">
          {rowData.date_traitement ? formatDate(rowData.date_traitement) : '-'}
        </div>
      ),
    },
    {
      header: 'Actions',
      body: (rowData: PeriodePaie) => (
        <div className="flex gap-2">
          <Can resource="periode" action="view">
            <Button
              icon="pi pi-eye"
              size="small"
              severity="info"
              tooltip="Voir détails"
              onClick={() => navigate(`${rowData.id}`)}
            />
          </Can>
          <PeriodeActions periode={rowData} />
        </div>
      ),
    },
  ];

  const clearFilters = () => {
    setAnneeFilter(null);
    setMoisFilter(null);
    setStatutFilter(null);
    setOrdering('-annee,-mois');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const total = totalCount;
    const enCours = periodes.filter(p => 
      p.statut === PERIOD_STATUS.DRAFT || 
      p.statut === PERIOD_STATUS.PROCESSING || 
      p.statut === PERIOD_STATUS.COMPLETED
    ).length;
    const finalisees = periodes.filter(p => p.statut === PERIOD_STATUS.FINALIZED).length;
    const payees = periodes.filter(p => p.statut === PERIOD_STATUS.PAID).length;

    return [
      {
        title: 'Total périodes',
        value: total,
        icon: 'pi pi-calendar',
        color: 'bg-blue-500',
      },
      {
        title: 'En cours',
        value: enCours,
        icon: 'pi pi-clock',
        color: 'bg-orange-500',
      },
      {
        title: 'Finalisées',
        value: finalisees,
        icon: 'pi pi-check-circle',
        color: 'bg-purple-500',
      },
      {
        title: 'Payées',
        value: payees,
        icon: 'pi pi-money-bill',
        color: 'bg-green-500',
      },
    ];
  };

  // Handle pagination
  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
    setLimit(event.rows);
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Périodes de paie</h1>
          <p className="text-muted-foreground mt-1">
            Gérer et suivre toutes les périodes de paie
          </p>
        </div>
        <div className="flex gap-2">
          <Can resource="periode" action="create">
            <Button
              label="Nouvelle Période"
              icon="pi pi-plus"
              onClick={() => setShowDialog(true)}
            />
          </Can>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {getStatisticsCards().map((stat, index) => (
          <Card key={index} className="shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-foreground">
                  {isLoading ? '...' : stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                <i className={`${stat.icon} text-white text-xl`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="annee"
                value={anneeFilter}
                options={anneeOptions}
                onChange={(e) => setAnneeFilter(e.value)}
                placeholder="Année"
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="mois"
                value={moisFilter}
                options={moisOptions}
                onChange={(e) => setMoisFilter(e.value)}
                placeholder="Mois"
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="statut"
                value={statutFilter}
                options={statutOptions}
                onChange={(e) => setStatutFilter(e.value)}
                placeholder="Statut"
                className="w-full"
              />
            </div>
            
            <div className="flex items-end gap-2">
              <Button
                outlined
                type="button"
                label="Effacer"
                icon="pi pi-times"
                severity="secondary"
                onClick={clearFilters}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading indicator removed - isFetching not available */}

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={periodes}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Create Dialog */}
      <PeriodeDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
      />
    </div>
  );
};

export default PeriodesPage;
