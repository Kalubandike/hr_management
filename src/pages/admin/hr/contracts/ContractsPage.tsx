import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { TabView, TabPanel } from 'primereact/tabview';
import { Calendar } from 'primereact/calendar';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import ContractExpirationTracker from '@/components/contracts/ContractExpirationTracker';
import AccessDenied from '@/common/AccessDenied';
import { useContrats, useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Contrat, TYPE_CONTRAT_OPTIONS, TYPE_SALAIRE_OPTIONS } from '@/types/user_app';
import { formatDate, formatCurrency, getStatusSeverity } from '@/utils/formatters';

const ContractsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('contract', 'read');
  const canCreate = hasPermission('contract', 'create');
  const canUpdate = hasPermission('contract', 'update');
  const canDelete = hasPermission('contract', 'delete');
  const canExport = hasPermission('contract', 'export');
  
  // Tab state
  const [activeIndex, setActiveIndex] = useState(0);
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmploye, setSelectedEmploye] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [dateDebutMin, setDateDebutMin] = useState<Date | null>(null);
  const [dateDebutMax, setDateDebutMax] = useState<Date | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-date_debut');

  // Build filters for API
  const filters = useMemo(() => ({
    employeId: selectedEmploye || undefined,
    type_contrat: (selectedType as any) || undefined,
    statut: selectedStatus || undefined,
    date_debut_min: dateDebutMin ? dateDebutMin.toISOString().split('T')[0] : undefined,
    date_debut_max: dateDebutMax ? dateDebutMax.toISOString().split('T')[0] : undefined,
    ordering,
    page,
    limit,
  }), [selectedEmploye, selectedType, selectedStatus, dateDebutMin, dateDebutMax, ordering, page, limit]);
  
  // Data hooks
  const { 
    contrats, 
    totalCount,
    isLoading, 
    isFetching,
    deleteContrat, 
    isDeleting, 
    statistics, 
    isLoadingStatistics 
  } = useContrats(filters);
  
  // Get all employees for dropdown (no pagination)
  const { employes: allEmployees } = useEmployes({ no_pagination: true });

  // Access denied if no view permission
  if (!canView) {
    return <AccessDenied description={t('errors.no_permission_view_contracts')} />;
  }

  // Options for dropdowns
  const employeOptions = [
    { label: t('contract.filters.all_employees'), value: null },
    ...allEmployees.map(employe => ({ 
      label: `${employe.nom} ${employe.prenom}`, 
      value: employe.id 
    }))
  ];

  const typeOptions = [
    { label: t('contract.filters.all_types'), value: null },
    ...TYPE_CONTRAT_OPTIONS
  ];

  const statusOptions = [
    { label: t('contract.filters.all_statuses'), value: null },
    { label: t('contract.status.active'), value: 'en_cours' },
    { label: t('contract.status.expired'), value: 'expire' },
    { label: t('contract.status.terminated'), value: 'termine' },
  ];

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

  // Table columns with ordering support
  const columns = [
    {
      field: 'employe_id',
      header: t('contract.columns.employee'),
      sortable: false,
      body: (rowData: Contrat) => 
        `${rowData.employe?.nom || ''} ${rowData.employe?.prenom || ''}`.trim() || '-',
    },
    {
      field: 'type_contrat',
      header: t('contract.columns.contract_type'),
      sortable: false,
      body: (rowData: Contrat) => (
        <Tag
          value={TYPE_CONTRAT_OPTIONS.find(opt => opt.value === rowData.type_contrat)?.label}
          severity={getContractTypeSeverity(rowData.type_contrat)}
        />
      ),
    },
    {
      field: 'type_salaire',
      header: t('contract.columns.salary_type'),
      sortable: false,
      body: (rowData: Contrat) => 
        TYPE_SALAIRE_OPTIONS.find(opt => opt.value === rowData.type_salaire)?.label || '-',
    },
    {
      field: 'salaire_base',
      header: t('contract.columns.base_salary'),
      sortable: false,
      body: (rowData: Contrat) => formatCurrency(rowData.salaire_base, rowData.devise),
    },
    {
      field: 'date_debut',
      header: t('contract.columns.start_date'),
      sortable: false,
      body: (rowData: Contrat) => formatDate(rowData.date_debut),
    },
    {
      field: 'date_fin',
      header: t('contract.columns.end_date'),
      sortable: false,
      body: (rowData: Contrat) => rowData.date_fin ? formatDate(rowData.date_fin) : t('contract.status.indefinite'),
    },
    {
      field: 'statut',
      header: t('contract.columns.status'),
      sortable: false,
      body: (rowData: Contrat) => (
        <Tag
          value={rowData.statut}
          severity={getStatusSeverity(rowData.statut)}
        />
      ),
    },
    {
      header: t('contract.columns.actions'),
      body: (rowData: Contrat) => (
        <div className="flex gap-2">
          {canView && (
            <Button
              icon="pi pi-eye"
              size="small"
              severity="info"
              tooltip={t('contract.tooltips.view_details')}
              onClick={() => navigate(`${rowData.id}`)}
            />
          )}
          {canUpdate && (
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip={t('contract.tooltips.edit')}
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          )}
          {canDelete && (
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              tooltip={t('contract.tooltips.delete')}
              onClick={() => confirmDelete(rowData)}
              loading={isDeleting}
            />
          )}
        </div>
      ),
    },
  ];

  const getContractTypeSeverity = (type: string) => {
    switch (type) {
      case 'PERMANENT': return 'success';
      case 'TEMPORARY': return 'warning';
      case 'INTERNSHIP': return 'info';
      case 'CONSULTANT': return 'info';
      default: return 'info';
    }
  };

  const confirmDelete = (contrat: Contrat) => {
    confirmDialog({
      message: t('contract.confirm_delete', { name: `${contrat.employe?.nom} ${contrat.employe?.prenom}` }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteContrat(contrat.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedEmploye(null);
    setSelectedType(null);
    setSelectedStatus(null);
    setDateDebutMin(null);
    setDateDebutMax(null);
    setOrdering('-date_debut');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    return [
      {
        title: t('contract.stats.total_contracts'),
        value: statistics?.total || 0,
        icon: 'pi pi-file-edit',
        color: 'bg-blue-500',
      },
      {
        title: t('contract.stats.active_contracts'),
        value: statistics?.active || 0,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: t('contract.stats.expired_contracts'),
        value: statistics?.expired || 0,
        icon: 'pi pi-times-circle',
        color: 'bg-red-500',
      },
      {
        title: t('contract.stats.expiring_soon'),
        value: statistics?.expiring_soon || 0,
        icon: 'pi pi-exclamation-triangle',
        color: 'bg-orange-500',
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
          <h1 className="text-2xl font-bold text-foreground">{t('contract.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('contract.description')}
          </p>
        </div>
        {canCreate && (
          <Button
            label={t('contract.new_contract')}
            icon="pi pi-plus"
            onClick={() => navigate('create')}
          />
        )}
      </div>

      {/* TabView */}
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} scrollable>
        <TabPanel header={t('contract.tabs.list')} leftIcon="pi pi-list mr-2">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 mt-2">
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
          <div className="bg-background rounded-lg shadow-xs p-4 border border-border mb-4 mt-2">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <Dropdown
                    id="employe"
                    value={selectedEmploye}
                    options={employeOptions}
                    onChange={(e) => setSelectedEmploye(e.value)}
                    placeholder={t('contract.filters.select_employee')}
                    className="w-full"
                    filter
                    showClear
                  />
                </div>
                
                <div className="flex-1 min-w-[200px]">
                  <Dropdown
                    id="type"
                    value={selectedType}
                    options={typeOptions}
                    onChange={(e) => setSelectedType(e.value)}
                    placeholder={t('contract.filters.select_type')}
                    className="w-full"
                  />
                </div>
                
                <div className="flex-1 min-w-[200px]">
                  <Dropdown
                    id="status"
                    value={selectedStatus}
                    options={statusOptions}
                    onChange={(e) => setSelectedStatus(e.value)}
                    placeholder={t('contract.filters.select_status')}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="date_debut_min" className="block text-sm font-medium mb-2">
                    {t('contract.filters.start_date_from')}
                  </label>
                  <Calendar
                    id="date_debut_min"
                    value={dateDebutMin}
                    onChange={(e) => setDateDebutMin(e.value as Date)}
                    placeholder={t('contract.filters.select_date')}
                    className="w-full"
                    showIcon
                    dateFormat="dd/mm/yy"
                  />
                </div>
                
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="date_debut_max" className="block text-sm font-medium mb-2">
                    {t('contract.filters.start_date_to')}
                  </label>
                  <Calendar
                    id="date_debut_max"
                    value={dateDebutMax}
                    onChange={(e) => setDateDebutMax(e.value as Date)}
                    placeholder={t('contract.filters.select_date')}
                    className="w-full"
                    showIcon
                    dateFormat="dd/mm/yy"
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
          </div>

          {/* Loading indicator */}
          {isFetching && !isLoading && (
            <div className="text-center text-muted-foreground mb-2">
              <i className="pi pi-spin pi-spinner mr-2" />
              {t('common.updating')}
            </div>
          )}

          {/* Table */}
          <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
            <TablePagination
              value={contrats}
              columns={columns}
              loading={isLoading}
              rows={limit}
              first={(page - 1) * limit}
              totalRecords={totalCount}
              onPageChange={handlePageChange}
            />
          </div>
        </TabPanel>

        <TabPanel header={t('contract.tabs.expiration_tracking')} leftIcon="pi pi-calendar-times mr-2">
          <ContractExpirationTracker
            contracts={contrats}
            onContractClick={(contract) => navigate(`${contract.id}`)}
            onNotificationSent={(contractIds) => {
              console.log('Contract notifications sent for:', contractIds);
            }}
            showNotifications={true}
            autoRefresh={true}
            refreshInterval={30}
          />
        </TabPanel>
      </TabView>
    </div>
  );
};

export default ContractsPage;
