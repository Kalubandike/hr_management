# Plan d'Implémentation - Alignement Frontend-Backend du Module user_app

## Vue d'Ensemble

Ce plan d'implémentation vise à corriger les 7 écarts majeurs identifiés entre le backend rhBackFast et le frontend hr_management pour le module user_app. L'implémentation est organisée en 3 phases progressives : corrections critiques, fonctionnalités manquantes, et améliorations.

**Estimation totale** : 42-60 heures

## Phase 1 : Corrections Critiques (Priorité Haute)

### 1. Gestion des Services (CRUD UI)

- [-] 1.1 Créer la page ServicesPage avec Dialog CRUD
  - Créer `src/pages/admin/administration/config/ServicesPage.tsx`
  - Implémenter DataTable avec colonnes : code, titre, description
  - Implémenter Dialog pour Create/Update avec Formik
  - Ajouter actions : Create, Update, Delete avec confirmations
  - Intégrer TablePagination avec support de recherche textuelle
  - Utiliser hooks useQuery et useMutation avec invalidation
  - Implémenter gestion d'erreurs avec Toast
  - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.2, 4.3, 4.4_

- [ ]* 1.2 Écrire les tests pour ServicesPage
  - Tests unitaires : affichage liste, ouverture dialog, validation formulaire
  - Tests d'intégration : flux CRUD complet
  - _Requirements: 1.1, 4.1_

- [x] 1.3 Ajouter la route et les traductions pour Services
  - Ajouter route `/admin/administration/config/services` dans admin_routes.tsx
  - Ajouter traductions fr/en dans translation.json
  - Ajouter entrée dans le menu Sidebar (section Configuration)
  - _Requirements: 4.1_

### 2. Gestion des Postes (CRUD UI)

- [x] 2.1 Créer la page PostesPage avec Dialog CRUD
  - Créer `src/pages/admin/administration/config/PostesPage.tsx`
  - Implémenter DataTable avec colonnes : code, titre, service, description
  - Implémenter Dialog avec Dropdown pour service_id (utiliser no_pagination)
  - Utiliser expand=service pour afficher le nom du service dans la liste
  - Ajouter filtrage par service_id
  - Ajouter actions : Create, Update, Delete
  - Intégrer TablePagination avec recherche
  - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.2, 4.3, 10.1_

- [ ]* 2.2 Écrire les tests pour PostesPage
  - Tests unitaires : affichage avec expansion, filtrage par service
  - Tests d'intégration : flux CRUD avec relation service
  - _Requirements: 1.1, 4.1, 10.1_

- [x] 2.3 Ajouter la route et les traductions pour Postes
  - Ajouter route `/admin/administration/config/postes` dans admin_routes.tsx
  - Ajouter traductions fr/en
  - Ajouter entrée dans le menu Sidebar (section Configuration)
  - _Requirements: 4.1_

### 3. Utilisation Systématique de expand

- [x] 3.1 Optimiser les requêtes avec expand dans tous les hooks
  - Modifier EmployeesPage : utiliser expand=poste,poste.service,responsable
  - Modifier ContractsPage : utiliser expand=employe,employe.poste
  - Modifier DocumentsPage : utiliser expand=employe
  - Modifier UsersPage : utiliser expand=employe,groups
  - Modifier PostesPage : utiliser expand=service
  - Documenter les patterns d'expansion dans les commentaires
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ]* 3.2 Écrire le test property-based pour l'expansion des relations
  - **Property 4: Relation Expansion Completeness**
  - **Validates: Requirements 10.1**
  - Vérifier que toutes les relations spécifiées dans expand sont présentes dans la réponse
  - Utiliser fast-check avec 100 itérations minimum
  - _Requirements: 10.1_

- [x] 3.3 Checkpoint - Vérifier l'absence de requêtes N+1
  - Ensure all tests pass, ask the user if questions arise.

### 4. Conformité RBAC avec Backend (Critique)

