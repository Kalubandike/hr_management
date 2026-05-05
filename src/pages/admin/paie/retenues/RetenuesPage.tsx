import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useDispatch } from 'react-redux';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { useRetenues } from '@/hooks/usePaieApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { RetenueEmploye, DEDUCTION_TYPES, DeductionType } from '@/types/paie_app';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';

const RetenuesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('retenue', 'view');
  const canCreate = hasPermission('retenue', 'create');
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [employeFilter, setEmployeFilter] = useState<number | null>(null);
  const [typeRetenueFilter, setTypeRetenueFilter] = useState<DeductionType | null>(null);
  const [statusFilter, setStatusFilter] = useState<boolean | null>(null);
  const [dateDebutFilter, setDateDebutFilter] = useState<Date | null>(null);
  const [dateFinFilter, setDateFinFilter] = useState<Date | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-created_at');

  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
    };
    
    if (searchTerm) params.search = searchTerm;
    if (employeFilter) params.employe_id = employeFilter;
    if (typeRetenueFilter) params.type_retenue = typeRetenueFilter;
    if (statusFilter !== null) params.est_active = statusFilter;
    if (dateDebutFilter) params.date_debut = dateDebutFilter.toISOString().split('T')[0];
    if (dateFinFilter) params.date_fin = dateFinFilter.toISOString().split('T')[0];
    
    return params;
  }, [searchTerm, employeFilter, typeRetenueFilter, statusFilter, dateDebutFilter, dateFinFilter, ordering, page, limit]);
  
  // Data hooks
  const { retenues, totalCount, isLoading, isFetching } = useRetenues(apiFilters);
  
  // Get employees for filter dropdown (no pagination)
  const { employes } = useEmployes({ no_pagination: true });

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les retenues" />
    );
  }

  // Options for dropdowns
  const statusOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  const typeRetenueOptions = [
    { label: 'Tous les types', value: null },
    { label: 'Avance sur salaire', value: DEDUCTION_TYPES.AVANCE_SALAIRE },
    { label: 'Prêt', value: DEDUCTION_TYPES.PRET },
    { label: 'Assurance', value: DEDUCTION_TYPES.ASSURANCE },
    { label: 'Syndicat', value: DEDUCTION_TYPES.SYNDICAT },
    { label: 'Autre', value: DEDUCTION_TYPES.AUTRE },
  ];

  const employeOptions = [
    { label: 'Tous les employés', value: null },
    ...employes.map(emp => ({ label: `${emp.nom} ${emp.prenom}`, value: emp.id })),
  ];

  // Get type label
  const getTypeLabel = (type: DeductionType): string => {
    switch (type) {
      case 'AVANCE_SALAIRE': return 'Avance sur salaire';
      case 'PRET': return 'Prêt';
      case 'ASSURANCE': return 'Assurance';
      case 'SYNDICAT': return 'Syndicat';
      case 'AUTRE': return 'Autre';
      default: return type;
    }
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
      field: 'employe',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('employe__nom')}>
          Employé
          <i className={getSortIcon('employe__nom')} />
        </div>
      ),
      sortable: false,
      body: (rowData: RetenueEmploye) => {
        if (rowData.employe) {
          return (
            <div>
              <div className="font-medium">{rowData.employe.nom} {rowData.employe.prenom}</div>
              <small className="text-muted-foreground">{rowData.employe.poste?.titre || 'Sans poste'}</small>
            </div>
          );
        }
        return '-';
      },
    },
    {
      field: 'type_retenue',
      header: 'Type',
      sortable: false,
      body: (rowData: RetenueEmploye) => getTypeLabel(rowData.type_retenue),
    },
    {
      field: 'description',
      header: 'Description',
      sortable: false,
      body: (rowData: RetenueEmploye) => (
        <div className="max-w-xs truncate" title={rowData.description || ''}>
          {rowData.description || '-'}
        </div>
      ),
    },
    {
      field: 'montant_mensuel',
      header: 'Montant mensuel',
      sortable: false,
      body: (rowData: RetenueEmploye) => formatCurrency(rowData.montant_mensuel),
    },
    {
      field: 'progression',
      header: 'Progression',
      sortable: false,
      body: (rowData: RetenueEmploye) => {
        const percentage = (rowData.montant_deja_deduit / rowData.montant_total) * 100;
        return (
          <div className="w-full">
            <div className="flex justify-between text-sm mb-1">
              <span>{formatCurrency(rowData.montant_deja_deduit)}</span>
              <span>{formatCurrency(rowData.montant_total)}</span>
            </div>
            <ProgressBar value={percentage} showValue={false} style={{ height: '8px' }} />
            <div className="text-xs text-muted-foreground text-center mt-1">
              {percentage.toFixed(1)}%
            </div>
          </div>
        );
      },
    },
    {
      field: 'date_debut',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('date_debut')}>
          Date début
          <i className={getSortIcon('date_debut')} />
        </div>
      ),
      sortable: false,
      body: (rowData: RetenueEmploye) => formatDate(rowData.date_debut),
    },
    {
      field: 'date_fin',
      header: 'Date fin',
      sortable: false,
      body: (rowData: RetenueEmploye) => rowData.date_fin ? formatDate(rowData.date_fin) : '-',
    },
    {
      field: 'est_active',
      header: 'Statut',
      sortable: false,
      body: (rowData: RetenueEmploye) => (
        <Tag
          value={rowData.est_active ? 'Active' : 'Inactive'}
          severity={rowData.est_active ? 'success' : 'danger'}
        />
      ),
    },
    {
      header: 'Actions',
      body: (rowData: RetenueEmploye) => (
        <div className="flex gap-2">
          <Can resource="retenue" action="view">
            <Button
              icon="pi pi-eye"
              size="small"
              severity="info"
              tooltip="Voir détails"
              onClick={() => navigate(`${rowData.id}`)}
            />
          </Can>
          <Can resource="retenue" action="update">
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip="Modifier"
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          </Can>
        </div>
      ),
    },
  ];

  const clearFilters = () => {
    setSearchTerm('');
    setEmployeFilter(null);
    setTypeRetenueFilter(null);
    setStatusFilter(null);
    setDateDebutFilter(null);
    setDateFinFilter(null);
    setOrdering('-created_at');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const totalActive = retenues.filter(r => r.est_active).length;
    const totalMontantADeduire = retenues
      .filter(r => r.est_active)
      .reduce((sum, r) => sum + (r.montant_total - r.montant_deja_deduit), 0);
    const totalMontantDeduit = retenues.reduce((sum, r) => sum + r.montant_deja_deduit, 0);

    return [
      {
        title: 'Total retenues',
        value: totalCount,
        icon: 'pi pi-wallet',
        color: 'bg-blue-500',
      },
      {
        title: 'Retenues actives',
        value: totalActive,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: 'Montant à déduire',
        value: formatCurrency(totalMontantADeduire),
        icon: 'pi pi-arrow-down',
        color: 'bg-orange-500',
      },
      {
        title: 'Montant déduit',
        value: formatCurrency(totalMontantDeduit),
        icon: 'pi pi-check',
        color: 'bg-purple-500',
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
          <h1 className="text-2xl font-bold text-foreground">Retenues employés</h1>
          <p className="text-muted-foreground mt-1">
            Gérer les retenues sur salaire (avances, prêts, assurances)
          </p>
        </div>
        <Can resource="retenue" action="create">
          <Button
            label="Nouvelle Retenue"
            icon="pi pi-plus"
            onClick={() => navigate('new')}
          />
        </Can>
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
              <IconField iconPosition="left" className="w-full">
                <InputIcon className="pi pi-search" />
                <InputText
                  id="search"
                  placeholder="Rechercher (description)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </IconField>
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="employe"
                value={employeFilter}
                options={employeOptions}
                onChange={(e) => setEmployeFilter(e.value)}
                placeholder="Employé"
                className="w-full"
                filter
                filterBy="label"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="type-retenue"
                value={typeRetenueFilter}
                options={typeRetenueOptions}
                onChange={(e) => setTypeRetenueFilter(e.value)}
                placeholder="Type de retenue"
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="status"
                value={statusFilter}
                options={statusOptions}
                onChange={(e) => setStatusFilter(e.value)}
                placeholder="Statut"
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Calendar
                id="date-debut"
                value={dateDebutFilter}
                onChange={(e) => setDateDebutFilter(e.value as Date)}
                placeholder="Date début"
                dateFormat="dd/mm/yy"
                showIcon
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Calendar
                id="date-fin"
                value={dateFinFilter}
                onChange={(e) => setDateFinFilter(e.value as Date)}
                placeholder="Date fin"
                dateFormat="dd/mm/yy"
                showIcon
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

      {/* Loading indicator */}
      {isFetching && !isLoading && (
        <div className="text-center text-muted-foreground">
          <i className="pi pi-spin pi-spinner mr-2" />
          Mise à jour...
        </div>
      )}

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={retenues}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default RetenuesPage;
