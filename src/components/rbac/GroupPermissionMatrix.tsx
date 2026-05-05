import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { useGroups, usePermissions, useGroupPermissions } from '@/hooks/useUserApp';
import { Group, Permission } from '@/types/user_app';
import { UserManagementApiService } from '@/services/UserManagementApiService';

interface GroupPermissionMatrixProps {
  visible: boolean;
  onHide: () => void;
  onSave: () => void;
}

interface PermissionMatrixRow {
  permission: Permission;
  granted: boolean;
  groupPermissionId?: number;
}

const GroupPermissionMatrix: React.FC<GroupPermissionMatrixProps> = ({
  visible,
  onHide,
  onSave,
}) => {
  const { groups } = useGroups();
  const { permissions } = usePermissions();
  const { groupPermissions, refetch } = useGroupPermissions();
  
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [matrixData, setMatrixData] = useState<PermissionMatrixRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState<Map<number, boolean>>(new Map());

  const groupOptions = groups.map((group: Group) => ({
    label: `${group.code} - ${group.name}`,
    value: group,
  }));

  // Load matrix data when group is selected
  useEffect(() => {
    const loadMatrixData = () => {
      if (!selectedGroup) {
        setMatrixData([]);
        return;
      }

      const matrix: PermissionMatrixRow[] = permissions.map((permission: Permission) => {
        const groupPermission = groupPermissions.find(
          (gp) => (gp.group as any) === selectedGroup.id && (gp.permission as any) === permission.id
        );

        return {
          permission,
          granted: groupPermission?.granted || false,
          groupPermissionId: groupPermission?.id,
        };
      });

      setMatrixData(matrix);
      setChanges(new Map());
    };

    loadMatrixData();
  }, [selectedGroup, groupPermissions, permissions]);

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

    setSaving(true);
    try {
      const permissionUpdates = Array.from(changes.entries()).map(([permissionId, granted]) => ({
        permission_id: permissionId,
        granted,
      }));

      await UserManagementApiService.bulkUpdateGroupPermissions(
        selectedGroup.id,
        permissionUpdates
      );

      await refetch();
      setChanges(new Map());
      onSave();
    } catch (error) {
      console.error('Error saving permissions:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original state by reloading matrix data
    if (selectedGroup) {
      const matrix: PermissionMatrixRow[] = permissions.map((permission: Permission) => {
        const groupPermission = groupPermissions.find(
          (gp) => (gp.group as any) === selectedGroup.id && (gp.permission as any) === permission.id
        );

        return {
          permission,
          granted: groupPermission?.granted || false,
          groupPermissionId: groupPermission?.id,
        };
      });

      setMatrixData(matrix);
      setChanges(new Map());
    }
    onHide();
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
        value={rowData.granted ? 'Accordée' : 'Refusée'}
        severity={rowData.granted ? 'success' : 'danger'}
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
      header: 'Accordée',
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

  return (
    <Dialog
      visible={visible}
      onHide={handleCancel}
      header="Matrice des Permissions de Groupe"
      style={{ width: '70vw', height: '80vh' }}
      modal
      maximizable
    >
      <div className="space-y-4 h-full flex flex-col">
        {/* Group Selection */}
        <div className="flex items-center gap-4 p-4 bg-background rounded-lg">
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

        {/* Statistics */}
        {selectedGroup && (
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{matrixData.length}</div>
              <div className="text-sm text-blue-800">Total Permissions</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">
                {matrixData.filter(row => row.granted).length}
              </div>
              <div className="text-sm text-green-800">Accordées</div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-red-600">
                {matrixData.filter(row => !row.granted).length}
              </div>
              <div className="text-sm text-red-800">Refusées</div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-600">{changes.size}</div>
              <div className="text-sm text-orange-800">Modifications</div>
            </div>
          </div>
        )}

        {/* Matrix Table */}
        <div className="flex-1 overflow-hidden">
          {selectedGroup ? (
            <div className="h-full">
              {Object.keys(groupedPermissions).length > 0 ? (
                <div className="space-y-4 h-full overflow-auto">
                  {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
                    <div key={resource} className="border border-border rounded-lg">
                      <div className="bg-card p-3 border-b border-border">
                        <h3 className="font-semibold text-lg capitalize text-card-foreground">
                          {resource}
                          <span className="ml-2 text-sm text-card-foreground/80">
                            ({resourcePermissions.length} permissions)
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
                <div className="flex items-center justify-center h-full text-muted-foreground/90">
                  Aucune permission trouvée pour ce groupe
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground/90">
              Sélectionnez un groupe pour voir la matrice des permissions
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t border-border">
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
              disabled={saving}
            />
            <Button
              label="Sauvegarder"
              onClick={handleSave}
              loading={saving}
              disabled={!selectedGroup || changes.size === 0}
            />
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default GroupPermissionMatrix;