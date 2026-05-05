import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { Menu } from 'primereact/menu';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useDispatch } from 'react-redux';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { useDemandesConges, useTypesConges } from '@/hooks/useCongeApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { DemandeConge, DemandeStatut } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';
import { exportDemandes } from '@/utils/congeExportUtils';
import { setToastAction } from '@/store/actions/appActions';

const CongesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { hasPermission, user, hasAnyGroup } = useRBAC();
  const exportMenuRef = React.useRef<Menu>(null);
  
  // Check permissions
  const canView = hasPermission('demandeconge', 'read');
  const canCreate = hasPermission('demandeconge', 'create');
  
  // Determine user role for filtering
  const isHR = hasAnyGroup(['RH', 'HR']);
  const isManager = hasAnyGroup(['MANAGER', 'RESPONSABLE']);
  const isEmployee = !isHR && !isManager;
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeCongeFilter, setTypeCongeFilter] = useState<number | null>(null);
  const [statutFilter, setStatutFilter] = useState<DemandeStatut | null>(null);
  const [employeFilter, setEmployeFilter] = useState<number | null>(null);
  const [dateDebutFilter, setDateDebutFilter] = useState<Date | null>(null);
  const [dateFinFilter, setDateFinFilter] = useState<Date | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-date_debut');

  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
      expand: 'employe,type_conge',
    };
    
    // Role-based filtering (Exigences 7.2, 7.3, 7.4)
    if (isEmployee && user?.employe_id) {
      // Employees see only their own requests
      params.employe_id = user.employe_id;
    } else if (isManager && user?.employe_id) {
      // Managers see their team's requests (backend should handle this via responsable_id)
      params.responsable_id = user.employe_id;
    }
    // HR sees all requests (no additional filter)
    
    if (searchTerm) params.search = searchTerm;
    if (typeCongeFilter) params.type_conge_id = typeCongeFilter;
    if (statutFilter) params.statut = statutFilter;
    if (employeFilter) params.employe_id = employeFilter;
    if (dateDebutFilter) params.date_debut_min = dateDebutFilter.toISOString().split('T')[0];
    if (dateFinFilter) params.date_fin_max = dateFinFilter.toISOString().split('T')[0];
    
    return params;
  }, [searchTerm, typeCongeFilter, statutFilter, employeFilter, dateDebutFilter, dateFinFilter, ordering, page, limit, isEmployee, isManager, user]);
  
  // Data hooks
  const { demandes, totalCount, isLoading, isFetching, deleteDemande } = useDemandesConges(apiFilters);
  
  // Get types for filter dropdown (no pagination)
  const { typesConges } = useTypesConges({ no_pagination: true });
  
  // Get employees for filter dropdown (no pagination)
  const { employes } = useEmployes({ no_pagination: true });

  // Get all demandes for export (with filters applied)
  const exportFilters = useMemo(() => ({
    ...apiFilters,
    no_pagination: true,
  }), [apiFilters]);
  
  const { demandes: allDemandes, isLoading: isLoadingExport } = useDemandesConges(exportFilters);

  // Export menu items
  const exportMenuItems = [
    {
      label: 'Exporter en PDF',
      icon: 'pi pi-file-pdf',
      command: () => handleExport('pdf'),
    },
    {
      label: 'Exporter en Excel',
      icon: 'pi pi-file-excel',
      command: () => handleExport('excel'),
    },
    {
      label: 'Exporter en CSV',
      icon: 'pi pi-file',
      command: () => handleExport('csv'),
    },
  ];

  // Handle export
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    if (!allDemandes || allDemandes.length === 0) {
      dispatch(setToastAction({
        severity: 'warning',
        summary: 'Attention',
        detail: 'Aucune donnée à exporter',
        life: 3000,
      }));
      return;
    }

    try {
      const filterLabels: Record<string, string> = {};
      if (searchTerm) filterLabels['Recherche'] = searchTerm;
      if (typeCongeFilter) {
        const type = typesConges.find(t => t.id === typeCongeFilter);
        if (type) filterLabels['Type de congé'] = type.nom;
      }
      if (statutFilter) filterLabels['Statut'] = getStatutLabel(statutFilter);
      if (dateDebutFilter) filterLabels['Date début'] = dateDebutFilter.toLocaleDateString('fr-FR');
      if (dateFinFilter) filterLabels['Date fin'] = dateFinFilter.toLocaleDateString('fr-FR');

      exportDemandes(allDemandes, format, {
        includeStatistics: true,
        filters: filterLabels,
      });

      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: `${allDemandes.length} demande(s) exportée(s) en ${format.toUpperCase()}`,
        life: 3000,
      }));
    } catch (error) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de l\'export des demandes',
        life: 3000,
      }));
    }
  };

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les demandes de congés" />
    );
  }

  // Options for dropdowns
  const statutOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'En attente', value: 'EN_ATTENTE' },
    { label: 'Approuvée', value: 'APPROUVEE' },
    { label: 'Rejetée', value: 'REJETEE' },
    { label: 'Annulée', value: 'ANNULEE' },
  ];

  const typeCongeOptions = [
    { label: 'Tous les types', value: null },
    ...typesConges.map(type => ({ label: type.nom, value: type.id })),
  ];

  const employeOptions = [
    { label: 'Tous les employés', value: null },
    ...employes.map(emp => ({ label: `${emp.nom} ${emp.prenom}`, value: emp.id })),
  ];

  // Get status badge severity
  const getStatutSeverity = (statut: DemandeStatut): 'success' | 'warning' | 'danger' | 'info' => {
    switch (statut) {
      case 'APPROUVEE': return 'success';
      case 'EN_ATTENTE': return 'warning';
      case 'REJETEE': return 'danger';
      case 'ANNULEE': return 'info';
      default: return 'info';
    }
  };

  // Get status label
  const getStatutLabel = (statut: DemandeStatut): string => {
    switch (statut) {
      case 'APPROUVEE': return 'Approuvée';
      case 'EN_ATTENTE': return 'En attente';
      case 'REJETEE': return 'Rejetée';
      case 'ANNULEE': return 'Annulée';
      case 'BROUILLON': return 'Brouillon';
      default: return statut;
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
      body: (rowData: DemandeConge) => {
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
      body: (rowData: DemandeConge) => {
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
      field: 'date_debut',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('date_debut')}>
          Date début
          <i className={getSortIcon('date_debut')} />
        </div>
      ),
      sortable: false,
      body: (rowData: DemandeConge) => formatDate(rowData.date_debut),
    },
    {
      field: 'date_fin',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('date_fin')}>
          Date fin
          <i className={getSortIcon('date_fin')} />
        </div>
      ),
      sortable: false,
      body: (rowData: DemandeConge) => formatDate(rowData.date_fin),
    },
    {
      field: 'nb_jours_ouvrables',
      header: 'Jours',
      sortable: false,
      body: (rowData: DemandeConge) => (
        <div className="text-center">
          <span className="font-semibold">{rowData.nb_jours_ouvrables}</span>
          <span className="text-sm text-muted-foreground ml-1">jour{rowData.nb_jours_ouvrables > 1 ? 's' : ''}</span>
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
      body: (rowData: DemandeConge) => (
        <Tag
          value={getStatutLabel(rowData.statut)}
          severity={getStatutSeverity(rowData.statut)}
        />
      ),
    },
    {
      field: 'motif',
      header: 'Motif',
      sortable: false,
      body: (rowData: DemandeConge) => (
        <div className="max-w-xs truncate" title={rowData.motif || ''}>
          {rowData.motif || '-'}
        </div>
      ),
    },
    {
      header: 'Actions',
      body: (rowData: DemandeConge) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            tooltip="Voir détails"
            onClick={() => navigate(`${rowData.id}`)}
          />
          {canCreate && rowData.statut === 'BROUILLON' && (
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip="Modifier"
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          )}
          {canCreate && (rowData.statut === 'BROUILLON' || rowData.statut === 'EN_ATTENTE') && (
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              tooltip="Supprimer"
              onClick={() => confirmDelete(rowData)}
            />
          )}
        </div>
      ),
    },
  ];

  const confirmDelete = (demande: DemandeConge) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer cette demande de congé ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteDemande(demande.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setTypeCongeFilter(null);
    setStatutFilter(null);
    setEmployeFilter(null);
    setDateDebutFilter(null);
    setDateFinFilter(null);
    setOrdering('-date_debut');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const total = totalCount;
    const enAttente = demandes.filter(d => d.statut === 'EN_ATTENTE').length;
    const approuvees = demandes.filter(d => d.statut === 'APPROUVEE').length;
    const rejetees = demandes.filter(d => d.statut === 'REJETEE').length;

    return [
      {
        title: 'Total demandes',
        value: total,
        icon: 'pi pi-calendar',
        color: 'bg-blue-500',
      },
      {
        title: 'En attente',
        value: enAttente,
        icon: 'pi pi-clock',
        color: 'bg-orange-500',
      },
      {
        title: 'Approuvées',
        value: approuvees,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: 'Rejetées',
        value: rejetees,
        icon: 'pi pi-times-circle',
        color: 'bg-red-500',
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
          <h1 className="text-2xl font-bold text-foreground">Demandes de congés</h1>
          <p className="text-muted-foreground mt-1">
            Gérer et suivre toutes les demandes de congés
            {isEmployee && ' (Mes demandes)'}
            {isManager && ' (Mon équipe)'}
            {isHR && ' (Toutes les demandes)'}
          </p>
        </div>
        <div className="flex gap-2">
          <Menu model={exportMenuItems} popup ref={exportMenuRef} />
          <Button
            label="Exporter"
            icon="pi pi-download"
            severity="secondary"
            outlined
            disabled={!allDemandes || allDemandes.length === 0 || isLoadingExport}
            onClick={(e) => exportMenuRef.current?.toggle(e)}
            loading={isLoadingExport}
          />
          <Button
            label="Calendrier"
            icon="pi pi-calendar"
            severity="secondary"
            outlined
            onClick={() => navigate('/conges/calendrier')}
          />
          {canCreate && (
            <Button
              label="Nouvelle Demande"
              icon="pi pi-plus"
              onClick={() => navigate('new')}
            />
          )}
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
              <IconField iconPosition="left" className="w-full">
                <InputIcon className="pi pi-search" />
                <InputText
                  id="search"
                  placeholder="Rechercher (employé, motif)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </IconField>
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
                id="statut"
                value={statutFilter}
                options={statutOptions}
                onChange={(e) => setStatutFilter(e.value)}
                placeholder="Statut"
                className="w-full"
              />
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
                disabled={isEmployee}
                tooltip={isEmployee ? "Vous ne pouvez voir que vos propres demandes" : undefined}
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
          value={demandes}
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

export default CongesPage;
