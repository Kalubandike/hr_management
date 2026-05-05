import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Loading from '@/common/Loading';
import { useGroups, useUserGroups, useGroupPermissions } from '@/hooks/useUserApp';
import { UserManagementApiService } from '@/services/UserManagementApiService';
import { User, Permission, UserGroup, GroupPermission } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';

const GroupDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const groupId = parseInt(id || '0');

  // Get group details
  const groupQuery = useQuery({
    queryKey: ['group', groupId],
    queryFn: async () => {
      const { groups } = useGroups();
      return groups.find(g => g.id === groupId);
    },
    enabled: !!groupId,
  });

  // Get group users
  const { userGroups } = useUserGroups(undefined, groupId);

  // Get group permissions
  const { groupPermissions } = useGroupPermissions(groupId);

  // Get group permission matrix
  const permissionMatrixQuery = useQuery({
    queryKey: ['group-permission-matrix', groupId],
    queryFn: () => UserManagementApiService.getGroupPermissionMatrix(groupId),
    enabled: !!groupId,
  });

  if (groupQuery.isLoading) {
    return <Loading />;
  }

  if (!groupQuery.data) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Groupe non trouvé</h2>
          <p className="text-muted-foreground mt-2">Le groupe demandé n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/administration/rbac/groups')}
          />
        </div>
      </div>
    );
  }

  const group = groupQuery.data;

  const permissionMatrix = permissionMatrixQuery.data;

  // Group permissions by resource
  const permissionsByResource = groupPermissions.reduce((acc, gp) => {
    if (gp.permission) {
      const resource = gp.permission.resource;
      if (!acc[resource]) {
        acc[resource] = [];
      }
      acc[resource].push(gp);
    }
    return acc;
  }, {} as Record<string, (GroupPermission & { permission?: Permission })[]>);

  const handleEdit = () => {
    navigate(`/administration/rbac/groups/${groupId}/edit`);
  };

  const handleBack = () => {
    navigate('/administration/rbac/groups');
  };

  const getStatusSeverity = (isActive: boolean) => {
    return isActive ? 'success' : 'danger';
  };

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? 'Actif' : 'Inactif';
  };

  const userColumns = [
    {
      field: 'user.email',
      header: 'Email',
      sortable: true,
      body: (rowData: UserGroup & { user?: User }) => 
        rowData.user?.email || '-',
    },
    {
      field: 'user.nom',
      header: 'Nom complet',
      sortable: true,
      body: (rowData: UserGroup & { user?: User }) => {
        const user = rowData.user;
        if (!user) return '-';
        return user.nom && user.prenom ? `${user.nom} ${user.prenom}` : user.email;
      },
    },
    {
      field: 'assigned_at',
      header: 'Date d\'assignation',
      sortable: true,
      body: (rowData: UserGroup) => formatDate(rowData.assigned_at),
    },
    {
      field: 'is_active',
      header: 'Statut',
      sortable: true,
      body: (rowData: UserGroup) => (
        <Tag
          value={getStatusLabel(rowData.is_active)}
          severity={getStatusSeverity(rowData.is_active)}
        />
      ),
    },
  ];

  const permissionColumns = [
    {
      field: 'permission.name',
      header: 'Permission',
      sortable: true,
      body: (rowData: GroupPermission & { permission?: Permission }) => {
        const permission = rowData.permission;
        if (!permission) return '-';
        
        return (
          <div>
            <div className="font-medium">{permission.name}</div>
            <small className="text-muted-foreground">{permission.codename}</small>
          </div>
        );
      },
    },
    {
      field: 'permission.action',
      header: 'Action',
      sortable: true,
      body: (rowData: GroupPermission & { permission?: Permission }) => {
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
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Détails du groupe</h1>
          <p className="text-muted-foreground mt-1">
            Informations complètes et permissions du groupe RBAC
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label="Modifier"
            icon="pi pi-pencil"
            severity="warning"
            onClick={handleEdit}
          />
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={handleBack}
          />
        </div>
      </div>

      {/* Group Summary Card */}
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-primary text-white rounded-full">
            <i className="pi pi-users text-2xl"></i>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{group.name}</h2>
            <p className="text-muted-foreground">Code: {group.code}</p>
            {group.description && (
              <p className="text-muted-foreground mt-1">{group.description}</p>
            )}
            <div className="flex gap-2 mt-2">
              <Tag
                value={getStatusLabel(group.is_active)}
                severity={getStatusSeverity(group.is_active)}
              />
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div><strong>Créé le:</strong> {formatDate(group.created_at)}</div>
            <div><strong>Modifié le:</strong> {formatDate(group.updated_at)}</div>
            <div><strong>Utilisateurs:</strong> {userGroups.filter(u => u.is_active).length}</div>
            <div><strong>Permissions:</strong> {groupPermissions.filter(p => p.granted).length}</div>
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Utilisateurs</p>
              <p className="text-2xl font-bold text-blue-600">
                {userGroups.filter(u => u.is_active).length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-users text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Permissions</p>
              <p className="text-2xl font-bold text-green-600">
                {groupPermissions.filter(p => p.granted).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <i className="pi pi-shield text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ressources</p>
              <p className="text-2xl font-bold text-purple-600">
                {Object.keys(permissionsByResource).length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-database text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Statut</p>
              <p className={`text-2xl font-bold ${group.is_active ? 'text-green-600' : 'text-red-600'}`}>
                {group.is_active ? 'ACTIF' : 'INACTIF'}
              </p>
            </div>
            <div className={`p-3 rounded-full ${group.is_active ? 'bg-green-100' : 'bg-red-100'}`}>
              <i className={`pi ${group.is_active ? 'pi-check-circle' : 'pi-times-circle'} text-xl ${group.is_active ? 'text-green-600' : 'text-red-600'}`}></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background rounded-lg shadow">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header="Informations" leftIcon="pi pi-info-circle">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Informations Générales">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Code</label>
                    <p className="font-medium">{group.code}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Nom</label>
                    <p className="font-medium">{group.name}</p>
                  </div>
                  {group.description && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Description</label>
                      <p className="font-medium">{group.description}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Statut</label>
                    <div className="mt-1">
                      <Tag
                        value={getStatusLabel(group.is_active)}
                        severity={getStatusSeverity(group.is_active)}
                      />
                    </div>
                  </div>
                </div>
              </Card>

              <Card title="Statistiques">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Utilisateurs assignés</label>
                    <p className="font-medium">{userGroups.length}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Utilisateurs actifs</label>
                    <p className="font-medium">{userGroups.filter(u => u.is_active).length}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Permissions totales</label>
                    <p className="font-medium">{groupPermissions.length}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Permissions accordées</label>
                    <p className="font-medium">{groupPermissions.filter(p => p.granted).length}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date de création</label>
                    <p className="font-medium">{formatDate(group.created_at)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Dernière modification</label>
                    <p className="font-medium">{formatDate(group.updated_at)}</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabPanel>

          <TabPanel header="Utilisateurs" leftIcon="pi pi-users">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Utilisateurs assignés</h3>
                <Button
                  label="Gérer les assignations"
                  icon="pi pi-cog"
                  size="small"
                  onClick={() => navigate('/administration/rbac/user-groups')}
                />
              </div>

              <DataTable
                value={userGroups}
                size="small"
                stripedRows
                emptyMessage="Aucun utilisateur assigné"
              >
                {userColumns.map((col, index) => (
                  <Column key={index} {...col} />
                ))}
              </DataTable>
            </div>
          </TabPanel>

          <TabPanel header="Permissions" leftIcon="pi pi-shield">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Permissions du groupe</h3>
                <Button
                  label="Gérer les permissions"
                  icon="pi pi-cog"
                  size="small"
                  onClick={() => navigate('/administration/rbac/group-permissions')}
                />
              </div>

              {Object.keys(permissionsByResource).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(permissionsByResource).map(([resource, resourcePermissions]) => (
                    <Card key={resource} title={`Ressource: ${resource.charAt(0).toUpperCase() + resource.slice(1)}`}>
                      <DataTable
                        value={resourcePermissions as any[]}
                        size="small"
                        stripedRows
                      >
                        {permissionColumns.map((col, index) => (
                          <Column key={index} {...col} />
                        ))}
                      </DataTable>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <i className="pi pi-shield text-4xl mb-4"></i>
                  <p>Aucune permission assignée à ce groupe</p>
                </div>
              )}
            </div>
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
};

export default GroupDetailPage;