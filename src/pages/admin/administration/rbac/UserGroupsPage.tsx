import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import TablePagination from '@/components/TablePagination';
import UserGroupDialog from '@/components/rbac/UserGroupDialog';
import BulkUserAssignment from '@/components/rbac/BulkUserAssignment';
import { useUserGroups, useUsers, useGroups } from '@/hooks/useUserApp';
import { UserGroup } from '@/types/user_app';
import { formatDate } from '@/utils/formatters';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

const UserGroupsPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<boolean | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [selectedUserGroup, setSelectedUserGroup] = useState<UserGroup | null>(null);
  
  // Backend pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');

  // Use backend parameters for filtering, pagination, and sorting
  // expand=user,group to load user and group names in one query
  const { userGroups, totalCount, isLoading, isFetching, removeUserFromGroup, isRemoving } = useUserGroups(
    undefined,
    undefined,
    {
      skip: (page - 1) * limit,
      limit,
      search: searchTerm,
      ordering,
      expand: 'user,group',
    }
  );
  
  // Load all users and groups for filter dropdowns (no pagination)
  const { users } = useUsers();
  const { groups } = useGroups();

  // Apply client-side filters for user, group, and status (backend doesn't support these filters yet)
  const filteredUserGroups = userGroups.filter(userGroup => {
    const matchesUser = selectedUser === null || userGroup.user_id === selectedUser;
    const matchesGroup = selectedGroup === null || userGroup.group_id === selectedGroup;
    const matchesStatus = statusFilter === null || userGroup.is_active === statusFilter;
    
    return matchesUser && matchesGroup && matchesStatus;
  });
  
  const filteredTotalCount = (selectedUser === null && selectedGroup === null && statusFilter === null) 
    ? totalCount 
    : filteredUserGroups.length;

  // Filter options
  const userOptions = [
    { label: 'Tous les utilisateurs', value: null },
    ...users.map(user => ({
      label: user.email + (user.nom && user.prenom ? ` (${user.nom} ${user.prenom})` : ''),
      value: user.id
    }))
  ];

  const groupOptions = [
    { label: 'Tous les groupes', value: null },
    ...groups.map(group => ({
      label: `${group.code} - ${group.name}`,
      value: group.id
    }))
  ];

  const statusFilterOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Actifs', value: true },
    { label: 'Inactifs', value: false }
  ];

  const columns = [
    {
      field: 'user',
      header: 'Utilisateur',
      sortable: true,
      body: (rowData: UserGroup) => {
        const user = rowData.user;
        if (!user) return '-';
        
        return (
          <div>
            <div className="font-medium">{user.email}</div>
            {user.nom && user.prenom && (
              <small className="text-muted-foreground">{user.nom} {user.prenom}</small>
            )}
          </div>
        );
      },
    },
    {
      field: 'group',
      header: 'Groupe',
      sortable: true,
      body: (rowData: UserGroup) => {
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
      field: 'assigned_by',
      header: 'Assigné par',
      sortable: true,
      body: (rowData: UserGroup) => {
        if (!rowData.assigned_by_id) return '-';
        const assignedBy = rowData.assigned_by;
        return assignedBy ? assignedBy.email : `ID: ${rowData.assigned_by_id}`;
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
          value={rowData.is_active ? 'Actif' : 'Inactif'}
          severity={rowData.is_active ? 'success' : 'danger'}
        />
      ),
    },
    {
      header: 'Actions',
      body: (rowData: UserGroup) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            tooltip="Modifier"
            onClick={() => handleEdit(rowData)}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            tooltip="Supprimer"
            onClick={() => confirmDelete(rowData)}
            loading={isRemoving}
          />
        </div>
      ),
    },
  ];

  const handlePageChange = (event: any) => {
    setPage(event.page + 1); // PrimeReact uses 0-based page index
    setLimit(event.rows);
  };

  const handleCreate = () => {
    setSelectedUserGroup(null);
    setShowDialog(true);
  };

  const handleEdit = (userGroup: UserGroup) => {
    setSelectedUserGroup(userGroup);
    setShowDialog(true);
  };

  const handleBulkAssign = () => {
    setShowBulkDialog(true);
  };

  const confirmDelete = (userGroup: UserGroup) => {
    const user = userGroup.user;
    const group = userGroup.group;
    
    confirmDialog({
      message: `Êtes-vous sûr de vouloir retirer "${user?.email}" du groupe "${group?.code}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => removeUserFromGroup(userGroup.id),
    });
  };

  const handleDialogHide = () => {
    setShowDialog(false);
    setSelectedUserGroup(null);
  };

  const handleBulkDialogHide = () => {
    setShowBulkDialog(false);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedUser(null);
    setSelectedGroup(null);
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
          <h1 className="text-2xl font-bold text-foreground">Assignations Utilisateur-Groupe</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les assignations des utilisateurs aux groupes RBAC
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label="Assignation en Masse"
            icon="pi pi-users"
            severity="info"
            onClick={handleBulkAssign}
          />
          <Button
            label="Nouvelle Assignation"
            icon="pi pi-plus"
            onClick={handleCreate}
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Assignations</p>
              <p className="text-2xl font-bold">{userGroups.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-link text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Assignations Actives</p>
              <p className="text-2xl font-bold text-green-600">
                {userGroups.filter(ug => ug.is_active).length}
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
              <p className="text-sm text-muted-foreground">Utilisateurs Assignés</p>
              <p className="text-2xl font-bold text-purple-600">
                {new Set(userGroups.filter(ug => ug.is_active).map(ug => ug.user)).size}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-users text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Groupes Utilisés</p>
              <p className="text-2xl font-bold text-orange-600">
                {new Set(userGroups.filter(ug => ug.is_active).map(ug => ug.group)).size}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <i className="pi pi-sitemap text-orange-600 text-xl"></i>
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
              value={selectedUser}
              options={userOptions}
              onChange={(e) => setSelectedUser(e.value)}
              placeholder="Filtrer par utilisateur"
              className="w-full"
              filter
              showClear
            />
          </div>
          
          <div>
            <Dropdown
              value={selectedGroup}
              options={groupOptions}
              onChange={(e) => setSelectedGroup(e.value)}
              placeholder="Filtrer par groupe"
              className="w-full"
              showClear
            />
          </div>
          
          <div>
            <Dropdown
              value={statusFilter}
              options={statusFilterOptions}
              onChange={(e) => setStatusFilter(e.value)}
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
          value={filteredUserGroups}
          columns={columns}
          loading={isLoading || isFetching}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={filteredTotalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Dialogs */}
      <UserGroupDialog
        visible={showDialog}
        onHide={handleDialogHide}
        userGroup={selectedUserGroup}
        onSave={handleDialogHide}
      />

      <BulkUserAssignment
        visible={showBulkDialog}
        onHide={handleBulkDialogHide}
        onSave={handleBulkDialogHide}
      />
    </div>
  );
};

export default UserGroupsPage;