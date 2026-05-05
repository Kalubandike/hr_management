import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import TypeCongeDialog from '@/components/conges/TypeCongeDialog';
import { useTypesConges } from '@/hooks/useCongeApp';
import { useRBAC } from '@/hooks/useRBAC';
import { TypeConge } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';

const TypesCongesPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('conge', 'view');
  const canCreate = hasPermission('conge', 'create');
  const canUpdate = hasPermission('conge', 'update');
  const canDelete = hasPermission('conge', 'delete');
  
  // Dialog state
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedTypeConge, setSelectedTypeConge] = useState<TypeConge | null>(null);
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [reportAutoriseFilter, setReportAutoriseFilter] = useState<boolean | null>(null);
  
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
    if (reportAutoriseFilter !== null) params.report_autorise = reportAutoriseFilter;
    
    return params;
  }, [searchTerm, reportAutoriseFilter, ordering, page, limit]);
  
  // Data hooks
  const { 
    typesConges, 
    totalCount, 
    isLoading, 
    deleteTypeConge, 
    isDeleting,
    refetch 
  } = useTypesConges(apiFilters);

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description={t('errors.no_permission_view')} />
    );
  }

  // Options for dropdowns
  const reportOptions = [
    { label: t('conge.filters.all_report'), value: null },
    { label: t('conge.filters.report_allowed'), value: true },
    { label: t('conge.filters.report_not_allowed'), value: false },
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
  const columns: any[] = [
    {
      field: 'nom',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('nom')}>
          {t('conge.types.columns.name')}
          <i className={getSortIcon('nom')} />
        </div>
      ),
      sortable: false,
    },
    {
      field: 'code',
      header: t('conge.types.columns.code'),
      sortable: false,
    },
    {
      field: 'nb_jours_max_par_an',
      header: t('conge.types.columns.max_days'),
      sortable: false,
      body: (rowData: TypeConge) => `${rowData.nb_jours_max_par_an} ${t('conge.days')}`,
    },
    {
      field: 'niveaux_validation',
      header: t('conge.types.columns.validation_levels'),
      sortable: false,
      body: (rowData: TypeConge) => rowData.niveaux_validation,
    },
    {
      field: 'report_autorise',
      header: t('conge.types.columns.report_allowed'),
      sortable: false,
      body: (rowData: TypeConge) => (
        <Tag
          value={rowData.report_autorise ? t('common.yes') : t('common.no')}
          severity={rowData.report_autorise ? 'success' : 'danger'}
        />
      ),
    },
    {
      field: 'couleur',
      header: t('conge.types.columns.color'),
      sortable: false,
      body: (rowData: TypeConge) => (
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded border border-gray-300"
            style={{ backgroundColor: rowData.couleur }}
          />
          <span className="text-sm text-muted-foreground">{rowData.couleur}</span>
        </div>
      ),
    },
    {
      field: 'created_at',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('created_at')}>
          {t('common.created_at')}
          <i className={getSortIcon('created_at')} />
        </div>
      ),
      sortable: false,
      body: (rowData: TypeConge) => formatDate(rowData.created_at),
    },
    {
      header: t('common.actions'),
      body: (rowData: TypeConge) => (
        <div className="flex gap-2">
          {canUpdate && (
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip={t('actions.edit')}
              onClick={() => handleEdit(rowData)}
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

  const handleEdit = (typeConge: TypeConge) => {
    setSelectedTypeConge(typeConge);
    setDialogVisible(true);
  };

  const handleCreate = () => {
    setSelectedTypeConge(null);
    setDialogVisible(true);
  };

  const handleDialogHide = () => {
    setDialogVisible(false);
    setSelectedTypeConge(null);
  };

  const handleDialogSave = () => {
    refetch();
  };

  const confirmDelete = (typeConge: TypeConge) => {
    confirmDialog({
      message: t('conge.types.confirm_delete', { name: typeConge.nom }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteTypeConge(typeConge.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setReportAutoriseFilter(null);
    setOrdering('-created_at');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const activeTypes = typesConges;
    const inactiveTypes: any[] = [];
    const withReport = typesConges.filter(t => t.report_autorise);
    
    return [
      {
        title: t('conge.types.stats.total'),
        value: totalCount,
        icon: 'pi pi-list',
        color: 'bg-blue-500',
      },
      {
        title: t('conge.types.stats.active'),
        value: activeTypes.length,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: t('conge.types.stats.inactive'),
        value: inactiveTypes.length,
        icon: 'pi pi-times-circle',
        color: 'bg-red-500',
      },
      {
        title: t('conge.types.stats.with_report'),
        value: withReport.length,
        icon: 'pi pi-calendar-plus',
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
          <h1 className="text-2xl font-bold text-foreground">{t('conge.types.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('conge.types.description')}
          </p>
        </div>
        {canCreate && (
          <Button
            label={t('conge.types.new_type')}
            icon="pi pi-plus"
            onClick={handleCreate}
          />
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
              <IconField iconPosition="left" className="w-full">
                <InputIcon className="pi pi-search" />
                <InputText
                  id="search"
                  placeholder={t('conge.types.filters.search_placeholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </IconField>
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="report"
                value={reportAutoriseFilter}
                options={reportOptions}
                onChange={(e) => setReportAutoriseFilter(e.value)}
                placeholder={t('conge.types.filters.select_report')}
                className="w-full"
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

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={typesConges}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Dialog */}
      <TypeCongeDialog
        visible={dialogVisible}
        onHide={handleDialogHide}
        typeConge={selectedTypeConge}
        onSave={handleDialogSave}
      />
    </div>
  );
};

export default TypesCongesPage;
