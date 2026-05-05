# 🔐 Implémentation RBAC Complète

## 📋 Vue d'Ensemble

Ce document décrit l'implémentation complète du système RBAC (Role-Based Access Control) pour l'application HR Management.

## 🏗️ Architecture

### Backend (rhBackFast)

#### Modèles RBAC
- **User**: Compte utilisateur avec flags (is_superuser, is_staff, is_active)
- **Group**: Rôles/groupes avec code unique
- **Permission**: Permissions granulaires (resource + action)
- **UserGroup**: Assignation utilisateur-groupe
- **GroupPermission**: Permissions par groupe
- **ServiceGroup**: Liaison Service-Group (postes)

#### Endpoints Clés
```
POST   /auth/login                                    # Authentification
POST   /auth/refresh                                  # Refresh token
GET    /group-permissions/users/{user_id}/permissions # Permissions effectives
GET    /groups                                        # Liste des groupes
GET    /permissions                                   # Liste des permissions
POST   /user-groups                                   # Assigner utilisateur à groupe
POST   /group-permissions                             # Assigner permission à groupe
```

### Frontend (hr_management)

#### Services
- **AuthService** (`src/services/authService.ts`): Gestion de l'authentification JWT
- **RBACService** (`src/services/rbacService.ts`): Logique RBAC centralisée
- **SecurityService** (`src/services/securityService.ts`): Sécurité et rate limiting

#### Contexte
- **AuthContext** (`src/contexts/AuthContext.tsx`): État global d'authentification et permissions

#### Hooks
- **useRBAC** (`src/hooks/useRBAC.ts`): Hook principal pour vérifications RBAC
- **usePermission**: Hook simple pour vérifier une permission
- **useGroup**: Hook simple pour vérifier l'appartenance à un groupe

#### Composants
- **ProtectedRoute** (`src/components/ProtectedRoute.tsx`): Protection des routes
- **PermissionGuard** (`src/components/PermissionGuard.tsx`): Protection des composants
- **Can/Cannot**: Composants shorthand pour vérifications rapides
- **UnauthorizedPage**: Page 403 personnalisée

## 🚀 Utilisation

### 1. Protection des Routes

#### Route avec permission unique
```tsx
import { ProtectedRoute } from '@/components/ProtectedRoute';

<ProtectedRoute requiredPermission={{ resource: 'employee', action: 'read' }}>
  <EmployeeListPage />
</ProtectedRoute>
```

#### Route avec permissions multiples (any)
```tsx
<ProtectedRoute
  requiredPermissions={[
    { resource: 'employee', action: 'create' },
    { resource: 'employee', action: 'update' },
  ]}
>
  <EmployeeManagementPage />
</ProtectedRoute>
```

#### Route avec permissions multiples (all)
```tsx
<ProtectedRoute
  requiredPermissions={[
    { resource: 'salary', action: 'read' },
    { resource: 'salary', action: 'update' },
  ]}
  requireAllPermissions={true}
>
  <SalaryManagementPage />
</ProtectedRoute>
```

#### Route avec groupe requis
```tsx
<ProtectedRoute requiredGroups={['HR_MANAGER', 'HR_ADMIN']}>
  <HRDashboard />
</ProtectedRoute>
```

#### Route SuperAdmin uniquement
```tsx
<ProtectedRoute requireSuperAdmin={true}>
  <SystemSettings />
</ProtectedRoute>
```

### 2. Protection des Composants

#### Masquer un bouton sans permission
```tsx
import { PermissionGuard } from '@/components/PermissionGuard';

<PermissionGuard permission={{ resource: 'employee', action: 'create' }}>
  <Button label="Créer Employé" icon="pi pi-plus" />
</PermissionGuard>
```

#### Désactiver un bouton sans permission
```tsx
<PermissionGuard
  permission={{ resource: 'employee', action: 'delete' }}
  disableWhenUnauthorized={true}
  hideWhenUnauthorized={false}
  unauthorizedTooltip="Vous n'avez pas la permission de supprimer"
>
  <Button label="Supprimer" icon="pi pi-trash" severity="danger" />
</PermissionGuard>
```

#### Afficher un contenu alternatif
```tsx
<PermissionGuard
  permission={{ resource: 'salary', action: 'read' }}
  fallback={<span>***</span>}
>
  <span>{salary.toLocaleString()} FCFA</span>
</PermissionGuard>
```

#### Utiliser Can/Cannot (shorthand)
```tsx
import { Can, Cannot } from '@/components/PermissionGuard';

<Can resource="employee" action="update">
  <Button label="Modifier" />
</Can>

<Cannot resource="employee" action="update">
  <div className="p-message p-message-info">
    Mode lecture seule
  </div>
</Cannot>
```

### 3. Utilisation du Hook useRBAC

