import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { SplitButton } from 'primereact/splitbutton';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import EmployeeCard from '@/components/hr/EmployeeCard';
import AccessDenied from '@/common/AccessDenied';
import EmptyState from '@/common/EmptyState';
import { useEmployes, useServices, usePostes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Employe, STATUT_EMPLOI_OPTIONS, EmploymentStatus } from '@/types/user_app';
import { formatDate, getStatusSeverity } from '@/utils/formatters';

const EmployeesPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('employee', 'read');
  const canCreate = hasPermission('employee', 'create');
  const canUpdate = hasPermission('employee', 'update');
  const canDelete = hasPermission('employee', 'delete');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedPoste, setSelectedPoste] = useState<number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<EmploymentStatus | null>(null);
  const [selectedResponsable, setSelectedResponsable] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-date_embauche');

  // Build filters for API
  const filters = useMemo(() => ({
    search: searchTerm || undefined,
    serviceId: selectedService || undefined,
    posteId: selectedPoste || undefined,
    statut_emploi: selectedStatus || undefined,
    responsable_id: selectedResponsable || undefined,
    ordering,
    page,
    limit,
  }), [searchTerm, selectedService, selectedPoste, selectedStatus, selectedResponsable, ordering, page, limit]);
  
  // Data hooks
  const { 
    employes, 
    totalCount,
    isLoading, 
    isFetching,
    deleteEmploye, 
    isDeleting, 
    statistics, 
    isLoadingStatistics 
  } = useEmployes(filters);
  
  const { services } = useServices();
  const { postes } = usePostes(selectedService || undefined);
  
  // Get all employees for responsable dropdown (no pagination)
  const { employes: allEmployees } = useEmployes({ no_pagination: true });

  // Access denied if no view permission
  if (!canView) {
    return <AccessDenied description={t('errors.no_permission_view_employees')} />;
  }

  // Options for dropdowns
  const serviceOptions = [
    { label: t('employees.filters.all_services'), value: null },
    ...services.map(service => ({ label: service.titre, value: service.id }))
  ];

  const posteOptions = [
    { label: t('employees.filters.all_positions'), value: null },
    ...postes.map(poste => ({ label: poste.titre, value: poste.id }))
  ];

  const statusOptions = [
    { label: t('employees.filters.all_statuses'), value: null },
    ...STATUT_EMPLOI_OPTIONS
  ];

  const responsableOptions = [
    { label: t('employees.filters.all_responsables'), value: null },
    ...allEmployees.map(emp => ({ 
      label: `${emp.nom} ${emp.prenom}`, 
      value: emp.id 
    }))
  ];

  // Table columns with ordering support
  const columns = [
    {
      field: 'matricule',
      header: t('employees.columns.matricule'),
      sortable: false,
      body: (rowData: Employe) => rowData.matricule || `EMP-${rowData.id}`,
    },
    {
      field: 'nom',
      header: t('employees.columns.full_name'),
      sortable: false,
      body: (rowData: Employe) => `${rowData.nom} ${rowData.postnom || ''} ${rowData.prenom}`.trim(),
    },
    {
      field: 'email_professionnel',
      header: t('employees.columns.email'),
      sortable: false,
      body: (rowData: Employe) => rowData.email_professionnel || rowData.email_personnel,
    },
    {
      field: 'telephone_professionnel',
      header: t('employees.columns.phone'),
      sortable: false,
      body: (rowData: Employe) => rowData.telephone_professionnel || rowData.telephone_personnel,
    },
    {
      field: 'poste_id',
      header: t('employees.columns.position'),
      sortable: false,
      body: (rowData: Employe) => rowData.poste?.service?.titre || '-',
    },
    {
      field: 'date_embauche',
      header: t('employees.columns.hire_date'),
      sortable: false,
      body: (rowData: Employe) => formatDate(rowData.date_embauche),
    },
    {
      field: 'statut_emploi',
      header: t('employees.columns.status'),
      sortable: false,
      body: (rowData: Employe) => (
        <Tag
          value={STATUT_EMPLOI_OPTIONS.find(opt => opt.value === rowData.statut_emploi)?.label}
          severity={getStatusSeverity(rowData.statut_emploi)}
        />
      ),
    },
    {
      header: t('employees.columns.actions'),
      body: (rowData: Employe) => (
        <div className="flex gap-2">
          {canView && (
            <Button
              icon="pi pi-eye"
              size="small"
              severity="info"
              tooltip={t('actions.view_details')}
              onClick={() => navigate(`${rowData.id}`)}
            />
          )}
          {canUpdate && (
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip={t('actions.edit')}
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          )}
          {canDelete && (
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              tooltip={t('actions.delete')}
              onClick={() => confirmDelete(rowData)}
              loading={isDeleting}
            />
          )}
        </div>
      ),
    },
  ];

  const confirmDelete = (employe: Employe) => {
    confirmDialog({
      message: t('employees.confirm_delete', { name: `${employe.nom} ${employe.prenom}` }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteEmploye(employe.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedService(null);
    setSelectedPoste(null);
    setSelectedStatus(null);
    setSelectedResponsable(null);
    setOrdering('-date_embauche');
    setPage(1);
  };

  // Dropdown items for employee creation
  const createEmployeeItems = [
    {
      label: t('employees.create_simple'),
      icon: 'pi pi-user-plus',
      command: () => navigate('create')
    },
    {
      label: t('employees.create_complete'),
      icon: 'pi pi-users',
      command: () => navigate('create-complete')
    }
  ];

  // Statistics cards data
  const getStatisticsCards = () => {
    return [
      {
        title: t('employees.stats.total_employees'),
        value: statistics?.total || 0,
        icon: 'pi pi-users',
        color: 'bg-blue-500',
      },
      {
        title: t('employees.stats.active_employees'),
        value: statistics?.active || 0,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: t('employees.stats.inactive_employees'),
        value: statistics?.inactive || 0,
        icon: 'pi pi-pause-circle',
        color: 'bg-orange-500',
      },
      {
        title: t('employees.stats.services_count'),
        value: statistics?.by_service?.length || 0,
        icon: 'pi pi-building',
        color: 'bg-purple-500',
      },
    ];
  };

  // Handle pagination
  const handlePageChange = (event: { page: number; rows: number }) => {
    setPage(event.page + 1);
    setLimit(event.rows);
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('employees.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('employees.description')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            icon={viewMode === 'table' ? 'pi pi-th-large' : 'pi pi-list'}
            severity="secondary"
            outlined
            tooltip={viewMode === 'table' ? t('employees.view_cards') : t('employees.view_table')}
            onClick={() => setViewMode(viewMode === 'table' ? 'cards' : 'table')}
          />
          {canCreate && (
            <>
              <SplitButton
                label={t('employees.new_employee')}
                icon="pi pi-plus"
                onClick={() => navigate('create')}
                model={createEmployeeItems}
                severity="info"
              />
            </>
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
                  {isLoadingStatistics ? '...' : stat.value}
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
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <IconField iconPosition="left" className="w-full">
              <InputIcon className="pi pi-search" />
              <InputText
                id="search"
                placeholder={t('employees.filters.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <Dropdown
              id="service"
              value={selectedService}
              options={serviceOptions}
              onChange={(e) => {
                setSelectedService(e.value);
                setSelectedPoste(null);
              }}
              placeholder={t('employees.filters.select_service')}
              className="w-full"
            />
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <Dropdown
              id="poste"
              value={selectedPoste}
              options={posteOptions}
              onChange={(e) => setSelectedPoste(e.value)}
              placeholder={t('employees.filters.select_position')}
              className="w-full"
              disabled={!selectedService}
            />
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <Dropdown
              id="status"
              value={selectedStatus}
              options={statusOptions}
              onChange={(e) => setSelectedStatus(e.value)}
              placeholder={t('employees.filters.select_status')}
              className="w-full"
            />
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <Dropdown
              id="responsable"
              value={selectedResponsable}
              options={responsableOptions}
              onChange={(e) => setSelectedResponsable(e.value)}
              placeholder={t('employees.filters.select_responsable')}
              className="w-full"
              filter
              showClear
            />
          </div>
          
          <div className="flex items-end gap-2">
            <Button
              outlined
              type="button"
              label={t('actions.clear')}
              icon="pi pi-times"
              severity="secondary"
              onClick={clearFilters}
            />
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      {isFetching && !isLoading && (
        <div className="text-center text-muted-foreground">
          <i className="pi pi-spin pi-spinner mr-2" />
          {t('common.updating')}
        </div>
      )}

      {/* Table or Cards View */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        {viewMode === 'table' ? (
          <TablePagination
            value={employes}
            columns={columns}
            loading={isLoading}
            rows={limit}
            first={(page - 1) * limit}
            totalRecords={totalCount}
            onPageChange={handlePageChange}
          />
        ) : (
          <div className="p-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="bg-gray-200 h-48 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : employes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {employes.map((employee) => (
                  <EmployeeCard
                    key={employee.id}
                    employee={employee}
                    onDelete={confirmDelete}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="pi pi-users"
                title={t('employees.no_employees_found')}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeesPage;
