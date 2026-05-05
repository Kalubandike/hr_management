import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Loading from '@/common/Loading';
import { useUsers, useUserGroups } from '@/hooks/useUserApp';
import { UserManagementApiService } from '@/services/UserManagementApiService';
import { Group, Permission, UserGroup } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';
import UserEffectivePermissionsPanel from '@/components/rbac/UserEffectivePermissionsPanel';

const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const userId = parseInt(id || '0');

  // Get user details
  const { users, isLoading } = useUsers();
  const dataUser = users?.find(u => u.id === userId);

  // Get user groups
  const { userGroups } = useUserGroups(userId);

  // Get effective permissions
  const effectivePermissionsQuery = useQuery({
    queryKey: ['user-effective-permissions', userId],
    queryFn: () => UserManagementApiService.getEffectivePermissions(userId),
    enabled: !!userId,
  });

  // Get user permission matrix
  const permissionMatrixQuery = useQuery({
    queryKey: ['user-permission-matrix', userId],
    queryFn: () => UserManagementApiService.getUserPermissionMatrix(userId),
    enabled: !!userId,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (!dataUser) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Utilisateur non trouvé</h2>
          <p className="text-muted-foreground mt-2">L'utilisateur demandé n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/administration/users')}
          />
        </div>
      </div>
    );
  }

  const user = dataUser;

  const effectivePermissions = effectivePermissionsQuery.data || [];
  const permissionMatrix = permissionMatrixQuery.data;

  // Group permissions by resource
  const permissionsByResource = effectivePermissions.reduce((acc, permission) => {
    if (!acc[permission.resource]) {
      acc[permission.resource] = [];
    }
    acc[permission.resource].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  const handleEdit = () => {
    navigate(`/administration/users/${userId}/edit`);
  };

  const handleBack = () => {
    navigate('/administration/users');
  };

  const getStatusSeverity = (isActive: boolean) => {
    return isActive ? 'success' : 'danger';
  };

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? 'Actif' : 'Inactif';
  };

  const groupColumns = [
    {
      field: 'group.code',
      header: 'Code',
      sortable: true,
      body: (rowData: UserGroup & { group?: Group }) => 
        rowData.group?.code || '-',
    },
    {
      field: 'group.name',
      header: 'Nom',
      sortable: true,
      body: (rowData: UserGroup & { group?: Group }) => 
        rowData.group?.name || '-',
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
      field: 'name',
      header: 'Permission',
      sortable: true,
      body: (rowData: Permission) => (
        <div>
          <div className="font-medium">{rowData.name}</div>
          <small className="text-muted-foreground">{rowData.codename}</small>
        </div>
      ),
    },
    {
      field: 'action',
      header: 'Action',
      sortable: true,
      body: (rowData: Permission) => {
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
      },
    },
    {
      field: 'source',
      header: 'Source',
      body: (rowData: Permission) => {
        // This would come from the permission matrix API
        const sources = permissionMatrix?.permission_sources[rowData.codename] || [];
        return sources.length > 0 ? sources.join(', ') : 'Direct';
      },
    },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Détails de l'utilisateur</h1>
          <p className="text-muted-foreground mt-1">
            Informations complètes et permissions de l'utilisateur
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

      {/* User Summary Card */}
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <Avatar
            image={user.photo}
            icon="pi pi-user"
            size="xlarge"
            shape="circle"
            className="bg-primary text-white"
          />
          <div className="flex-1">
            <h2 className="text-xl font-bold">
              {user.nom && user.prenom ? `${user.nom} ${user.prenom}` : user.email}
            </h2>
            <p className="text-muted-foreground">{user.email}</p>
            {user.phone && (
              <p className="text-muted-foreground">{user.phone}</p>
            )}
            <div className="flex gap-2 mt-2">
              <Tag
                value={getStatusLabel(user.is_active)}
                severity={getStatusSeverity(user.is_active)}
              />
              {user.is_staff && (
                <Tag value="Staff" severity="info" />
              )}
              {user.is_superuser && (
                <Tag value="Super Utilisateur" severity="warning" />
              )}
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div><strong>Créé le:</strong> {formatDate(user.date_joined)}</div>
            {user.last_login && (
              <div><strong>Dernière connexion:</strong> {formatDate(user.last_login)}</div>
            )}
            {user.employe && (
              <div><strong>Employé lié:</strong> {user.employe.full_name}</div>
            )}
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Groupes</p>
              <p className="text-2xl font-bold text-blue-600">
                {userGroups.filter(ug => ug.is_active).length}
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
                {effectivePermissions.length}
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
              <p className={`text-2xl font-bold ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                {user.is_active ? 'ACTIF' : 'INACTIF'}
              </p>
            </div>
            <div className={`p-3 rounded-full ${user.is_active ? 'bg-green-100' : 'bg-red-100'}`}>
              <i className={`pi ${user.is_active ? 'pi-check-circle' : 'pi-times-circle'} text-xl ${user.is_active ? 'text-green-600' : 'text-red-600'}`}></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background rounded-lg shadow">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header="Informations" leftIcon="pi pi-user">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Informations Personnelles">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  {user.phone && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Téléphone</label>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  )}
                  {user.nom && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Nom</label>
                      <p className="font-medium">{user.nom}</p>
                    </div>
                  )}
                  {user.prenom && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Prénom</label>
                      <p className="font-medium">{user.prenom}</p>
                    </div>
                  )}
                </div>
              </Card>

              <Card title="Informations Système">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Statut</label>
                    <div className="mt-1">
                      <Tag
                        value={getStatusLabel(user.is_active)}
                        severity={getStatusSeverity(user.is_active)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Privilèges</label>
                    <div className="flex gap-2 mt-1">
                      {user.is_staff && <Tag value="Staff" severity="info" />}
                      {user.is_superuser && <Tag value="Super Utilisateur" severity="warning" />}
                      {!user.is_staff && !user.is_superuser && <Tag value="Utilisateur Standard" severity="secondary" />}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date de création</label>
                    <p className="font-medium">{formatDate(user.date_joined)}</p>
                  </div>
                  {user.last_login && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Dernière connexion</label>
                      <p className="font-medium">{formatDate(user.last_login)}</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {user.employe && (
              <Card title="Employé Lié" className="mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Nom complet</label>
                    <p className="font-medium">{user.employe.full_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Matricule</label>
                    <p className="font-medium">{user.employe.matricule || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Poste</label>
                    <p className="font-medium">{user.employe.poste?.group?.name || '-'}</p>
                  </div>
                </div>
              </Card>
            )}
          </TabPanel>

          <TabPanel header="Groupes" leftIcon="pi pi-users">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Groupes assignés</h3>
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
                emptyMessage="Aucun groupe assigné"
              >
                {groupColumns.map((col, index) => (
                  <Column key={index} {...col} />
                ))}
              </DataTable>
            </div>
          </TabPanel>

          <TabPanel header="Permissions Effectives" leftIcon="pi pi-shield">
            <UserEffectivePermissionsPanel userId={userId} />
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
};

export default UserDetailPage;