#### Vérifications de base
```tsx
import { useRBAC } from '@/hooks/useRBAC';

const MyComponent = () => {
  const { can, cannot, hasGroup, isSuperAdmin } = useRBAC();

  return (
    <div>
      {can('employee', 'create') && (
        <Button label="Créer" />
      )}
      
      {cannot('employee', 'delete') && (
        <Message severity="info" text="Vous ne pouvez pas supprimer" />
      )}
      
      {hasGroup('HR_MANAGER') && (
        <Button label="Approuver" />
      )}
      
      {isSuperAdmin && (
        <Button label="Admin Actions" />
      )}
    </div>
  );
};
```

#### Vérifications multiples
```tsx
const { hasAnyPermission, hasAllPermissions } = useRBAC();

// Vérifier si l'utilisateur a AU MOINS UNE de ces permissions
const canManage = hasAnyPermission([
  { resource: 'employee', action: 'create' },
  { resource: 'employee', action: 'update' },
  { resource: 'employee', action: 'delete' },
]);

// Vérifier si l'utilisateur a TOUTES ces permissions
const canFullyManage = hasAllPermissions([
  { resource: 'salary', action: 'read' },
  { resource: 'salary', action: 'update' },
]);
```

#### Vérifier plusieurs permissions à la fois
```tsx
const { checkPermissions } = useRBAC();

const permissions = checkPermissions({
  canView: { resource: 'employee', action: 'read' },
  canEdit: { resource: 'employee', action: 'update' },
  canDelete: { resource: 'employee', action: 'delete' },
  canViewSalary: { resource: 'salary', action: 'read' },
});

// Utilisation
if (permissions.canView) { /* ... */ }
if (permissions.canEdit) { /* ... */ }
```

#### Permissions communes pré-calculées
```tsx
const {
  canViewEmployees,
  canCreateEmployees,
  canUpdateEmployees,
  canDeleteEmployees,
  canViewUsers,
  canManageGroups,
} = useRBAC();

// Ces permissions sont memoized pour de meilleures performances
```

### 4. Hooks Simples

#### usePermission
```tsx
import { usePermission } from '@/hooks/useRBAC';

const QuickButton = () => {
  const canCreate = usePermission('employee', 'create');
  
  if (!canCreate) return null;
  
  return <Button label="Quick Create" />;
};
```

#### useGroup
```tsx
import { useGroup } from '@/hooks/useRBAC';

const ManagerTools = () => {
  const isManager = useGroup('HR_MANAGER');
  
  if (!isManager) return null;
  
  return <div>Manager Tools</div>;
};
```

## 📊 Structure des Permissions

### Format des Permissions
```typescript
{
  resource: string,  // Ex: 'employee', 'salary', 'user'
  action: string     // Ex: 'create', 'read', 'update', 'delete'
}
```

### Ressources Disponibles
- **employee**: Employés
- **contract**: Contrats
- **document**: Documents
- **salary**: Salaires
- **payroll**: Paie
- **period**: Périodes de paie
- **deduction**: Retenues
- **alert**: Alertes
- **payslip**: Bulletins de paie
- **user**: Utilisateurs
- **group**: Groupes/Rôles
- **permission**: Permissions
- **service**: Services/Départements
- **report**: Rapports

### Actions Standard
- **create**: Créer une nouvelle ressource
- **read**: Lire/Consulter une ressource
- **update**: Modifier une ressource existante
- **delete**: Supprimer une ressource

## 🔑 Groupes/Rôles Prédéfinis

### Groupes HR
- **HR_MANAGER**: Manager RH (accès complet HR)
- **HR_ADMIN**: Administrateur RH
- **HR_AGENT**: Agent RH (lecture seule)

### Groupes Paie
- **PAYROLL_MANAGER**: Manager Paie (accès complet paie)
- **PAYROLL_AGENT**: Agent Paie (lecture seule)

### Groupes Administration
- **ADMIN**: Administrateur système
- **AUDITOR**: Auditeur (accès lecture audit logs)

## 🛡️ Sécurité

### Niveaux de Sécurité

1. **SuperAdmin Bypass**: Les SuperAdmin (is_superuser=true) contournent toutes les vérifications
2. **Staff Check**: Certaines routes nécessitent is_staff=true
3. **Permission Check**: Vérification des permissions spécifiques
4. **Group Check**: Vérification de l'appartenance aux groupes
5. **Custom Check**: Logique personnalisée

### Ordre de Vérification
```
1. Authentification (isAuthenticated)
2. SuperAdmin (bypass all)
3. Staff requirement
4. Permission checks
5. Group checks
6. Custom checks
```

### Cache des Permissions
- **Durée**: 15 minutes
- **Stockage**: localStorage
- **Invalidation**: Au logout ou manuellement via RBACService.clearCache()

