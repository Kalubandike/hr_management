import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { useQuery } from '@tanstack/react-query';
import { groupPermissionService, userGroupService } from '@/services/userAppService';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

interface UserEffectivePermissionsPanelProps {
  userId: number;
}

interface EffectivePermission {
  id: number;
  permission: {
    id: number;
    name: string;
    resource: string;
    action: string;
  };
  groups: Array<{
    id: number;
    code: string;
    name: string;
  }>;
  granted: boolean;
}

const UserEffectivePermissionsPanel: React.FC<UserEffectivePermissionsPanelProps> = ({ userId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState<string | null>(null);

  const { data: effectivePermissions, isLoading } = useQuery<EffectivePermission[]>({
    queryKey: ['userEffectivePermissions', userId],
    queryFn: async () => {
      const permissions = await userGroupService.getUserEffectivePermissions(userId);
      // Transform Permission[] to EffectivePermission[]
      return permissions.map((perm: any) => ({
        id: perm.id,
        permission: {
          id: perm.id,
          name: perm.name,
          resource: perm.resource,
          action: perm.action,
        },
        groups: perm.groups || [],
        granted: true,
      }));
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

  // Get unique resources for filter
  const resources = [...new Set((effectivePermissions || []).map((ep: EffectivePermission) => ep.permission.resource))].map((resource: string) => ({
    label: resource.charAt(0).toUpperCase() + resource.slice(1),
    value: resource,
  }));

  const resourceOptions = [
    { label: 'Toutes les ressources', value: null },
    ...resources,
  ];

  // Filter permissions
  const filteredPermissions = (effectivePermissions || []).filter((ep: EffectivePermission) => {
    const matchesSearch = 
      ep.permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ep.permission.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ep.permission.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ep.groups.some(g => g.name.toLowerCase().includes(searchTerm.toLowerCase()) || g.code.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesResource = !selectedResource || ep.permission.resource === selectedResource;
    
    return matchesSearch && matchesResource;
  });

  const permissionTemplate = (rowData: EffectivePermission) => {
    return (
      <div>
        <div className="font-medium">{rowData.permission.name}</div>
        <small className="text-muted-foreground">
          {rowData.permission.resource}.{rowData.permission.action}
        </small>
      </div>
    );
  };

  const resourceTemplate = (rowData: EffectivePermission) => {
    return (
      <Tag 
        value={rowData.permission.resource} 
        severity="info"
        className="text-xs"
      />
    );
  };

  const actionTemplate = (rowData: EffectivePermission) => {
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
        value={rowData.permission.action} 
        severity={getSeverity(rowData.permission.action)}
        className="text-xs"
      />
    );
  };

  const sourceTemplate = (rowData: EffectivePermission) => {
    return (
      <div className="flex flex-wrap gap-1">
        {rowData.groups.map(group => (
          <Tag 
            key={group.id}
            value={group.code}
            severity="secondary"
            className="text-xs"
            title={group.name}
          />
        ))}
      </div>
    );
  };

  const statusTemplate = (rowData: EffectivePermission) => {
    return (
      <Tag
        value={rowData.granted ? 'Accordée' : 'Refusée'}
        severity={rowData.granted ? 'success' : 'danger'}
      />
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedResource(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <i className="pi pi-spin pi-spinner text-2xl text-blue-500"></i>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Permissions</p>
              <p className="text-2xl font-bold">{effectivePermissions?.length || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-shield text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Accordées</p>
              <p className="text-2xl font-bold text-green-600">
                {(effectivePermissions || []).filter((ep: EffectivePermission) => ep.granted).length}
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
              <p className="text-sm text-muted-foreground">Refusées</p>
              <p className="text-2xl font-bold text-red-600">
                {(effectivePermissions || []).filter((ep: EffectivePermission) => !ep.granted).length}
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
              <p className="text-sm text-muted-foreground">Ressources</p>
              <p className="text-2xl font-bold text-purple-600">
                {new Set((effectivePermissions || []).map((ep: EffectivePermission) => ep.permission.resource)).size}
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              value={selectedResource}
              options={resourceOptions}
              onChange={(e) => setSelectedResource(e.value)}
              placeholder="Filtrer par ressource"
              className="w-full"
              showClear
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
        <DataTable
          value={filteredPermissions}
          emptyMessage="Aucune permission trouvée"
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
        >
          <Column
            field="permission.name"
            header="Permission"
            body={permissionTemplate}
            sortable
          />
          <Column
            field="permission.resource"
            header="Ressource"
            body={resourceTemplate}
            sortable
          />
          <Column
            field="permission.action"
            header="Action"
            body={actionTemplate}
            sortable
          />
          <Column
            header="Source (Groupes)"
            body={sourceTemplate}
          />
          <Column
            field="granted"
            header="Statut"
            body={statusTemplate}
            sortable
          />
        </DataTable>
      </div>
    </div>
  );
};

export default UserEffectivePermissionsPanel;