- [x] 4.1 Refactoriser useGroups pour supporter les paramètres backend
  - Modifier `src/hooks/useUserApp.ts` - hook useGroups
  - Ajouter paramètres optionnels : skip, limit, search, ordering, expand, no_pagination
  - Modifier groupService.getAll() pour accepter params
  - Mettre à jour queryKey pour inclure les paramètres de filtrage
  - Conserver la compatibilité avec l'usage existant (params par défaut)
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.2 Refactoriser usePermissions pour supporter les paramètres backend
  - Modifier `src/hooks/useUserApp.ts` - hook usePermissions
  - Ajouter paramètres optionnels : skip, limit, search, ordering, expand, no_pagination
  - Modifier permissionService.getAll() pour accepter params
  - Mettre à jour queryKey pour inclure les paramètres de filtrage
  - Conserver la compatibilité avec l'usage existant
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.3 Refactoriser useUserGroups pour supporter les paramètres backend
  - Modifier `src/hooks/useUserApp.ts` - hook useUserGroups
  - Ajouter paramètres optionnels : skip, limit, search, ordering, expand, no_pagination
  - Modifier userGroupService (getAll, getByUser, getByGroup) pour accepter params
  - Utiliser expand=user,group pour éviter requêtes N+1
  - Mettre à jour queryKey pour inclure les paramètres de filtrage
  - Conserver la compatibilité avec l'usage existant
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.4 Refactoriser useGroupPermissions pour supporter les paramètres backend
  - Modifier `src/hooks/useUserApp.ts` - hook useGroupPermissions
  - Ajouter paramètres optionnels : skip, limit, search, ordering, expand, no_pagination
  - Modifier groupPermissionService (getAll, getByGroup) pour accepter params
  - Utiliser expand=group,permission pour éviter requêtes N+1
  - Mettre à jour queryKey pour inclure les paramètres de filtrage
  - Conserver la compatibilité avec l'usage existant
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.5 Migrer GroupsPage vers pagination backend
  - Modifier `src/pages/admin/administration/rbac/GroupsPage.tsx`
  - Remplacer filtrage client-side par paramètres backend (search, ordering)
  - Implémenter TablePagination avec skip/limit
  - Utiliser expand=users pour afficher le nombre d'utilisateurs
  - Supprimer les filtres locaux (globalFilter, sortField, sortOrder)
  - Utiliser les paramètres backend pour tri et recherche
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.6 Migrer PermissionsPage vers pagination backend
  - Modifier `src/pages/admin/administration/rbac/PermissionsPage.tsx`
  - Remplacer filtrage client-side par paramètres backend (search, ordering, resource)
  - Implémenter TablePagination avec skip/limit
  - Supprimer les filtres locaux (globalFilter, sortField, sortOrder)
  - Utiliser les paramètres backend pour tri et recherche
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.7 Migrer UserGroupsPage vers pagination backend
  - Modifier `src/pages/admin/administration/rbac/UserGroupsPage.tsx`
  - Remplacer filtrage client-side par paramètres backend (search, ordering)
  - Implémenter TablePagination avec skip/limit
  - Utiliser expand=user,group pour afficher les noms complets
  - Supprimer les filtres locaux (globalFilter, sortField, sortOrder)
  - Utiliser les paramètres backend pour tri et recherche
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.8 Migrer GroupPermissionsPage vers pagination backend
  - Modifier `src/pages/admin/administration/rbac/GroupPermissionsPage.tsx`
  - Remplacer filtrage client-side par paramètres backend (search, ordering)
  - Implémenter TablePagination avec skip/limit
  - Utiliser expand=group,permission pour afficher les noms complets
  - Supprimer les filtres locaux (globalFilter, sortField, sortOrder)
  - Utiliser les paramètres backend pour tri et recherche
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [ ]* 4.9 Écrire les tests pour les hooks RBAC refactorisés
  - Tests unitaires : vérifier que les paramètres sont passés correctement
  - Tests d'intégration : vérifier pagination, tri, recherche, expansion
  - Vérifier la compatibilité avec l'usage existant (sans paramètres)
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [ ]* 4.10 Écrire les tests pour les pages RBAC migrées
  - Tests unitaires : vérifier pagination, tri, recherche backend
  - Tests d'intégration : vérifier flux complet avec backend
  - Vérifier l'absence de filtrage client-side
  - _Requirements: 8.1, 8.2, 8.3, 10.1_

