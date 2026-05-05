import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import TablePagination from '@/components/TablePagination';
import GroupPermissionDialog from '@/components/rbac/GroupPermissionDialog';
import { useGroupPermissions, useGroups, usePermissions } from '@/hooks/useUserApp';
import { GroupPermission, Permission } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { groupPermissionService } from '@/services/userAppService';

const GroupPermissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [grantedFilter, setGrantedFilter] = useState<boolean | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  
  // Backend pagination state
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');

  // Calculate skip for backend pagination
  const skip = (page - 1) * limit;

  // Use backend pagination with expand to avoid N+1 queries
  const { groupPermissions, totalCount, isFetching, revokePermissionFromGroup, isRevoking } = useGroupPermissions(undefined, {
    skip,
    limit,
    search: searchTerm,
    ordering,
    expand: 'group,permission',
  });
  
  const { groups } = useGroups({ no_pagination: true });
  const { permissions } = usePermissions({ no_pagination: true });

  // Create mutation for adding group permissions
  const createMutation = useMutation({
    mutationFn: (data: { group_id: number; permission_id: number; granted: boolean }) =>
      groupPermissionService.create({
        group_id: data.group_id,
        permission_id: data.permission_id,
        granted: data.granted,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-permissions'] });
      setShowDialog(false);
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Permission ajoutée au groupe avec succès',
        life: 3000,
      }));
    },
    onError: (error: Error) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'ajout de la permission',
        life: 3000,
      }));
    },
  });

  // Get unique resources for filter
  const resources = [...new Set(permissions.map((p: Permission) => p.resource))].map((resource: string) => ({
    label: resource.charAt(0).toUpperCase() + resource.slice(1),
    value: resource
  }));

  // Apply client-side filters for group, resource, and granted (backend doesn't support these yet)
  const filteredGroupPermissions = groupPermissions.filter(groupPermission => {
    const permission = permissions.find(p => p.id === groupPermission.permission_id);
    
    const matchesGroup = selectedGroup === null || groupPermission.group_id === selectedGroup;
    const matchesResource = selectedResource === null || permission?.resource === selectedResource;
    const matchesGranted = grantedFilter === null || groupPermission.granted === grantedFilter;
    
    return matchesGroup && matchesResource && matchesGranted;
  });

  // Filter options
  const groupOptions = [
    { label: 'Tous les groupes', value: null },
    ...groups.map(group => ({
      label: `${group.code} - ${group.name}`,
      value: group.id
    }))
  ];

  const resourceOptions = [
    { label: 'Toutes les ressources', value: null },
    ...resources
  ];

  const grantedFilterOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Accordées', value: true },
    { label: 'Refusées', value: false }
  ];

  const columns = [
    {
      field: 'group',
      header: 'Groupe',
      sortable: true,
      body: (rowData: GroupPermission) => {
        const group = rowData.group;
        if (!group) return '-';
        
        return (
          <div>
            <div className="font-medium">{group.code}</div>
            <small className="text-muted-foreground">{group.name}</small>
          </div>
        );
      },
    },
    {
      field: 'permission',
      header: 'Permission',
      sortable: true,
      body: (rowData: GroupPermission) => {
        const permission = rowData.permission;
        if (!permission) return '-';
        
        return (
          <div>
            <div className="font-medium">{permission.name}</div>
            <small className="text-muted-foreground">
              {permission.resource}.{permission.action}
            </small>
          </div>
        );
      },
    },
    {
      field: 'resource',
      header: 'Ressource',
      sortable: true,
      body: (rowData: GroupPermission) => {
        const permission = rowData.permission;
        return permission ? (
          <Tag 
            value={permission.resource} 
            severity="info"
            className="text-xs"
          />
        ) : '-';
      },
    },
    {
      field: 'action',
      header: 'Action',
      sortable: true,
      body: (rowData: GroupPermission) => {
        const permission = rowData.permission;
        if (!permission) return '-';
        
        const getSeverity = (action: string) => {
          switch (action) {
            case 'CREATE': return 'success';
            case 'READ': return 'info';
            case 'UPDATE': return 'warning';
            case 'DELETE': return 'danger';
            default: return 'secondary';
          }
        };
        
        return (
          <Tag 
            value={permission.action} 
            severity={getSeverity(permission.action)}
            className="text-xs"
          />
        );
      },
    },
    {
      field: 'granted',
      header: 'Statut',
      sortable: true,
      body: (rowData: GroupPermission) => (
        <Tag
          value={rowData.granted ? 'Accordée' : 'Refusée'}
          severity={rowData.granted ? 'success' : 'danger'}
        />
      ),
    },
    {
      field: 'created_at',
      header: 'Date de création',
      sortable: true,
      body: (rowData: GroupPermission) => formatDate(rowData.created_at),
    },
    {
      header: 'Actions',
      body: (rowData: GroupPermission) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            tooltip="Révoquer"
            onClick={() => confirmRevoke(rowData)}
            loading={isRevoking}
          />
        </div>
      ),
    },
  ];

  const handleShowMatrix = () => {
    navigate('group-permission-matrix');
  };

  const handlePageChange = (event: { page: number; first: number; rows: number }) => {
    setPage(event.page + 1); // PrimeReact uses 0-based page index
  };

  const handleCreatePermission = (data: { group_id: number; permission_id: number; granted: boolean }) => {
    createMutation.mutate(data);
  };

  const confirmRevoke = (groupPermission: GroupPermission) => {
    const group = groupPermission.group;
    const permission = groupPermission.permission;
    
    confirmDialog({
      message: `Êtes-vous sûr de vouloir révoquer la permission "${permission?.name}" du groupe "${group?.code}" ?`,
      header: 'Confirmation de révocation',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => revokePermissionFromGroup(groupPermission.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedGroup(null);
    setSelectedResource(null);
    setGrantedFilter(null);
    setPage(1);
    setOrdering('');
  };

  return (
    <div className="pt-2 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Permissions des Groupes</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les permissions accordées aux groupes RBAC
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label="Ajouter"
            icon="pi pi-plus"
            onClick={() => setShowDialog(true)}
          />
          <Button
            label="Matrice des Permissions"
            icon="pi pi-table"
            severity="info"
            onClick={handleShowMatrix}
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Permissions</p>
              <p className="text-2xl font-bold">{groupPermissions.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-shield text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Permissions Accordées</p>
              <p className="text-2xl font-bold text-green-600">
                {groupPermissions.filter(gp => gp.granted).length}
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
              <p className="text-sm text-muted-foreground">Permissions Refusées</p>
              <p className="text-2xl font-bold text-red-600">
                {groupPermissions.filter(gp => !gp.granted).length}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <i className="pi pi-times-circle text-red-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ressources Couvertes</p>
              <p className="text-2xl font-bold text-purple-600">
                {new Set(groupPermissions.map(gp => {
                  const permission = permissions.find(p => p.id === gp.permission_id);
                  return permission?.resource;
                }).filter(Boolean)).size}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-database text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <IconField iconPosition="left">
              <InputIcon className="pi pi-search" />
              <InputText
                placeholder="Rechercher"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          
          <div>
            <Dropdown
              value={selectedGroup}
              options={groupOptions}
              onChange={(e) => setSelectedGroup(e.value)}
              placeholder="Filtrer par groupe"
              className="w-full"
              filter
              showClear
            />
          </div>
          
          <div>
            <Dropdown
              value={selectedResource}
              options={resourceOptions}
              onChange={(e) => setSelectedResource(e.value)}
              placeholder="Filtrer par ressource"
              className="w-full"
              showClear
            />
          </div>
          
          <div>
            <Dropdown
              value={grantedFilter}
              options={grantedFilterOptions}
              onChange={(e) => setGrantedFilter(e.value)}
              placeholder="Filtrer par statut"
              className="w-full"
            />
          </div>
          
          <div>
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
          value={filteredGroupPermissions}
          columns={columns}
          loading={isFetching}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Matrix Dialog */}
      <GroupPermissionDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        onSave={handleCreatePermission}
        existingPermissions={groupPermissions.map(gp => ({
          group_id: gp.group_id,
          permission_id: gp.permission_id,
        }))}
      />
    </div>
  );
};

export default GroupPermissionsPage;