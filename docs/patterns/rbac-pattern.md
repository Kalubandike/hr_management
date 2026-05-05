# Pattern: RBAC (Role-Based Access Control)

## Vue d'ensemble

Le système RBAC de l'application utilise un modèle basé sur les groupes et les permissions. Ce document décrit les patterns d'implémentation pour la gestion des droits d'accès.

## Architecture RBAC

### Modèle de Données

```
User (Utilisateur)
  ↓ N:M
UserGroup (Assignation)
  ↓ N:1
Group (Groupe/Rôle)
  ↓ N:M
GroupPermission (Attribution)
  ↓ N:1
Permission (Permission)
```

### Entités

```typescript
interface User {
  id: number;
  email: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  groups: number[]; // IDs des groupes
}

interface Group {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
}

interface Permission {
  id: number;
  name: string;
  codename: string;
  resource: string; // Ex: 'employees', 'contracts'
  action: string;   // Ex: 'CREATE', 'READ', 'UPDATE', 'DELETE'
}

interface UserGroup {
  id: number;
  user: number;
  group: number;
  assigned_at: string;
  assigned_by?: number;
  is_active: boolean;
}

interface GroupPermission {
  id: number;
  group: number;
  permission: number;
  granted: boolean; // true = accordée, false = refusée
  created_at: string;
}
```

## Hooks RBAC

### useGroups

```typescript
// Charger tous les groupes
const { groups, isLoading } = useGroups();

// Avec pagination backend
const { groups, totalCount, isFetching } = useGroups({
  skip: (page - 1) * limit,
  limit: 10,
  search: searchTerm,
  ordering: '-created_at',
  expand: 'users',
});

// Sans pagination (pour dropdowns)
const { groups } = useGroups({ no_pagination: true });
```

### usePermissions

```typescript
// Charger toutes les permissions
const { permissions, isLoading } = usePermissions();

// Filtrer par ressource
const { permissions } = usePermissions({ resource: 'employees' });

// Avec pagination
const { permissions, totalCount } = usePermissions({
  skip: 0,
  limit: 10,
  search: 'employee',
  ordering: 'name',
});
```

### useUserGroups

```typescript
// Charger toutes les assignations
const { userGroups } = useUserGroups();

// Assignations d'un utilisateur
const { userGroups } = useUserGroups(userId);

// Assignations d'un groupe
const { userGroups } = useUserGroups(undefined, groupId);

// Avec pagination et expansion
const { userGroups, totalCount } = useUserGroups(undefined, undefined, {
  skip: 0,
  limit: 10,
  expand: 'user,group',
});
```

### useGroupPermissions

```typescript
// Charger toutes les permissions de groupes
const { groupPermissions } = useGroupPermissions();

// Permissions d'un groupe
const { groupPermissions } = useGroupPermissions(groupId);

// Avec pagination et expansion
const { groupPermissions, totalCount } = useGroupPermissions(undefined, {
  skip: 0,
  limit: 10,
  expand: 'group,permission',
});
```

## Pages RBAC

### GroupsPage

Gestion des groupes avec pagination backend :

```typescript
const GroupsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [ordering, setOrdering] = useState<string>('');

  const skip = (page - 1) * limit;

  const { groups, totalCount, isFetching, createGroup, updateGroup, deleteGroup } = useGroups({
    skip,
    limit,
    search: searchTerm,
    ordering,
  });

  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
  };

  const columns = [
    { field: 'code', header: 'Code', sortable: true },
    { field: 'name', header: 'Nom', sortable: true },
    { field: 'is_active', header: 'Statut', body: statusTemplate },
    { header: 'Actions', body: actionsTemplate },
  ];

  return (
    <div className="space-y-4">
      <InputText
        placeholder="Rechercher"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <TablePagination
        value={groups}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={handlePageChange}
      />
    </div>
  );
};
```

### PermissionsPage

Page en lecture seule avec filtrage :

```typescript
const PermissionsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState<string | null>(null);

  const skip = (page - 1) * limit;

  const { permissions, totalCount, isFetching } = usePermissions({
    skip,
    limit,
    search: searchTerm,
    resource: selectedResource,
  });

  // Filtres
  const resources = [...new Set(permissions.map(p => p.resource))];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <InputText
          placeholder="Rechercher"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Dropdown
          value={selectedResource}
          options={resources.map(r => ({ label: r, value: r }))}
          onChange={(e) => setSelectedResource(e.value)}
          placeholder="Filtrer par ressource"
          showClear
        />
      </div>

      <TablePagination
        value={permissions}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={(e) => setPage(e.page + 1)}
      />
    </div>
  );
};
```

### UserGroupsPage

Gestion des assignations utilisateur-groupe :

