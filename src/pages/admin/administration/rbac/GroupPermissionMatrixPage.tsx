import React, { useState, useEffect, useMemo } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { useGroups, usePermissions, useGroupPermissions } from '@/hooks/useUserApp';
import { Group, Permission, GroupPermission } from '@/types/user_app';
import { UserManagementApiService } from '@/services/UserManagementApiService';
import { setToastAction } from '@/store/actions/appActions';

interface PermissionMatrixRow {
  permission: Permission;
  granted: boolean;
  groupPermissionId?: number;
}

const GroupPermissionMatrixPage: React.FC = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { groups } = useGroups({ no_pagination: true });
  const { permissions } = usePermissions({ no_pagination: true });
  const { groupPermissions, refetch } = useGroupPermissions(undefined, { no_pagination: true, expand: 'group,permission' });
  
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [matrixData, setMatrixData] = useState<PermissionMatrixRow[]>([]);
  const [changes, setChanges] = useState<Map<number, boolean>>(new Map());

  const groupOptions = groups.map((group: Group) => ({
    label: `${group.code} - ${group.name}`,
    value: group,
  }));

  // Bulk update mutation using React Query
  const bulkUpdateMutation = useMutation({
    mutationFn: (data: { groupId: number; permissions: Array<{ permission_id: number; granted: boolean }> }) =>
      UserManagementApiService.bulkUpdateGroupPermissions(data.groupId, data.permissions),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-permissions'] });
      refetch();
      setChanges(new Map());
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Permissions mises à jour avec succès',
        life: 3000,
      }));
    },
    onError: (error: Error) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la mise à jour des permissions',
        life: 3000,
      }));
    },
  });

  // Get existing group permissions for the selected group
  const existingGroupPermissions = useMemo(() => {
    if (!selectedGroup) return [];
    return groupPermissions.filter((gp: GroupPermission) => gp.group_id === selectedGroup.id);
  }, [selectedGroup, groupPermissions]);

  // Filter permissions to show only those NOT already granted to the selected group
  const availablePermissions = useMemo(() => {
    if (!selectedGroup) return permissions;
    
    const grantedPermissionIds = existingGroupPermissions
      .filter((gp: GroupPermission) => gp.granted)
      .map((gp: GroupPermission) => gp.permission_id);
    
    return permissions.filter((p: Permission) => !grantedPermissionIds.includes(p.id));
  }, [selectedGroup, permissions, existingGroupPermissions]);

  // Load matrix data when group is selected
  useEffect(() => {
    const loadMatrixData = () => {
      if (!selectedGroup) {
        setMatrixData([]);
        return;
      }

      // Show only available (not yet granted) permissions
      const matrix: PermissionMatrixRow[] = availablePermissions.map((permission: Permission) => {
        const groupPermission = existingGroupPermissions.find(
          (gp: GroupPermission) => gp.permission_id === permission.id
        );

        return {
          permission,
          granted: false, // Default to false for new assignments
          groupPermissionId: groupPermission?.id,
        };
      });

      setMatrixData(matrix);
      setChanges(new Map());
    };

    loadMatrixData();
  }, [selectedGroup, availablePermissions, existingGroupPermissions]);

  const handlePermissionToggle = (permissionId: number, granted: boolean) => {
    setMatrixData(prev => 
      prev.map(row => 
        row.permission.id === permissionId 
          ? { ...row, granted }
          : row
      )
    );

    // Track changes
    const newChanges = new Map(changes);
    newChanges.set(permissionId, granted);
    setChanges(newChanges);
  };

  const handleSave = async () => {
    if (!selectedGroup || changes.size === 0) return;

    const permissionUpdates = Array.from(changes.entries()).map(([permissionId, granted]) => ({
      permission_id: permissionId,
      granted,
    }));

    bulkUpdateMutation.mutate({
      groupId: selectedGroup.id,
      permissions: permissionUpdates,
    });
    navigate('/administration/rbac/permissions-management/');
  };

  const handleCancel = () => {
    // Reset to original state
    if (selectedGroup) {
      const matrix: PermissionMatrixRow[] = availablePermissions.map((permission: Permission) => {
        const groupPermission = existingGroupPermissions.find(
          (gp: GroupPermission) => gp.permission_id === permission.id
        );

        return {
          permission,
          granted: false,
          groupPermissionId: groupPermission?.id,
        };
      });

      setMatrixData(matrix);
      setChanges(new Map());
    }
  };

  // Group permissions by resource for better organization
  const groupedPermissions = matrixData.reduce((acc, row) => {
    const resource = row.permission.resource;
    if (!acc[resource]) {
      acc[resource] = [];
    }
    acc[resource].push(row);
    return acc;
  }, {} as Record<string, PermissionMatrixRow[]>);

  const permissionBodyTemplate = (rowData: PermissionMatrixRow) => (
    <div>
      <div className="font-medium">{rowData.permission.name}</div>
      <small className="text-muted-foreground">
        {rowData.permission.codename}
      </small>
    </div>
  );

  const actionBodyTemplate = (rowData: PermissionMatrixRow) => {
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

  const grantedBodyTemplate = (rowData: PermissionMatrixRow) => (
    <div className="flex justify-center">
      <Checkbox
        checked={rowData.granted}
        onChange={(e) => handlePermissionToggle(rowData.permission.id, e.checked || false)}
        disabled={!selectedGroup}
      />
    </div>
  );

  const statusBodyTemplate = (rowData: PermissionMatrixRow) => {
    const hasChanges = changes.has(rowData.permission.id);

    if (hasChanges) {
      return (
        <Tag 
          value="Modifié" 
          severity="warning"
          className="text-xs"
        />
      );
    }

    return (
      <Tag
        value="Disponible"
        severity="info"
        className="text-xs"
      />
    );
  };

  const columns = [
    {
      field: 'permission',
      header: 'Permission',
      body: permissionBodyTemplate,
      style: { width: '30%' }
    },
    {
      field: 'action',
      header: 'Action',
      body: actionBodyTemplate,
      style: { width: '15%' }
    },
    {
      field: 'granted',
      header: 'Accorder',
      body: grantedBodyTemplate,
      style: { width: '15%' }
    },
    {
      field: 'status',
      header: 'Statut',
      body: statusBodyTemplate,
      style: { width: '15%' }
    },
  ];

  const handleBack = () => {
    navigate('/administration/rbac/permissions-management/');
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Matrice des Permissions de Groupe</h1>
        <p className="text-muted-foreground mt-1">
          Assignez des permissions disponibles aux groupes RBAC
        </p>
      </div><Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={handleBack}
          />
      </div>

      {/* Group Selection */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label htmlFor="group" className="block text-sm font-medium mb-2">
              Sélectionner un groupe
            </label>
            <Dropdown
              id="group"
              value={selectedGroup}
              options={groupOptions}
              onChange={(e) => setSelectedGroup(e.value)}
              placeholder="Choisir un groupe"
              className="w-full"
              filter
            />
          </div>
          
          {selectedGroup && (
            <div className="text-sm text-muted-foreground">
              <div><strong>Code:</strong> {selectedGroup.code}</div>
              <div><strong>Nom:</strong> {selectedGroup.name}</div>
              <div><strong>Statut:</strong> {selectedGroup.is_active ? 'Actif' : 'Inactif'}</div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      {selectedGroup && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{matrixData.length}</div>
            <div className="text-sm text-blue-800">Permissions Disponibles</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center border border-green-200">
            <div className="text-2xl font-bold text-green-600">
              {existingGroupPermissions.filter((gp: GroupPermission) => gp.granted).length}
            </div>
            <div className="text-sm text-green-800">Déjà Accordées</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center border border-purple-200">
            <div className="text-2xl font-bold text-purple-600">
              {matrixData.filter(row => row.granted).length}
            </div>
            <div className="text-sm text-purple-800">À Accorder</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg text-center border border-orange-200">
            <div className="text-2xl font-bold text-orange-600">{changes.size}</div>
            <div className="text-sm text-orange-800">Modifications</div>
          </div>
        </div>
      )}

      {/* Matrix Table */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        {selectedGroup ? (
          <div>
            {Object.keys(groupedPermissions).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
                  <div key={resource} className="border border-border rounded-lg">
                    <div className="bg-card p-3 border-b border-border">
                      <h3 className="font-semibold text-lg capitalize text-card-foreground">
                        {resource}
                        <span className="ml-2 text-sm text-card-foreground/80">
                          ({resourcePermissions.length} permissions disponibles)
                        </span>
                      </h3>
                    </div>
                    <DataTable
                      value={resourcePermissions}
                      size="small"
                      stripedRows
                    >
                      {columns.map((col, index) => (
                        <Column key={index} {...col} />
                      ))}
                    </DataTable>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-12 text-muted-foreground/90">
                <div className="text-center">
                  <i className="pi pi-check-circle text-4xl text-green-500 mb-3"></i>
                  <p>Toutes les permissions sont déjà accordées à ce groupe</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-12 text-muted-foreground/90">
            Sélectionnez un groupe pour voir les permissions disponibles
          </div>
        )}
      </div>

      {/* Actions */}
      {selectedGroup && matrixData.length > 0 && (
        <div className="flex justify-between items-center bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="text-sm text-gray-600">
            {changes.size > 0 && (
              <span className="text-orange-600">
                {changes.size} modification(s) en attente
              </span>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button
              label="Annuler"
              severity="secondary"
              onClick={handleCancel}
              disabled={bulkUpdateMutation.isPending || changes.size === 0}
            />
            <Button
              label="Sauvegarder"
              onClick={handleSave}
              loading={bulkUpdateMutation.isPending}
              disabled={changes.size === 0}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupPermissionMatrixPage;