- [x] 4.11 Checkpoint - Vérifier la conformité RBAC complète
  - Ensure all tests pass, ask the user if questions arise.

## Phase 2 : Fonctionnalités Manquantes (Priorité Moyenne)

### 4. Historique des Contrats

- [x] 4.1 Créer le composant ContractHistoryTimeline
  - Créer `src/components/contracts/ContractHistoryTimeline.tsx`
  - Utiliser Timeline PrimeReact pour afficher l'historique
  - Afficher : date_modification, ancien_salaire, nouveau_salaire, delta, pourcentage
  - Afficher les modifications d'indemnités et cotisations
  - Utiliser useQuery avec contratHistoriqueService.getByContrat(contrat_id)
  - Gérer l'état de chargement et les erreurs
  - _Requirements: 9.7, 11.7_

- [x] 4.2 Intégrer ContractHistoryTimeline dans ContractDetailPage
  - Ajouter un onglet "Historique" dans ContractDetailPage
  - Afficher ContractHistoryTimeline dans l'onglet
  - _Requirements: 9.7, 11.7_

- [ ]* 4.3 Écrire les tests pour ContractHistoryTimeline
  - Tests unitaires : affichage timeline, calcul delta et pourcentage
  - Tests d'intégration : chargement données depuis API
  - _Requirements: 9.7_

- [x] 4.4 Checkpoint - Vérifier l'historique des contrats
  - Ensure all tests pass, ask the user if questions arise.

### 5. Gestion Avancée des Documents

- [x] 5.1 Créer le composant DocumentVersionsDialog
  - Créer `src/components/documents/DocumentVersionsDialog.tsx`
  - Afficher DataTable avec colonnes : version_number, uploaded_at, uploaded_by, file_size
  - Ajouter actions : Download, Restore (avec confirmation)
  - Ajouter mode comparaison : sélection de 2 versions avec Checkbox
  - Ajouter bouton "Comparer" qui navigue vers DocumentComparisonPage
  - Utiliser documentService.getVersions(document_id)
  - _Requirements: 9.4_

- [x] 5.2 Créer le composant DocumentAccessLogsDialog
  - Créer `src/components/documents/DocumentAccessLogsDialog.tsx`
  - Afficher DataTable avec colonnes : timestamp, user, access_type, ip_address, device
  - Utiliser Tags colorés par type d'accès (VIEW: blue, DOWNLOAD: green, EDIT: orange, DELETE: red)
  - Ajouter filtrage par access_type et user
  - Utiliser documentService.getAccessLogs(document_id)
  - _Requirements: 9.4_

- [x] 5.3 Créer la page DocumentComparisonPage
  - Créer `src/pages/admin/hr/documents/DocumentComparisonPage.tsx`
  - Afficher comparaison côte à côte de 2 versions (version1_id, version2_id en query params)
  - Utiliser documentService.compareVersions(document_id, version1_id, version2_id)
  - Highlight des différences de métadonnées
  - Afficher les métadonnées des 2 versions
  - Ajouter bouton retour vers DocumentDetailPage
  - _Requirements: 9.4_

- [x] 5.4 Intégrer les dialogs dans DocumentDetailPage
  - Ajouter bouton "Versions" qui ouvre DocumentVersionsDialog
  - Ajouter bouton "Logs d'accès" qui ouvre DocumentAccessLogsDialog
  - Ajouter route pour DocumentComparisonPage
  - _Requirements: 9.4_

- [ ]* 5.5 Écrire les tests pour les composants de documents avancés
  - Tests unitaires : affichage versions, logs, comparaison
  - Tests d'intégration : flux complet de gestion des versions
  - _Requirements: 9.4_

- [x] 5.6 Checkpoint - Vérifier la gestion avancée des documents
  - Ensure all tests pass, ask the user if questions arise.

### 6. Rapport de Paie

