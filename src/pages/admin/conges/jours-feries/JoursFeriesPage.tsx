import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { Calendar } from 'primereact/calendar';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import JourFerieDialog from '@/components/conges/JourFerieDialog';
import ImportJoursFeriesDialog from '@/components/conges/ImportJoursFeriesDialog';
import { useJoursFeries } from '@/hooks/useCongeApp';
import { useRBAC } from '@/hooks/useRBAC';
import { JourFerie } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';

const JoursFeriesPage: React.FC = () => {
  const { t } = useTranslation();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('conge', 'view');
  const canCreate = hasPermission('conge', 'create');
  const canUpdate = hasPermission('conge', 'update');
  const canDelete = hasPermission('conge', 'delete');
  
  // Dialog state
  const [dialogVisible, setDialogVisible] = useState(false);
  const [importDialogVisible, setImportDialogVisible] = useState(false);
  const [selectedJourFerie, setSelectedJourFerie] = useState<JourFerie | null>(null);
  
  // Filters state
  const [paysFilter, setPaysFilter] = useState<string>('');
  const [anneeFilter, setAnneeFilter] = useState<number>(new Date().getFullYear());
  const [recurrentFilter, setRecurrentFilter] = useState<boolean | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('date');

  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
    };
    
    if (paysFilter) params.pays = paysFilter;
    if (anneeFilter) params.annee = anneeFilter;
    if (recurrentFilter !== null) params.recurrent = recurrentFilter;
    
    return params;
  }, [paysFilter, anneeFilter, recurrentFilter, ordering, page, limit]);
  
  // Data hooks
  const { 
    joursFeries, 
    totalCount, 
    isLoading, 
    deleteJourFerie, 
    isDeleting,
    refetch 
  } = useJoursFeries(apiFilters);

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description={t('errors.no_permission_view')} />
    );
  }

  // Options for dropdowns
  const recurrentOptions = [
    { label: t('conge.jours_feries.filters.all_recurrent'), value: null },
    { label: t('conge.jours_feries.filters.recurrent'), value: true },
    { label: t('conge.jours_feries.filters.non_recurrent'), value: false },
  ];

  // Generate year options (current year ± 5 years)
  const yearOptions = Array.from({ length: 11 }, (_, i) => {
    const year = new Date().getFullYear() - 5 + i;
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

  // Table columns with ordering support
  const columns: any[] = [
    {
      field: 'date',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('date')}>
          {t('conge.jours_feries.columns.date')}
          <i className={getSortIcon('date')} />
        </div>
      ),
      sortable: false,
      body: (rowData: JourFerie) => formatDate(rowData.date),
    },
    {
      field: 'nom',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('nom')}>
          {t('conge.jours_feries.columns.name')}
          <i className={getSortIcon('nom')} />
        </div>
      ),
      sortable: false,
    },
    {
      field: 'pays',
      header: t('conge.jours_feries.columns.country'),
      sortable: false,
    },
    {
      field: 'recurrent',
      header: t('conge.jours_feries.columns.recurrent'),
      sortable: false,
      body: (rowData: JourFerie) => (
        <Tag
          value={rowData.recurrent ? t('common.yes') : t('common.no')}
          severity={rowData.recurrent ? 'success' : 'info'}
        />
      ),
    },
    {
      field: 'description',
      header: t('conge.jours_feries.columns.description'),
      sortable: false,
      body: (rowData: JourFerie) => (
        <span className="text-sm text-muted-foreground">
          {rowData.description || '-'}
        </span>
      ),
    },
    {
      header: t('common.actions'),
      body: (rowData: JourFerie) => (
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

  const handleEdit = (jourFerie: JourFerie) => {
    setSelectedJourFerie(jourFerie);
    setDialogVisible(true);
  };

  const handleCreate = () => {
    setSelectedJourFerie(null);
    setDialogVisible(true);
  };

  const handleDialogHide = () => {
    setDialogVisible(false);
    setSelectedJourFerie(null);
  };

  const handleDialogSave = () => {
    refetch();
  };

  const handleImportDialogHide = () => {
    setImportDialogVisible(false);
  };

  const handleImportDialogSave = () => {
    refetch();
  };

  const confirmDelete = (jourFerie: JourFerie) => {
    confirmDialog({
      message: t('conge.jours_feries.confirm_delete', { name: jourFerie.nom }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteJourFerie(jourFerie.id),
    });
  };

  const clearFilters = () => {
    setPaysFilter('');
    setAnneeFilter(new Date().getFullYear());
    setRecurrentFilter(null);
    setOrdering('date');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const recurrentCount = joursFeries.filter(j => j.recurrent).length;
    const nonRecurrentCount = joursFeries.filter(j => !j.recurrent).length;
    const uniqueCountries = new Set(joursFeries.map(j => j.pays)).size;
    
    return [
      {
        title: t('conge.jours_feries.stats.total'),
        value: totalCount,
        icon: 'pi pi-calendar',
        color: 'bg-blue-500',
      },
      {
        title: t('conge.jours_feries.stats.recurrent'),
        value: recurrentCount,
        icon: 'pi pi-refresh',
        color: 'bg-green-500',
      },
      {
        title: t('conge.jours_feries.stats.non_recurrent'),
        value: nonRecurrentCount,
        icon: 'pi pi-calendar-times',
        color: 'bg-orange-500',
      },
      {
        title: t('conge.jours_feries.stats.countries'),
        value: uniqueCountries,
        icon: 'pi pi-globe',
        color: 'bg-purple-500',
      },
    ];
  };

  // Handle pagination
  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
    setLimit(event.rows);
  };

  // Calendar view data
  const calendarEvents = useMemo(() => {
    return joursFeries.map(jf => ({
      date: new Date(jf.date),
      title: jf.nom,
      country: jf.pays,
    }));
  }, [joursFeries]);

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('conge.jours_feries.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('conge.jours_feries.description')}
          </p>
        </div>
        <div className="flex gap-2">
          {canCreate && (
            <>
              <Button
                label={t('conge.jours_feries.bulk_import')}
                icon="pi pi-upload"
                severity="secondary"
                onClick={() => setImportDialogVisible(true)}
              />
              <Button
                label={t('conge.jours_feries.new_jour_ferie')}
                icon="pi pi-plus"
                onClick={handleCreate}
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
              <label htmlFor="pays" className="block text-sm font-medium mb-2">
                {t('conge.jours_feries.filters.country')}
              </label>
              <InputText
                id="pays"
                placeholder={t('conge.jours_feries.filters.country_placeholder')}
                value={paysFilter}
                onChange={(e) => setPaysFilter(e.target.value)}
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="annee" className="block text-sm font-medium mb-2">
                {t('conge.jours_feries.filters.year')}
              </label>
              <Dropdown
                id="annee"
                value={anneeFilter}
                options={yearOptions}
                onChange={(e) => setAnneeFilter(e.value)}
                placeholder={t('conge.jours_feries.filters.select_year')}
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="recurrent" className="block text-sm font-medium mb-2">
                {t('conge.jours_feries.filters.recurrent')}
              </label>
              <Dropdown
                id="recurrent"
                value={recurrentFilter}
                options={recurrentOptions}
                onChange={(e) => setRecurrentFilter(e.value)}
                placeholder={t('conge.jours_feries.filters.select_recurrent')}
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

      {/* Calendar Visual */}
      <Card className="shadow-sm">
        <h3 className="text-lg font-semibold mb-4">{t('conge.jours_feries.calendar_view')}</h3>
        <Calendar
          value={null}
          inline
          dateTemplate={(date) => {
            const dateStr = date.year + '-' + 
              String(date.month + 1).padStart(2, '0') + '-' + 
              String(date.day).padStart(2, '0');
            const holiday = joursFeries.find(jf => jf.date === dateStr);
            
            if (holiday) {
              return (
                <div className="relative">
                  <span className="font-bold text-red-600">{date.day}</span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500 rounded"></div>
                </div>
              );
            }
            return <span>{date.day}</span>;
          }}
        />
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">
            <i className="pi pi-info-circle mr-2" />
            {t('conge.jours_feries.calendar_legend')}
          </p>
        </div>
      </Card>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={joursFeries}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Dialogs */}
      <JourFerieDialog
        visible={dialogVisible}
        onHide={handleDialogHide}
        jourFerie={selectedJourFerie}
        onSave={handleDialogSave}
      />
      
      <ImportJoursFeriesDialog
        visible={importDialogVisible}
        onHide={handleImportDialogHide}
        onSave={handleImportDialogSave}
      />
    </div>
  );
};

export default JoursFeriesPage;