### Brute Force Protection
- **Tentatives max**: 5
- **Lockout**: 15 minutes
- **Géré par**: SecurityService

## 📝 Configuration des Routes

Le fichier `src/config/routePermissions.ts` centralise toutes les permissions requises par route:

```typescript
export const hrRoutePermissions: RoutePermissionConfig[] = [
  {
    path: '/hr/employees',
    permission: { resource: 'employee', action: 'read' },
  },
  {
    path: '/hr/employees/create',
    permission: { resource: 'employee', action: 'create' },
  },
  // ...
];
```

## 🔄 Flux d'Authentification

### Login
```
1. User entre email/password
2. AuthService.login() appelle l'API
3. Backend retourne JWT tokens + user data
4. Tokens stockés dans localStorage
5. RBACService.fetchUserPermissions() charge les permissions
6. Permissions et groupes stockés dans AuthContext
7. Permissions cachées dans localStorage (15 min)
8. User redirigé vers dashboard
```

### Vérification de Permission
```
1. Composant appelle useRBAC().can('resource', 'action')
2. Hook vérifie si user est SuperAdmin (bypass)
3. Hook vérifie dans le tableau permissions
4. Retourne true/false
5. Composant affiche/masque selon résultat
```

### Refresh Token
```
1. Toutes les 5 minutes, AuthContext vérifie l'expiration
2. Si token expire dans < 5 min, auto-refresh
3. AuthService.refreshToken() appelle l'API
4. Nouveau access token stocké
5. User data mis à jour
6. Session continue sans interruption
```

## 🧪 Tests et Validation

### Vérifier les Permissions d'un Utilisateur
```typescript
// Dans la console du navigateur
import { RBACService } from '@/services/rbacService';

const cached = RBACService.getCachedPermissions();
console.log('Permissions:', cached?.permissions);
console.log('Groups:', cached?.groups);
```

### Tester une Route Protégée
1. Se connecter avec un utilisateur
2. Naviguer vers une route protégée
3. Vérifier la redirection si pas de permission
4. Vérifier l'affichage de la page si permission OK

### Tester un Composant Protégé
1. Afficher une page avec composants protégés
2. Vérifier que les boutons/sections sont masqués/désactivés
3. Se connecter avec un utilisateur ayant les permissions
4. Vérifier que les composants sont maintenant visibles

## 📚 Exemples Complets

Voir le fichier `src/utils/rbacExamples.tsx` pour des exemples complets d'utilisation.

## 🔧 Maintenance

### Ajouter une Nouvelle Permission
1. Créer la permission dans le backend (table Permission)
2. Assigner la permission aux groupes appropriés (GroupPermission)
3. Ajouter la route dans `routePermissions.ts`
4. Utiliser dans les composants avec ProtectedRoute ou PermissionGuard

### Ajouter un Nouveau Groupe
1. Créer le groupe dans le backend (table Group)
2. Assigner les permissions au groupe (GroupPermission)
3. Assigner les utilisateurs au groupe (UserGroup)
4. Utiliser dans les composants avec requiredGroups

### Déboguer les Permissions
```typescript
// Activer les logs détaillés
localStorage.setItem('DEBUG_RBAC', 'true');

// Dans AuthContext ou RBACService, ajouter:
if (localStorage.getItem('DEBUG_RBAC')) {
  console.log('Permission check:', resource, action, result);
}
```

## ⚠️ Points d'Attention

1. **Ne jamais se fier uniquement au frontend**: Le backend doit TOUJOURS vérifier les permissions
2. **SuperAdmin bypass**: Les SuperAdmin contournent toutes les vérifications
3. **Cache des permissions**: Peut être obsolète, se rafraîchit toutes les 15 minutes
4. **Permissions vs Groups**: Préférer les permissions pour la granularité, les groupes pour les rôles
5. **Performance**: Les hooks sont memoized, mais éviter les vérifications dans les boucles

## 🎯 Checklist d'Implémentation

- [x] Services RBAC (AuthService, RBACService, SecurityService)
- [x] Contexte d'authentification (AuthContext)
- [x] Hooks RBAC (useRBAC, usePermission, useGroup)
- [x] Composants de protection (ProtectedRoute, PermissionGuard)
- [x] Configuration des routes (routePermissions.ts)
- [x] Chargement des permissions au login
- [x] Cache des permissions
- [x] Page 403 Unauthorized
- [x] Documentation complète
- [x] Exemples d'utilisation

## 📞 Support

Pour toute question ou problème:
1. Consulter ce document
2. Voir les exemples dans `rbacExamples.tsx`
3. Vérifier les logs de la console
4. Contacter l'équipe de développement

---

**Version**: 1.0.0  
**Date**: 2026-02-20  
**Auteur**: Kiro AI Assistant