- [x] 6.1 Créer la page PayrollReportPage
  - Créer `src/pages/admin/hr/reports/PayrollReportPage.tsx`
  - Implémenter filtres : service_id (Dropdown), date_debut, date_fin (Calendar)
  - Ajouter bouton "Générer le rapport"
  - Afficher prévisualisation du rapport avec DataTable
  - Afficher statistiques : total salaires, par service, par type de contrat
  - Ajouter boutons d'export : PDF, Excel (utiliser contratService.getPayrollReport)
  - Gérer l'état de chargement et les erreurs
  - _Requirements: 9.6_

- [x] 6.2 Ajouter la route et les traductions pour PayrollReport
  - Ajouter route `/admin/hr/reports/payroll` dans hr_routes.tsx
  - Ajouter traductions fr/en
  - Ajouter entrée dans le menu Sidebar (section Rapports)
  - _Requirements: 9.6_

- [ ]* 6.3 Écrire les tests pour PayrollReportPage
  - Tests unitaires : filtrage, génération rapport, export
  - Tests d'intégration : flux complet de génération et export
  - _Requirements: 9.6_

- [x] 6.4 Checkpoint - Vérifier toutes les fonctionnalités avancées
  - Ensure all tests pass, ask the user if questions arise.

## Phase 3 : Améliorations (Priorité Basse)

### 7. Permissions Effectives

- [x] 7.1 Créer le composant UserEffectivePermissionsPanel
  - Créer `src/components/rbac/UserEffectivePermissionsPanel.tsx`
  - Afficher DataTable avec colonnes : permission, resource, action, source (groupe)
  - Utiliser groupPermissionService.getUserEffectivePermissions(user_id)
  - Ajouter filtrage par resource
  - Ajouter recherche de permissions
  - Afficher Tags pour les sources (groupes)
  - _Requirements: 7.6_

- [x] 7.2 Intégrer UserEffectivePermissionsPanel dans UserDetailPage
  - Ajouter un onglet "Permissions Effectives" dans UserDetailPage
  - Afficher UserEffectivePermissionsPanel dans l'onglet
  - _Requirements: 7.6_

- [ ]* 7.3 Écrire les tests pour UserEffectivePermissionsPanel
  - Tests unitaires : affichage permissions, filtrage, recherche
  - Tests d'intégration : chargement depuis API
  - _Requirements: 7.6_

### 8. Optimisations

- [x] 8.1 Améliorer la gestion du cache React Query
  - Configurer staleTime et cacheTime appropriés pour chaque entité
  - Implémenter prefetching pour les pages de détail
  - Optimiser les stratégies d'invalidation (invalidateQueries vs setQueryData)
  - Documenter les stratégies de cache dans les commentaires
  - _Requirements: 12.1, 12.2_

- [x] 8.2 Optimiser les re-renders des composants
  - Utiliser React.memo pour les composants lourds
  - Utiliser useMemo et useCallback pour les calculs coûteux
  - Vérifier les dépendances des useEffect
  - Mesurer les performances avec React DevTools Profiler
  - _Requirements: 12.1, 12.2_

- [ ]* 8.3 Écrire les tests de performance
  - Tests de temps de chargement (< 2s pour les listes)
  - Tests de temps de réponse des mutations (< 1s)
  - Tests de mémoire (pas de fuites)
  - _Requirements: 12.1_

### 9. Tests Property-Based

- [ ]* 9.1 Écrire le test property-based pour l'alignement des schémas
  - **Property 1: Schema Type Alignment**
  - **Validates: Requirements 6.1, 6.2**
  - Vérifier que tous les champs Pydantic ont un équivalent TypeScript avec type compatible
  - Utiliser fast-check avec 100 itérations
  - _Requirements: 6.1, 6.2_

- [ ]* 9.2 Écrire le test property-based pour la conversion de pagination
  - **Property 2: Pagination Conversion Correctness**
  - **Validates: Requirements 8.1**
  - Vérifier que skip = (page - 1) × limit pour toutes les valeurs valides
  - Utiliser fast-check avec 100 itérations
  - _Requirements: 8.1_

