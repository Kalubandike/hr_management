import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import TablePagination from '@/components/TablePagination';
import GroupDialog from '@/components/rbac/GroupDialog';
import { useGroups } from '@/hooks/useUserApp';
import { Group } from '@/types/user_app';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

const GroupsPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<boolean | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  
  // Backend pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');

  // Reset page to 1 when search term or status filter changes
  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter]);

  // Use backend parameters for filtering, pagination, and sorting
  // expand=users is not needed as user_count is already in the Group model
  const { groups, totalCount, isLoading, isFetching, deleteGroup, isDeleting } = useGroups({
    skip: (page - 1) * limit,
    limit,
    search: searchTerm,
    ordering,
    // Note: statusFilter (is_active) is not supported by backend API yet
    // For now, we'll keep client-side filtering for status
  });

  // Apply client-side status filter only (backend doesn't support is_active filter yet)
  const filteredGroups = statusFilter === null 
    ? groups 
    : groups.filter(group => group.is_active === statusFilter);
  
  const filteredTotalCount = statusFilter === null ? totalCount : filteredGroups.length;

  // Status filter options
  const statusFilterOptions = [
    { label: t('pages.groups.all_statuses'), value: null },
    { label: t('pages.groups.active'), value: true },
    { label: t('pages.groups.inactive'), value: false }
  ];

  const columns = [
    {
      field: 'code',
      header: t('common.code'),
      sortable: true,
    },
    {
      field: 'name',
      header: t('common.name'),
      sortable: true,
    },
    {
      field: 'description',
      header: t('common.description'),
      sortable: true,
      body: (rowData: Group) => rowData.description || '-',
    },
    {
      field: 'is_active',
      header: t('common.status'),
      sortable: true,
      body: (rowData: Group) => (
        <Tag
          value={rowData.is_active ? t('pages.groups.active') : t('pages.groups.inactive')}
          severity={rowData.is_active ? 'success' : 'danger'}
        />
      ),
    },
    {
      field: 'user_count',
      header: t('pages.groups.users'),
      sortable: true,
      body: (rowData: Group) => rowData.user_count || 0,
    },
    {
      field: 'permission_count',
      header: t('pages.groups.permissions'),
      sortable: true,
      body: (rowData: Group) => rowData.permission_count || 0,
    },
    {
      header: t('common.actions'),
      body: (rowData: Group) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            tooltip={t('pages.groups.edit')}
            onClick={() => handleEdit(rowData)}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            tooltip={t('pages.groups.delete')}
            onClick={() => confirmDelete(rowData)}
            loading={isDeleting}
            disabled={rowData.user_count > 0} // Prevent deletion if users are assigned
          />
        </div>
      ),
    },
  ];

  const handleSort = (event: any) => {
    const field = event.sortField;
    const order = event.sortOrder === 1 ? '' : '-'; // 1 = ascending, -1 = descending
    setOrdering(order + field);
  };

  const handlePageChange = (event: any) => {
    setPage(event.page + 1); // PrimeReact uses 0-based page index
    setLimit(event.rows);
  };

  const handleCreate = () => {
    setSelectedGroup(null);
    setShowDialog(true);
  };

  const handleEdit = (group: Group) => {
    setSelectedGroup(group);
    setShowDialog(true);
  };

  const confirmDelete = (group: Group) => {
    if (group.user_count > 0) {
      confirmDialog({
        message: t('pages.groups.cannot_delete', { name: group.name, count: group.user_count }),
        header: t('pages.groups.deletion_impossible'),
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: t('pages.groups.ok'),
        rejectClassName: 'hidden',
      });
      return;
    }

    confirmDialog({
      message: t('pages.groups.confirm_delete', { name: group.name }),
      header: t('pages.groups.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteGroup(group.id),
    });
  };

  const handleDialogHide = () => {
    setShowDialog(false);
    setSelectedGroup(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter(null);
    setPage(1);
    setOrdering('');
  };

  return (
    <div className="pt-2 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('pages.groups.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('pages.groups.description')}
          </p>
        </div>
        <Button
          label={t('pages.groups.new_group')}
          icon="pi pi-plus"
          onClick={handleCreate}
        />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.groups.total_groups')}</p>
              <p className="text-2xl font-bold">{totalCount}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-users text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.groups.active_groups')}</p>
              <p className="text-2xl font-bold text-green-600">
                {groups.filter(g => g.is_active).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <i className="pi pi-check-circle text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.groups.inactive_groups')}</p>
              <p className="text-2xl font-bold text-red-600">
                {groups.filter(g => !g.is_active).length}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <i className="pi pi-times-circle text-red-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          <div>
            <IconField iconPosition="left" className="w-full md:w-auto">
              <InputIcon className="pi pi-search" />
              <InputText
                id="search"
                placeholder={t('pages.groups.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          
          <div>
            <Dropdown
              id="status"
              value={statusFilter}
              options={statusFilterOptions}
              onChange={(e) => setStatusFilter(e.value)}
              placeholder={t('pages.groups.filter_by_status')}
              className="w-full"
            />
          </div>
          
          <div className="flex items-end">
            <Button
              outlined
              label={t('pages.groups.clear')}
              icon="pi pi-times"
              severity="secondary"
              onClick={clearFilters}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={filteredGroups}
          columns={columns}
          loading={isLoading || isFetching}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={filteredTotalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Dialog */}
      <GroupDialog
        visible={showDialog}
        onHide={handleDialogHide}
        group={selectedGroup}
        onSave={handleDialogHide}
      />
    </div>
  );
};

export default GroupsPage;