import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { useTranslation } from 'react-i18next';
import TablePagination from '@/components/TablePagination';
import PermissionDialog from '@/components/rbac/PermissionDialog';
import { usePermissions } from '@/hooks/useUserApp';
import { Permission } from '@/types/user_app';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

const PermissionsPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [resourceFilter, setResourceFilter] = useState<string | null>(null);
  const [actionFilter, setActionFilter] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);

  // Backend pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, resourceFilter, actionFilter]);

  // Build search query combining search term and action filter
  // Backend search supports searching across name, codename, and resource
  const searchQuery = searchTerm;

  // Use backend parameters for filtering, pagination, and sorting
  const { permissions, totalCount, isLoading, isFetching } = usePermissions({
    skip: (page - 1) * limit,
    limit,
    search: searchQuery,
    ordering,
    resource: resourceFilter || undefined,
    // Note: action filter is not supported by backend API yet
    // For now, we'll apply client-side filtering for action
  });

  // Apply client-side action filter only (backend doesn't support action filter yet)
  const filteredPermissions = actionFilter === null 
    ? permissions 
    : permissions.filter(permission => permission.action === actionFilter);
  
  const filteredTotalCount = actionFilter === null ? totalCount : filteredPermissions.length;

  // Load all permissions without pagination for resource filter options
  // This is needed for the dropdown to show all available resources
  const { permissions: allPermissions } = usePermissions({ no_pagination: true });

  // Get unique resources for filter from all permissions
  const resourceOptions = [
    { label: 'Toutes les ressources', value: null },
    ...Array.from(new Set(allPermissions.map(p => p.resource)))
      .sort()
      .map(resource => ({ label: resource, value: resource }))
  ];

  // Action filter options
  const actionOptions = [
    { label: 'Toutes les actions', value: null },
    { label: 'Créer', value: 'CREATE' },
    { label: 'Lire', value: 'READ' },
    { label: 'Modifier', value: 'UPDATE' },
    { label: 'Supprimer', value: 'DELETE' },
  ];

  // Action severity mapping for tags
  const getActionSeverity = (action: string) => {
    switch (action) {
      case 'CREATE': return 'success';
      case 'READ': return 'info';
      case 'UPDATE': return 'warning';
      case 'DELETE': return 'danger';
      default: return 'secondary';
    }
  };

  // Action label mapping
  const getActionLabel = (action: string) => {
    switch (action) {
      case 'CREATE': return 'Créer';
      case 'READ': return 'Lire';
      case 'UPDATE': return 'Modifier';
      case 'DELETE': return 'Supprimer';
      default: return action;
    }
  };

  const columns = [
    {
      field: 'name',
      header: 'Nom',
      sortable: true,
    },
    {
      field: 'resource',
      header: 'Ressource',
      sortable: true,
      body: (rowData: Permission) => (
        <Tag value={rowData.resource} severity="secondary" />
      ),
    },
    {
      field: 'action',
      header: 'Action',
      sortable: true,
      body: (rowData: Permission) => (
        <Tag 
          value={getActionLabel(rowData.action)} 
          severity={getActionSeverity(rowData.action)} 
        />
      ),
    },
    {
      field: 'codename',
      header: 'Nom de code',
      sortable: true,
      body: (rowData: Permission) => (
        <code className="text-sm bg-muted text-muted-foreground px-2 py-1 rounded">
          {rowData.codename}
        </code>
      ),
    },
    {
      field: 'description',
      header: 'Description',
      sortable: true,
      body: (rowData: Permission) => rowData.description || '-',
    },
    {
      header: 'Actions',
      body: (rowData: Permission) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            tooltip="Voir détails"
            onClick={() => handleView(rowData)}
          />
        </div>
      ),
    },
  ];

  const handlePageChange = (event: any) => {
    setPage(event.page + 1); // PrimeReact uses 0-based page index
    setLimit(event.rows);
  };

  const handleView = (permission: Permission) => {
    setSelectedPermission(permission);
    setShowDialog(true);
  };

  const handleDialogHide = () => {
    setShowDialog(false);
    setSelectedPermission(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setResourceFilter(null);
    setActionFilter(null);
    setPage(1);
    setOrdering('');
  };

  // Group permissions by resource for statistics (use all permissions)
  const permissionsByResource = allPermissions.reduce((acc, permission) => {
    acc[permission.resource] = (acc[permission.resource] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const permissionsByAction = allPermissions.reduce((acc, permission) => {
    acc[permission.action] = (acc[permission.action] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="pt-2 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestion des Permissions</h1>
          <p className="text-muted-foreground mt-1">
            Consultez les permissions disponibles dans le système RBAC
          </p>
        </div>
        {/* <div className="flex gap-2">
          <Button
            label="Actualiser"
            icon="pi pi-refresh"
            severity="secondary"
            onClick={() => window.location.reload()}
          />
        </div> */}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Permissions</p>
              <p className="text-2xl font-bold">{allPermissions.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-key text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ressources</p>
              <p className="text-2xl font-bold text-green-600">
                {Object.keys(permissionsByResource).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <i className="pi pi-sitemap text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Actions</p>
              <p className="text-2xl font-bold text-purple-600">
                {Object.keys(permissionsByAction).length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-cog text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Permissions Filtrées</p>
              <p className="text-2xl font-bold text-orange-600">
                {filteredPermissions.length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <i className="pi pi-filter text-orange-600 text-xl"></i>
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
                placeholder="Rechercher par nom, code ou ressource"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          
          <div>
            <Dropdown
              id="resource"
              value={resourceFilter}
              options={resourceOptions}
              onChange={(e) => setResourceFilter(e.value)}
              placeholder="Filtrer par ressource"
              className="w-full"
            />
          </div>
          
          <div>
            <Dropdown
              id="action"
              value={actionFilter}
              options={actionOptions}
              onChange={(e) => setActionFilter(e.value)}
              placeholder="Filtrer par action"
              className="w-full"
            />
          </div>
          
          <div className="flex items-end">
            <Button
              outlined
              label="Effacer"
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
          value={filteredPermissions}
          columns={columns}
          loading={isLoading || isFetching}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={filteredTotalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Dialog */}
      <PermissionDialog
        visible={showDialog}
        onHide={handleDialogHide}
        permission={selectedPermission}
        onSave={handleDialogHide}
      />
    </div>
  );
};

export default PermissionsPage;