- [ ]* 9.3 Écrire le test property-based pour les paramètres de tri
  - **Property 3: Ordering Parameter Preservation**
  - **Validates: Requirements 8.2**
  - Vérifier que les paramètres de tri sont préservés correctement
  - Vérifier le préfixe "-" pour le tri descendant
  - Utiliser fast-check avec 100 itérations
  - _Requirements: 8.2_

- [ ]* 9.4 Écrire le test property-based pour la correspondance des endpoints
  - **Property 5: API Endpoint Correspondence**
  - **Validates: Requirements 14.1**
  - Vérifier que tous les endpoints backend ont une entrée dans API_ENDPOINTS
  - Vérifier la correspondance des méthodes HTTP
  - _Requirements: 14.1_

- [ ]* 9.5 Écrire le test property-based pour la gestion d'erreurs
  - **Property 6: Error Handling Consistency**
  - **Validates: Requirements 15.1**
  - Vérifier que toutes les erreurs passent par handleAPIError
  - Vérifier le format des messages d'erreur
  - Utiliser fast-check avec 100 itérations
  - _Requirements: 15.1_

### 10. Documentation

- [x] 10.1 Documenter les patterns établis
  - Créer `docs/patterns/dialog-crud-pattern.md` avec exemples
  - Créer `docs/patterns/page-crud-pattern.md` avec exemples
  - Créer `docs/patterns/pagination-pattern.md` avec exemples
  - Créer `docs/patterns/expansion-pattern.md` avec exemples
  - Créer `docs/patterns/rbac-pattern.md` avec exemples
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 10.2 Créer des exemples de code réutilisables
  - Créer `src/examples/DialogCRUDExample.tsx`
  - Créer `src/examples/PageCRUDExample.tsx`
  - Créer `src/examples/PaginationExample.tsx`
  - Créer `src/examples/ExpansionExample.tsx`
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [x] 10.3 Créer le guide de contribution
  - Créer `CONTRIBUTING.md` avec conventions de nommage
  - Documenter la structure des dossiers
  - Documenter les workflows de développement
  - Documenter les processus de test
  - _Requirements: 12.7_

- [x] 10.4 Checkpoint final - Vérifier la complétude
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Les tâches marquées avec `*` sont optionnelles et peuvent être sautées pour un MVP plus rapide
- Chaque tâche référence les exigences spécifiques pour la traçabilité
- Les checkpoints permettent une validation incrémentale
- Les tests property-based valident les propriétés universelles de correctness
- Les tests unitaires valident les cas spécifiques et les cas limites
- L'estimation totale est de 42-60 heures réparties sur 3 phases
- **IMPORTANT**: La section 4 (Conformité RBAC) est critique car les pages RBAC actuelles chargent toutes les données en mémoire et font du filtrage client-side, ce qui pose des problèmes de performance et de scalabilité

## Dépendances entre Tâches

- Phase 1 doit être complétée avant Phase 2
- Tâche 1.1-1.3 (Services) doit être complétée avant 2.1-2.3 (Postes)
- Tâche 3.1 (expand) doit être complétée avant toutes les tâches de Phase 2
- Tâche 4.1-4.4 (hooks RBAC) doit être complétée avant 4.5-4.8 (pages RBAC)
- Phase 3 peut être démarrée après Phase 2
- Les tâches de documentation (10.x) peuvent être faites en parallèle

## Critères de Succès

**Phase 1 complétée** :

- ✅ Services et Postes créables/modifiables via UI
- ✅ Toutes les requêtes utilisent expand approprié
- ✅ Pas de requêtes N+1 détectées
- ✅ Pages RBAC utilisent pagination backend (pas de filtrage client-side)
- ✅ Hooks RBAC supportent tous les paramètres backend (skip, limit, search, ordering, expand)

**Phase 2 complétée** :

- ✅ Historique des contrats visible et complet
- ✅ Gestion des versions de documents fonctionnelle
- ✅ Logs d'accès aux documents traçables
- ✅ Rapport de paie exportable (PDF/Excel)

**Phase 3 complétée** :

- ✅ Permissions effectives affichées correctement
- ✅ Performance améliorée (temps de chargement < 2s)
- ✅ Documentation complète et à jour
- ✅ Tous les tests property-based passent avec 100 itérations
