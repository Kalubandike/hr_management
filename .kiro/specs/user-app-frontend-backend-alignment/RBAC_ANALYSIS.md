# Analyse de Conformité RBAC - Frontend vs Backend

## Date d'Analyse
2026-02-26

## Résumé Exécutif

L'analyse du module RBAC (Role-Based Access Control) révèle des **non-conformités critiques** entre le frontend et le backend. Les pages RBAC actuelles chargent toutes les données en mémoire et effectuent le filtrage côté client, ce qui pose des problèmes de performance et de scalabilité.

## Backend - Capacités Disponibles

Le backend rhBackFast supporte les paramètres suivants pour TOUS les endpoints RBAC :

- `skip` : Offset pour la pagination
- `limit` : Nombre d'éléments par page
- `no_pagination` : Désactiver la pagination (retourner tous les résultats)
- `expand` : Expansion des relations (ex: `expand=user,group`)
- `ordering` : Tri (ex: `ordering=-created_at` pour tri descendant)
- `search` : Recherche textuelle

### Endpoints RBAC Backend

1. **GET /api/groups/** - Liste des groupes
2. **GET /api/permissions/** - Liste des permissions (+ filtrage par `resource`)
3. **GET /api/user-groups/** - Liste des assignations utilisateur-groupe
4. **GET /api/group-permissions/** - Liste des permissions de groupe

## Frontend - État Actuel

### Hooks RBAC (src/hooks/useUserApp.ts)

#### ❌ useGroups
```typescript
const groupsQuery = useQuery({
  queryKey: ['groups'],
  queryFn: () => groupService.getAll(),  // ❌ Aucun paramètre
  staleTime: 10 * 60 * 1000,
});
```

**Problèmes** :
- N'accepte AUCUN paramètre (skip, limit, search, ordering, expand)
- Charge TOUS les groupes en mémoire
- Pas de pagination backend
- Pas de recherche backend
- Pas d'expansion des relations

#### ❌ usePermissions
```typescript
const permissionsQuery = useQuery({
  queryKey: ['permissions', resource],
  queryFn: () => resource ? permissionService.getByResource(resource) : permissionService.getAll(),
  staleTime: 30 * 60 * 1000,
});
```

**Problèmes** :
- N'accepte que le paramètre `resource` (filtrage basique)
- Pas de pagination backend
- Pas de recherche backend
- Pas de tri backend
- Pas d'expansion des relations

#### ❌ useUserGroups
```typescript
const userGroupsQuery = useQuery({
  queryKey: ['userGroups', userId, groupId],
  queryFn: () => {
    if (userId) return userGroupService.getByUser(userId);
    if (groupId) return userGroupService.getByGroup(groupId);
    return userGroupService.getAll();
  },
  staleTime: 5 * 60 * 1000,
});
```

**Problèmes** :
- N'accepte AUCUN paramètre de pagination/tri/recherche
- Charge TOUTES les assignations en mémoire
- Pas d'expansion des relations (user, group)
- Requêtes N+1 potentielles

#### ❌ useGroupPermissions
```typescript
const groupPermissionsQuery = useQuery({
  queryKey: ['groupPermissions', groupId],
  queryFn: () => groupId ? groupPermissionService.getByGroup(groupId) : groupPermissionService.getAll(),
  staleTime: 5 * 60 * 1000,
});
```

**Problèmes** :
- N'accepte AUCUN paramètre de pagination/tri/recherche
- Charge TOUTES les permissions de groupe en mémoire
- Pas d'expansion des relations (group, permission)
- Requêtes N+1 potentielles

### Pages RBAC (src/pages/admin/administration/rbac/)

#### ❌ GroupsPage.tsx
```typescript
// Filtrage CLIENT-SIDE
const filteredGroups = groups.filter(group => {
  if (globalFilter) {
    return group.name.toLowerCase().includes(globalFilter.toLowerCase()) ||
           group.description?.toLowerCase().includes(globalFilter.toLowerCase());
  }
  return true;
});
```

**Problèmes** :
- Charge TOUS les groupes via `useGroups()`
- Filtrage client-side avec `globalFilter`
- Tri client-side avec `sortField` et `sortOrder`
- Pas de TablePagination (pagination backend)
- Performance dégradée avec beaucoup de groupes

#### ❌ PermissionsPage.tsx
```typescript
// Filtrage CLIENT-SIDE
const filteredPermissions = permissions.filter(permission => {
  if (selectedResource && permission.resource !== selectedResource) return false;
  if (globalFilter) {
    return permission.name.toLowerCase().includes(globalFilter.toLowerCase()) ||
           permission.codename.toLowerCase().includes(globalFilter.toLowerCase());
  }
  return true;
});
```

**Problèmes** :
- Charge TOUTES les permissions via `usePermissions()`
- Filtrage client-side avec `globalFilter` et `selectedResource`
- Tri client-side
- Pas de TablePagination
- Performance dégradée avec beaucoup de permissions

#### ❌ UserGroupsPage.tsx
```typescript
// Filtrage CLIENT-SIDE
const filteredUserGroups = userGroups.filter(ug => {
  if (globalFilter) {
    return ug.user?.email?.toLowerCase().includes(globalFilter.toLowerCase()) ||
           ug.group?.name?.toLowerCase().includes(globalFilter.toLowerCase());
  }
  return true;
});
```

**Problèmes** :
- Charge TOUTES les assignations via `useUserGroups()`
- Filtrage client-side avec `globalFilter`
- Tri client-side
- Pas de TablePagination
- Pas d'expansion des relations (user, group) → requêtes N+1
- Performance dégradée avec beaucoup d'assignations

#### ❌ GroupPermissionsPage.tsx
```typescript
// Filtrage CLIENT-SIDE
const filteredGroupPermissions = groupPermissions.filter(gp => {
  if (selectedGroup && gp.group_id !== selectedGroup) return false;
  if (globalFilter) {
    return gp.permission?.name?.toLowerCase().includes(globalFilter.toLowerCase()) ||
           gp.group?.name?.toLowerCase().includes(globalFilter.toLowerCase());
  }
  return true;
});
```

**Problèmes** :
- Charge TOUTES les permissions de groupe via `useGroupPermissions()`
- Filtrage client-side avec `globalFilter` et `selectedGroup`
- Tri client-side
- Pas de TablePagination
- Pas d'expansion des relations (group, permission) → requêtes N+1
- Performance dégradée avec beaucoup de permissions

## Impact sur la Performance

### Scénario : 1000 utilisateurs, 50 groupes, 200 permissions

#### État Actuel (Client-Side)
- **GroupsPage** : Charge 50 groupes → OK (petit volume)
- **PermissionsPage** : Charge 200 permissions → OK (volume moyen)
- **UserGroupsPage** : Charge 1000+ assignations → ❌ PROBLÈME
- **GroupPermissionsPage** : Charge 50×200 = 10,000 relations → ❌ PROBLÈME MAJEUR

#### Après Migration (Backend)
- **GroupsPage** : Charge 20 groupes/page → ✅ Optimal
- **PermissionsPage** : Charge 20 permissions/page → ✅ Optimal
- **UserGroupsPage** : Charge 20 assignations/page avec expand → ✅ Optimal
- **GroupPermissionsPage** : Charge 20 relations/page avec expand → ✅ Optimal

## Comparaison avec Patterns Établis

### ✅ Pattern Correct (EmployeesPage)
```typescript
const { employees, isLoading, total } = useEmployes({
  page: currentPage,
  limit: rowsPerPage,
  search: searchTerm,
  ordering: sortField ? `${sortOrder === -1 ? '-' : ''}${sortField}` : undefined,
  expand: 'poste,poste.service,responsable',
});
```

**Avantages** :
- Pagination backend avec skip/limit
- Recherche backend
- Tri backend
- Expansion des relations
- Performance optimale

### ❌ Pattern Incorrect (GroupsPage)
```typescript
const { groups, isLoading } = useGroups();  // Pas de paramètres
const filteredGroups = groups.filter(...);  // Filtrage client-side
```

**Problèmes** :
- Charge toutes les données
- Filtrage client-side
- Tri client-side
- Pas d'expansion
- Performance dégradée

## Plan de Correction

### Phase 1 : Refactoriser les Hooks (Tâches 4.1-4.4)

1. **useGroups** : Ajouter paramètres `{ skip, limit, search, ordering, expand, no_pagination }`
2. **usePermissions** : Ajouter paramètres `{ skip, limit, search, ordering, expand, no_pagination }`
3. **useUserGroups** : Ajouter paramètres `{ skip, limit, search, ordering, expand, no_pagination }`
4. **useGroupPermissions** : Ajouter paramètres `{ skip, limit, search, ordering, expand, no_pagination }`

### Phase 2 : Migrer les Pages (Tâches 4.5-4.8)

1. **GroupsPage** : Remplacer filtrage client-side par pagination backend
2. **PermissionsPage** : Remplacer filtrage client-side par pagination backend
3. **UserGroupsPage** : Remplacer filtrage client-side par pagination backend + expand
4. **GroupPermissionsPage** : Remplacer filtrage client-side par pagination backend + expand

### Phase 3 : Tests (Tâches 4.9-4.10)

1. Tests unitaires pour les hooks refactorisés
2. Tests d'intégration pour les pages migrées
3. Tests de performance (temps de chargement < 2s)

## Recommandations

### Priorité Critique
- ✅ Migrer UserGroupsPage et GroupPermissionsPage en priorité (volumes élevés)
- ✅ Utiliser expand systématiquement pour éviter requêtes N+1
- ✅ Implémenter TablePagination avec skip/limit

### Priorité Haute
- ✅ Migrer GroupsPage et PermissionsPage pour cohérence
- ✅ Documenter le pattern de pagination backend
- ✅ Créer des exemples réutilisables

### Priorité Moyenne
- ✅ Écrire des tests property-based pour valider la conformité
- ✅ Mesurer les performances avant/après migration
- ✅ Documenter les patterns dans CONTRIBUTING.md

## Références

- **Backend Routes** : `rhBackFast/app/user_app/routes.py` (lignes 954-1964)
- **Frontend Hooks** : `hr_management/src/hooks/useUserApp.ts` (lignes 732-1246)
- **Frontend Services** : `hr_management/src/services/userAppService.ts`
- **Pages RBAC** : `hr_management/src/pages/admin/administration/rbac/`
- **Spec Design** : `hr_management/.kiro/specs/user-app-frontend-backend-alignment/design.md`
- **Spec Tasks** : `hr_management/.kiro/specs/user-app-frontend-backend-alignment/tasks.md`

## Conclusion

Les non-conformités RBAC identifiées sont **critiques** et doivent être corrigées en priorité. La migration vers la pagination backend améliorera significativement la performance et la scalabilité du système, tout en alignant le frontend avec les capacités du backend.

**Estimation** : 10-15 heures pour la section 4 complète (hooks + pages + tests)
