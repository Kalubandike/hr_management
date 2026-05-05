import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { ProgressBar } from 'primereact/progressbar';
import { useNavigate } from 'react-router';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { useSoldesConges, useTypesConges } from '@/hooks/useCongeApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { SoldeConge } from '@/types/conge_app';
import BulkCreateSoldeDialog from '@/components/conges/BulkCreateSoldeDialog';

const SoldesPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  
  // Check permissions (Exigence 7.1, 7.4)
  const canView = hasPermission('conge', 'view');
  const canManageSoldes = hasPermission('conge', 'manage_soldes');
  
  // Filters state
  const [employeFilter, setEmployeFilter] = useState<number | null>(null);
  const [typeCongeFilter, setTypeCongeFilter] = useState<number | null>(null);
  const [anneeFilter, setAnneeFilter] = useState<number>(new Date().getFullYear());
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-jours_disponibles');
  
  // Dialog state
  const [bulkCreateDialogVisible, setBulkCreateDialogVisible] = useState(false);

  // Build filters for API (Exigence 4.7)
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
      expand: 'employe,type_conge',
    };
    
    if (employeFilter) params.employe_id = employeFilter;
    if (typeCongeFilter) params.type_conge_id = typeCongeFilter;
    if (anneeFilter) params.annee = anneeFilter;
    
    return params;
  }, [employeFilter, typeCongeFilter, anneeFilter, ordering, page, limit]);
  
  // Data hooks
  const { soldes, totalCount, isLoading, isFetching, deleteSolde } = useSoldesConges(apiFilters);
  
  // Get types for filter dropdown (no pagination) (Exigence 9.1)
  const { typesConges } = useTypesConges({ no_pagination: true });
  
  // Get employees for filter dropdown (no pagination) (Exigence 9.1)
  const { employes } = useEmployes({ no_pagination: true });

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les soldes de congés" />
    );
  }

  // Options for dropdowns
  const typeCongeOptions = [
    { label: 'Tous les types', value: null },
    ...typesConges.map(type => ({ label: type.nom, value: type.id })),
  ];

  const employeOptions = [
    { label: 'Tous les employés', value: null },
    ...employes.map(emp => ({ label: `${emp.nom} ${emp.prenom}`, value: emp.id })),
  ];

  // Generate year options (current year ± 5 years)
  const currentYear = new Date().getFullYear();
  const anneeOptions = Array.from({ length: 11 }, (_, i) => {
    const year = currentYear - 5 + i;
    return { label: year.toString(), value: year };
  });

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

  // Calculate progress bar value (Exigence 9.2)
  const calculateProgress = (solde: SoldeConge): number => {
    const total = solde.jours_acquis + (solde.jours_reportes || 0);
    if (total === 0) return 0;
    return Math.round((solde.jours_utilises / total) * 100);
  };

  // Get progress bar color
  const getProgressColor = (progress: number): string => {
    if (progress >= 90) return '#ef4444'; // red
    if (progress >= 70) return '#f59e0b'; // orange
    return '#10b981'; // green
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
      body: (rowData: SoldeConge) => {
        if (rowData.employe) {
          return (
            <div>
              <div className="font-medium">{rowData.employe.nom} {rowData.employe.prenom}</div>
              <small className="text-muted-foreground">{rowData.employe.poste?.group?.name || 'Sans poste'}</small>
            </div>
          );
        }
        return '-';
      },
    },
    {
      field: 'type_conge',
      header: 'Type de congé',
      sortable: false,
      body: (rowData: SoldeConge) => {
        if (rowData.type_conge) {
          return (
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: rowData.type_conge.couleur }}
              />
              <span>{rowData.type_conge.nom}</span>
            </div>
          );
        }
        return '-';
      },
    },
    {
      field: 'annee',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('annee')}>
          Année
          <i className={getSortIcon('annee')} />
        </div>
      ),
      sortable: false,
      body: (rowData: SoldeConge) => rowData.annee,
    },
    {
      field: 'jours_acquis',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('jours_acquis')}>
          Jours acquis
          <i className={getSortIcon('jours_acquis')} />
        </div>
      ),
      sortable: false,
      body: (rowData: SoldeConge) => (
        <div className="text-center">
          <span className="font-semibold">{rowData.jours_acquis}</span>
        </div>
      ),
    },
    {
      field: 'jours_reportes',
      header: 'Jours reportés',
      sortable: false,
      body: (rowData: SoldeConge) => (
        <div className="text-center">
          <span className="font-semibold">{rowData.jours_reportes || 0}</span>
        </div>
      ),
    },
    {
      field: 'jours_utilises',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('jours_utilises')}>
          Jours utilisés
          <i className={getSortIcon('jours_utilises')} />
        </div>
      ),
      sortable: false,
      body: (rowData: SoldeConge) => (
        <div className="text-center">
          <span className="font-semibold">{rowData.jours_utilises}</span>
        </div>
      ),
    },
    {
      field: 'jours_disponibles',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('jours_disponibles')}>
          Jours disponibles
          <i className={getSortIcon('jours_disponibles')} />
        </div>
      ),
      sortable: false,
      body: (rowData: SoldeConge) => {
        const disponibles = (rowData.jours_acquis + (rowData.jours_reportes || 0)) - rowData.jours_utilises;
        return (
          <div className="text-center">
            <span className="font-semibold text-green-600">{disponibles}</span>
          </div>
        );
      },
    },
    {
      field: 'progress',
      header: 'Utilisation',
      sortable: false,
      body: (rowData: SoldeConge) => {
        const progress = calculateProgress(rowData);
        const color = getProgressColor(progress);
        return (
          <div className="w-full">
            <ProgressBar 
              value={progress} 
              showValue={false}
              style={{ height: '8px', backgroundColor: '#e5e7eb' }}
              color={color}
            />
            <small className="text-muted-foreground">{progress}%</small>
          </div>
        );
      },
    },
    {
      header: 'Actions',
      body: (rowData: SoldeConge) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            tooltip="Voir détails"
            onClick={() => navigate(`${rowData.id}`)}
          />
          {canManageSoldes && (
            <>
              <Button
                icon="pi pi-pencil"
                size="small"
                severity="warning"
                tooltip="Modifier"
                onClick={() => navigate(`${rowData.id}/edit`)}
              />
              <Button
                icon="pi pi-trash"
                size="small"
                severity="danger"
                tooltip="Supprimer"
                onClick={() => confirmDelete(rowData)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const confirmDelete = (solde: SoldeConge) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer ce solde de congé ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteSolde(solde.id),
    });
  };

  const clearFilters = () => {
    setEmployeFilter(null);
    setTypeCongeFilter(null);
    setAnneeFilter(new Date().getFullYear());
    setOrdering('-jours_disponibles');
    setPage(1);
  };

  // Statistics cards data (Exigence 9.2)
  const getStatisticsCards = () => {
    const totalJoursAcquis = soldes.reduce((sum, s) => sum + s.jours_acquis, 0);
    const totalJoursUtilises = soldes.reduce((sum, s) => sum + s.jours_utilises, 0);
    const totalJoursDisponibles = soldes.reduce((sum, s) => {
      const disponibles = (s.jours_acquis + (s.jours_reportes || 0)) - s.jours_utilises;
      return sum + disponibles;
    }, 0);

    return [
      {
        title: 'Total jours acquis',
        value: totalJoursAcquis,
        icon: 'pi pi-plus-circle',
        color: 'bg-blue-500',
      },
      {
        title: 'Total jours utilisés',
        value: totalJoursUtilises,
        icon: 'pi pi-minus-circle',
        color: 'bg-orange-500',
      },
      {
        title: 'Total jours disponibles',
        value: totalJoursDisponibles,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: 'Nombre de soldes',
        value: totalCount,
        icon: 'pi pi-list',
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
          <h1 className="text-2xl font-bold text-foreground">Soldes de congés</h1>
          <p className="text-muted-foreground mt-1">
            Gérer les soldes de congés par employé et par type
          </p>
        </div>
        {canManageSoldes && (
          <div className="flex gap-2">
            <Button
              label="Création en Masse"
              icon="pi pi-users"
              severity="secondary"
              onClick={() => setBulkCreateDialogVisible(true)}
            />
            <Button
              label="Nouveau Solde"
              icon="pi pi-plus"
              onClick={() => navigate('new')}
            />
          </div>
        )}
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
                id="type-conge"
                value={typeCongeFilter}
                options={typeCongeOptions}
                onChange={(e) => setTypeCongeFilter(e.value)}
                placeholder="Type de congé"
                className="w-full"
              />
            </div>
            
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
          value={soldes}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Bulk Create Dialog */}
      <BulkCreateSoldeDialog
        visible={bulkCreateDialogVisible}
        onHide={() => setBulkCreateDialogVisible(false)}
      />
    </div>
  );
};

export default SoldesPage;