```typescript
const UserGroupsPage: React.FC = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedUserGroup, setSelectedUserGroup] = useState<UserGroup | null>(null);

  const {
    userGroups,
    totalCount,
    isFetching,
    assignUserToGroup,
    removeUserFromGroup,
  } = useUserGroups(undefined, undefined, {
    skip: (page - 1) * limit,
    limit: 10,
    expand: 'user,group',
  });

  const handleAssign = (data: { user: number; group: number }) => {
    assignUserToGroup(data);
    setShowDialog(false);
  };

  const handleRemove = (userGroup: UserGroup) => {
    confirmDialog({
      message: 'Retirer cet utilisateur du groupe ?',
      accept: () => removeUserFromGroup(userGroup.id),
    });
  };

  return (
    <div className="space-y-4">
      <Button
        label="Assigner un utilisateur"
        icon="pi pi-plus"
        onClick={() => setShowDialog(true)}
      />

      <TablePagination
        value={userGroups}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={(e) => setPage(e.page + 1)}
      />

      <UserGroupDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        onSave={handleAssign}
      />
    </div>
  );
};
```

### GroupPermissionsPage

Gestion des permissions de groupes :

```typescript
const GroupPermissionsPage: React.FC = () => {
  const [showMatrix, setShowMatrix] = useState(false);

  const {
    groupPermissions,
    totalCount,
    isFetching,
    grantPermissionToGroup,
    revokePermissionFromGroup,
  } = useGroupPermissions(undefined, {
    skip: (page - 1) * limit,
    limit: 10,
    expand: 'group,permission',
  });

  const handleGrant = (data: { group: number; permission: number; granted: boolean }) => {
    grantPermissionToGroup(data);
  };

  const handleRevoke = (groupPermission: GroupPermission) => {
    confirmDialog({
      message: 'Révoquer cette permission ?',
      accept: () => revokePermissionFromGroup(groupPermission.id),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <Button
          label="Accorder une permission"
          icon="pi pi-plus"
          onClick={() => setShowDialog(true)}
        />
        <Button
          label="Matrice des Permissions"
          icon="pi pi-table"
          severity="info"
          onClick={() => setShowMatrix(true)}
        />
      </div>

      <TablePagination
        value={groupPermissions}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={(e) => setPage(e.page + 1)}
      />

      <GroupPermissionMatrix
        visible={showMatrix}
        onHide={() => setShowMatrix(false)}
      />
    </div>
  );
};
```

## Composants RBAC

### GroupPermissionMatrix

Matrice interactive pour gérer les permissions :

```typescript
const GroupPermissionMatrix: React.FC<GroupPermissionMatrixProps> = ({
  visible,
  onHide,
}) => {
  const { groups } = useGroups({ no_pagination: true });
  const { permissions } = usePermissions({ no_pagination: true });
  const { groupPermissions, grantPermissionToGroup, revokePermissionFromGroup } = useGroupPermissions();

  // Organiser les permissions par ressource
  const permissionsByResource = permissions.reduce((acc, perm) => {
    if (!acc[perm.resource]) acc[perm.resource] = [];
    acc[perm.resource].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Vérifier si une permission est accordée
  const isGranted = (groupId: number, permissionId: number) => {
    return groupPermissions.some(
      gp => gp.group === groupId && gp.permission === permissionId && gp.granted
    );
  };

  // Toggle permission
  const handleToggle = (groupId: number, permissionId: number) => {
    const existing = groupPermissions.find(
      gp => gp.group === groupId && gp.permission === permissionId
    );

    if (existing) {
      if (existing.granted) {
        revokePermissionFromGroup(existing.id);
      } else {
        grantPermissionToGroup({
          group: groupId,
          permission: permissionId,
          granted: true,
        });
      }
    } else {
      grantPermissionToGroup({
        group: groupId,
        permission: permissionId,
        granted: true,
      });
    }
  };

  return (
    <Dialog
      header="Matrice des Permissions"
      visible={visible}
      onHide={onHide}
      style={{ width: '90vw', height: '80vh' }}
      maximizable
    >
      <div className="overflow-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border p-2 sticky left-0 bg-white">Ressource / Permission</th>
              {groups.map(group => (
                <th key={group.id} className="border p-2 text-center">
                  <div className="font-medium">{group.code}</div>
                  <small className="text-muted-foreground">{group.name}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(permissionsByResource).map(([resource, perms]) => (
              <React.Fragment key={resource}>
                <tr className="bg-gray-100">
                  <td colSpan={groups.length + 1} className="border p-2 font-bold">
                    {resource.toUpperCase()}
                  </td>
                </tr>
                {perms.map(perm => (
                  <tr key={perm.id}>
                    <td className="border p-2 sticky left-0 bg-white">
                      <div className="font-medium">{perm.name}</div>
                      <small className="text-muted-foreground">{perm.action}</small>
                    </td>
                    {groups.map(group => (
                      <td key={group.id} className="border p-2 text-center">
                        <Checkbox
                          checked={isGranted(group.id, perm.id)}
                          onChange={() => handleToggle(group.id, perm.id)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Dialog>
  );
};
```

