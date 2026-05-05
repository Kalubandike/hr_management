import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useUsers, useUserGroups } from '@/hooks/useUserApp';
import { User, Permission, Group } from '@/types/user_app';
import { UserManagementApiService } from '@/services/UserManagementApiService';

interface UserPermissionViewProps {
  visible: boolean;
  onHide: () => void;
  userId?: number;
}

interface EffectivePermission extends Permission {
  source: 'direct' | 'group';
  source_name?: string;
  granted_by?: string;
}

const UserPermissionView: React.FC<UserPermissionViewProps> = ({
  visible,
  onHide,
  userId: initialUserId,
}) => {
  const { t } = useTranslation();
  const { users } = useUsers();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(initialUserId || null);

  const userOptions = users.map(user => ({
    label: user.email + (user.nom && user.prenom ? ` (${user.nom} ${user.prenom})` : ''),
    value: user.id,
    user: user,
  }));

  // Get selected user details
  const selectedUser = users.find(u => u.id === selectedUserId);

  // Get user's direct permissions
  const directPermissionsQuery = useQuery({
    queryKey: ['user-direct-permissions', selectedUserId],
    queryFn: () => UserManagementApiService.getUserPermissions(selectedUserId!),
    enabled: !!selectedUserId,
  });

  // Get user's effective permissions (including from groups)
  const effectivePermissionsQuery = useQuery({
    queryKey: ['user-effective-permissions', selectedUserId],
    queryFn: () => UserManagementApiService.getEffectivePermissions(selectedUserId!),
    enabled: !!selectedUserId,
  });

  // Get user's groups
  const { userGroups } = useUserGroups(selectedUserId);

  const directPermissions = directPermissionsQuery.data || [];
  const effectivePermissions = effectivePermissionsQuery.data || [];
  const userGroupsData = userGroups.filter(ug => ug.is_active);

  // Calculate permissions by source
  const permissionsBySource = React.useMemo(() => {
    const result: EffectivePermission[] = [];
    
    // Add direct permissions
    directPermissions.forEach(permission => {
      result.push({
        ...permission,
        source: 'direct',
        source_name: t('rbac.user_permission_view.source_direct_label'),
      });
    });

    // Add group permissions
    userGroupsData.forEach(userGroup => {
      if (userGroup.group) {
        // This would need to be implemented in the API to get group permissions
        // For now, we'll show effective permissions and mark non-direct ones as from groups
        effectivePermissions.forEach(permission => {
          const isDirect = directPermissions.some(dp => dp.id === permission.id);
          if (!isDirect && !result.some(r => r.id === permission.id)) {
            result.push({
              ...permission,
              source: 'group',
              source_name: userGroup.group?.name,
            });
          }
        });
      }
    });

    return result;
  }, [directPermissions, effectivePermissions, userGroupsData]);

  // Group permissions by resource
  const permissionsByResource = React.useMemo(() => {
    return permissionsBySource.reduce((acc, permission) => {
      const resource = permission.resource;
      if (!acc[resource]) {
        acc[resource] = [];
      }
      acc[resource].push(permission);
      return acc;
    }, {} as Record<string, EffectivePermission[]>);
  }, [permissionsBySource]);

  const permissionBodyTemplate = (rowData: EffectivePermission) => (
    <div>
      <div className="font-medium">{rowData.name}</div>
      <small className="text-muted-foreground">
        {rowData.codename}
      </small>
    </div>
  );

  const actionBodyTemplate = (rowData: EffectivePermission) => {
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
        value={rowData.action} 
        severity={getSeverity(rowData.action)}
        className="text-xs"
      />
    );
  };

  const sourceBodyTemplate = (rowData: EffectivePermission) => {
    const severity = rowData.source === 'direct' ? 'info' : 'success';
    const icon = rowData.source === 'direct' ? 'pi pi-user' : 'pi pi-users';
    
    return (
      <div className="flex items-center gap-2">
        <Tag 
          value={rowData.source === 'direct' ? t('rbac.user_permission_view.source_direct') : t('rbac.user_permission_view.source_group')}
          severity={severity}
          icon={icon}
          className="text-xs"
        />
        {rowData.source_name && (
          <small className="text-muted-foreground">
            {rowData.source_name}
          </small>
        )}
      </div>
    );
  };

  const columns = [
    {
      field: 'permission',
      header: t('rbac.user_permission_view.columns.permission'),
      body: permissionBodyTemplate,
      style: { width: '35%' }
    },
    {
      field: 'action',
      header: t('rbac.user_permission_view.columns.action'),
      body: actionBodyTemplate,
      style: { width: '15%' }
    },
    {
      field: 'source',
      header: t('rbac.user_permission_view.columns.source'),
      body: sourceBodyTemplate,
      style: { width: '30%' }
    },
  ];

  const renderUserInfo = () => {
    if (!selectedUser) return null;

    return (
      <Card className="mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-semibold text-sm text-gray-600 mb-1">{t('rbac.user_permission_view.user_label')}</h4>
            <p className="font-medium">{selectedUser.email}</p>
            {selectedUser.nom && selectedUser.prenom && (
              <p className="text-sm text-gray-600">{selectedUser.nom} {selectedUser.prenom}</p>
            )}
          </div>
          <div>
            <h4 className="font-semibold text-sm text-gray-600 mb-1">{t('rbac.user_permission_view.status_label')}</h4>
            <div className="flex gap-2">
              <Tag 
                value={selectedUser.is_active ? t('common.active') : t('common.inactive')} 
                severity={selectedUser.is_active ? 'success' : 'danger'}
                className="text-xs"
              />
              {selectedUser.is_staff && (
                <Tag value={t('rbac.staff')} severity="info" className="text-xs" />
              )}
              {selectedUser.is_superuser && (
                <Tag value={t('rbac.super_admin')} severity="warning" className="text-xs" />
              )}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-gray-600 mb-1">{t('rbac.user_permission_view.groups_label')}</h4>
            <p className="text-sm">{t('rbac.user_permission_view.groups_count', { count: userGroupsData.length })}</p>
            {userGroupsData.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {userGroupsData.slice(0, 3).map(ug => (
                  <Tag 
                    key={ug.id}
                    value={ug.group?.code || 'N/A'}
                    severity="secondary"
                    className="text-xs"
                  />
                ))}
                {userGroupsData.length > 3 && (
                  <Tag 
                    value={`+${userGroupsData.length - 3}`}
                    severity="secondary"
                    className="text-xs"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  const renderStatistics = () => {
    const totalPermissions = permissionsBySource.length;
    const directCount = permissionsBySource.filter(p => p.source === 'direct').length;
    const groupCount = permissionsBySource.filter(p => p.source === 'group').length;
    const resourceCount = Object.keys(permissionsByResource).length;

    return (
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">{totalPermissions}</div>
          <div className="text-sm text-blue-800">{t('rbac.user_permission_view.stats.total')}</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">{directCount}</div>
          <div className="text-sm text-green-800">{t('rbac.user_permission_view.stats.direct')}</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-purple-600">{groupCount}</div>
          <div className="text-sm text-purple-800">{t('rbac.user_permission_view.stats.via_groups')}</div>
        </div>
        <div className="bg-orange-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-orange-600">{resourceCount}</div>
          <div className="text-sm text-orange-800">{t('rbac.user_permission_view.stats.resources')}</div>
        </div>
      </div>
    );
  };

  const renderPermissionsTable = () => {
    if (Object.keys(permissionsByResource).length === 0) {
      return (
        <div className="flex items-center justify-center h-32 text-muted-foreground/90">
          {t('rbac.user_permission_view.no_permissions')}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {Object.entries(permissionsByResource).map(([resource, resourcePermissions]) => (
          <div key={resource} className="border rounded-lg">
            <div className="bg-gray-100 p-3 border-b">
              <h3 className="font-semibold text-lg capitalize">
                {resource}
                <span className="ml-2 text-sm text-gray-600">
                  ({t('rbac.user_permission_view.permissions_count', { count: resourcePermissions.length })})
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
    );
  };

  const renderGroupsTab = () => {
    if (userGroupsData.length === 0) {
      return (
        <div className="flex items-center justify-center h-32 text-muted-foreground/90">
          {t('rbac.user_permission_view.no_groups')}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {userGroupsData.map(userGroup => (
          <Card key={userGroup.id} className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-lg">
                  {userGroup.group?.name || t('rbac.user_permission_view.unknown_group')}
                </h4>
                <p className="text-sm text-gray-600 mb-2">
                  {t('rbac.permission_matrix.code_label')} {userGroup.group?.code || 'N/A'}
                </p>
                {userGroup.group?.description && (
                  <p className="text-sm text-gray-700 mb-2">
                    {userGroup.group.description}
                  </p>
                )}
                <div className="flex gap-2 text-xs text-muted-foreground/90">
                  <span>{t('rbac.user_permission_view.assigned_on')} {new Date(userGroup.assigned_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Tag 
                  value={userGroup.is_active ? t('common.active') : t('common.inactive')}
                  severity={userGroup.is_active ? 'success' : 'danger'}
                  className="text-xs"
                />
                <Tag 
                  value={userGroup.group?.is_active ? t('rbac.user_permission_view.group_active') : t('rbac.user_permission_view.group_inactive')}
                  severity={userGroup.group?.is_active ? 'info' : 'warning'}
                  className="text-xs"
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={t('rbac.user_permission_view.title')}
      style={{ width: '90vw', height: '80vh' }}
      modal
      maximizable
    >
      <div className="space-y-4 h-full flex flex-col">
        {/* User Selection */}
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex-1">
            <label htmlFor="user" className="block text-sm font-medium mb-2">
              {t('rbac.user_permission_view.select_user_label')}
            </label>
            <Dropdown
              id="user"
              value={selectedUserId}
              options={userOptions}
              onChange={(e) => setSelectedUserId(e.value)}
              placeholder={t('rbac.user_permission_view.select_user_placeholder')}
              className="w-full"
              filter
            />
          </div>
        </div>

        {/* User Info and Content */}
        {selectedUserId && (
          <div className="flex-1 overflow-hidden">
            {renderUserInfo()}
            {renderStatistics()}
            
            <TabView className="h-full">
              <TabPanel header={t('rbac.user_permission_view.tabs.effective_permissions')} leftIcon="pi pi-shield">
                <div className="h-full overflow-auto">
                  {effectivePermissionsQuery.isLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <i className="pi pi-spin pi-spinner text-2xl text-blue-500" />
                    </div>
                  ) : (
                    renderPermissionsTable()
                  )}
                </div>
              </TabPanel>
              
              <TabPanel header={t('rbac.user_permission_view.tabs.groups')} leftIcon="pi pi-users">
                <div className="h-full overflow-auto">
                  {renderGroupsTab()}
                </div>
              </TabPanel>
            </TabView>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end pt-4 border-t">
          <Button
            label={t('rbac.user_permission_view.close')}
            severity="secondary"
            onClick={onHide}
          />
        </div>
      </div>
    </Dialog>
  );
};

export default UserPermissionView;