### UserEffectivePermissionsPanel

Affichage des permissions effectives d'un utilisateur :

```typescript
const UserEffectivePermissionsPanel: React.FC<{ userId: number }> = ({ userId }) => {
  const { data: effectivePermissions, isLoading } = useQuery({
    queryKey: ['userEffectivePermissions', userId],
    queryFn: () => groupPermissionService.getUserEffectivePermissions(userId),
  });

  // Grouper par ressource
  const permissionsByResource = effectivePermissions?.reduce((acc, perm) => {
    if (!acc[perm.permission.resource]) acc[perm.permission.resource] = [];
    acc[perm.permission.resource].push(perm);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-4">
      {/* Statistics */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Total Permissions"
          value={effectivePermissions?.length || 0}
          icon="pi-shield"
          color="blue"
        />
        <StatCard
          label="Accordées"
          value={effectivePermissions?.filter(p => p.granted).length || 0}
          icon="pi-check-circle"
          color="green"
        />
        <StatCard
          label="Refusées"
          value={effectivePermissions?.filter(p => !p.granted).length || 0}
          icon="pi-times-circle"
          color="red"
        />
        <StatCard
          label="Ressources"
          value={Object.keys(permissionsByResource || {}).length}
          icon="pi-database"
          color="purple"
        />
      </div>

      {/* Table */}
      <DataTable value={effectivePermissions} loading={isLoading}>
        <Column field="permission.name" header="Permission" sortable />
        <Column field="permission.resource" header="Ressource" sortable />
        <Column field="permission.action" header="Action" body={actionTemplate} />
        <Column header="Source" body={sourceTemplate} />
        <Column field="granted" header="Statut" body={statusTemplate} />
      </DataTable>
    </div>
  );
};
```

## Vérification des Permissions

### Dans les Composants

```typescript
// Vérifier si l'utilisateur a une permission
const hasPermission = (user: User, resource: string, action: string) => {
  // Super utilisateur a tous les droits
  if (user.is_superuser) return true;

  // Vérifier les permissions effectives
  const effectivePermissions = getUserEffectivePermissions(user.id);
  return effectivePermissions.some(
    p => p.permission.resource === resource && 
         p.permission.action === action && 
         p.granted
  );
};

// Utilisation
{hasPermission(user, 'employees', 'CREATE') && (
  <Button label="Créer" onClick={handleCreate} />
)}
```

### PermissionGuard Component

```typescript
interface PermissionGuardProps {
  resource: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  resource,
  action,
  children,
  fallback = null,
}) => {
  const { user } = useAuth();
  const hasPermission = useHasPermission(resource, action);

  if (!user || !hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

// Utilisation
<PermissionGuard resource="employees" action="CREATE">
  <Button label="Créer un employé" onClick={handleCreate} />
</PermissionGuard>
```

## Bonnes Pratiques

### 1. Utiliser expand pour Éviter N+1

```typescript
// ✅ Bon
const { userGroups } = useUserGroups(undefined, undefined, {
  expand: 'user,group',
});

// ❌ Mauvais
const { userGroups } = useUserGroups();
```

### 2. Pagination Backend pour Grandes Listes

```typescript
// ✅ Bon : Pagination backend
const { groups, totalCount } = useGroups({
  skip: (page - 1) * limit,
  limit: 10,
});

// ❌ Mauvais : Charger tout en mémoire
const { groups } = useGroups({ no_pagination: true });
```

### 3. Filtrage Backend

```typescript
// ✅ Bon : Filtrage backend
const { permissions } = usePermissions({
  resource: selectedResource,
  search: searchTerm,
});

// ❌ Mauvais : Filtrage client-side
const filteredPermissions = permissions.filter(p => 
  p.resource === selectedResource
);
```

### 4. Cache Approprié

```typescript
// Permissions changent rarement → cache long
staleTime: 30 * 60 * 1000 // 30 minutes

// Groupes changent moins fréquemment → cache moyen
staleTime: 10 * 60 * 1000 // 10 minutes

// Assignations changent souvent → cache court
staleTime: 5 * 60 * 1000 // 5 minutes
```

## Checklist

- [ ] Utiliser pagination backend pour toutes les pages RBAC
- [ ] Utiliser expand pour charger les relations
- [ ] Implémenter la recherche avec debouncing
- [ ] Ajouter des filtres (ressource, statut, etc.)
- [ ] Afficher des statistics cards
- [ ] Gérer les états de chargement
- [ ] Confirmer avant suppression/révocation
- [ ] Documenter les permissions disponibles
- [ ] Tester avec de grandes listes (1000+ items)
- [ ] Vérifier les performances (< 1s pour charger)
