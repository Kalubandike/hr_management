# Document d'Exigences - Alignement Frontend-Backend du Module user_app

## Introduction

Ce document définit les exigences pour l'analyse complète et l'alignement entre le module user_app du backend rhBackFast et son implémentation frontend hr_management. L'objectif est d'identifier les écarts, les fonctionnalités manquantes, et d'assurer une conformité totale entre les deux couches en suivant les patterns établis dans les specs user-management-system et conge-management-system.

## Glossaire

- **Module_user_app**: Le module backend rhBackFast contenant les modèles, schémas, routes et services pour la gestion des utilisateurs, employés, contrats, documents et RBAC
- **Frontend_hr_management**: L'application React/TypeScript utilisant PrimeReact, React Query et Redux pour l'interface utilisateur
- **Entité_Backend**: Un modèle SQLAlchemy défini dans models.py (Service, Group, User, Employe, Contrat, Document, Permission, GroupPermission, UserGroup, ServiceGroup)
- **Route_API**: Un endpoint FastAPI exposé dans routes.py avec support de pagination, expansion et filtrage
- **Service_Frontend**: Un service TypeScript dans userAppService.ts consommant les routes API backend
- **Composant_UI**: Une page ou dialog React implémentant le CRUD d'une entité
- **Pattern_Dialog**: Interface CRUD pour entités avec ≤4 colonnes (Service, Group, Permission)
- **Pattern_Page**: Interface CRUD pour entités avec >4 colonnes (Employe, Contrat, Document, User)
- **Expansion**: Fonctionnalité backend permettant de charger les relations (expand=poste,responsable)
- **RBAC**: Contrôle d'accès basé sur les rôles (Role-Based Access Control)

## Exigences

### Exigence 1: Analyse Complète des Entités Backend

**User Story:** En tant qu'analyste technique, je veux identifier toutes les entités backend du module user_app, afin de vérifier leur implémentation frontend correspondante.

#### Critères d'Acceptation

1. QUAND l'analyse est effectuée, LE Système DOIT lister toutes les entités définies dans models.py (Service, Group, User, Employe, Contrat, Document, Permission, GroupPermission, UserGroup, ServiceGroup)
2. POUR CHAQUE entité backend, LE Système DOIT identifier le nombre de colonnes/champs
3. POUR CHAQUE entité backend, LE Système DOIT déterminer le pattern UI approprié (Dialog si ≤4 colonnes, Page si >4 colonnes)
4. POUR CHAQUE entité backend, LE Système DOIT lister toutes les relations SQLAlchemy définies
5. POUR CHAQUE entité backend, LE Système DOIT identifier les contraintes de validation (CheckConstraint, UniqueConstraint)
6. LE Système DOIT documenter les propriétés calculées (@property) et méthodes spéciales (__str__)

### Exigence 2: Analyse Complète des Routes API Backend

**User Story:** En tant qu'analyste technique, je veux identifier toutes les routes API exposées par le backend, afin de vérifier leur consommation par le frontend.

#### Critères d'Acceptation

1. QUAND l'analyse est effectuée, LE Système DOIT lister toutes les routes définies dans routes.py avec leurs méthodes HTTP (GET, POST, PUT, DELETE)
2. POUR CHAQUE route, LE Système DOIT identifier les paramètres de requête supportés (skip, limit, ordering, expand, search, filtres spécifiques)
3. POUR CHAQUE route, LE Système DOIT identifier les schémas Pydantic utilisés pour la validation (request/response)
4. POUR CHAQUE route, LE Système DOIT vérifier le support de pagination (skip/limit, no_pagination)
5. POUR CHAQUE route, LE Système DOIT vérifier le support d'expansion des relations (expand parameter)
6. POUR CHAQUE route, LE Système DOIT identifier les permissions RBAC requises (require_permission decorator)
7. LE Système DOIT identifier les routes spéciales (export, statistics, bulk operations, custom endpoints)

### Exigence 3: Analyse Complète des Services Frontend

**User Story:** En tant qu'analyste technique, je veux identifier tous les services frontend dans userAppService.ts, afin de vérifier leur alignement avec les routes backend.

#### Critères d'Acceptation

1. QUAND l'analyse est effectuée, LE Système DOIT lister tous les services définis dans userAppService.ts (serviceService, posteService, employeService, contratService, documentService, userService, groupService, permissionService, userGroupService, groupPermissionService)
2. POUR CHAQUE service frontend, LE Système DOIT identifier les méthodes CRUD implémentées (getAll, getById, create, update, delete)
3. POUR CHAQUE service frontend, LE Système DOIT identifier les méthodes spéciales (search, getByX, getWithFilters, export, statistics)
4. POUR CHAQUE service frontend, LE Système DOIT vérifier le support de pagination (page/limit conversion vers skip/limit)
5. POUR CHAQUE service frontend, LE Système DOIT vérifier le support d'expansion (expand parameter)
6. POUR CHAQUE service frontend, LE Système DOIT vérifier la gestion d'erreurs (handleAPIError)
7. LE Système DOIT identifier les services frontend manquants pour les routes backend existantes

### Exigence 4: Analyse Complète des Composants UI Frontend

**User Story:** En tant qu'analyste technique, je veux identifier tous les composants UI implémentés, afin de vérifier la couverture complète des entités backend.

#### Critères d'Acceptation

1. QUAND l'analyse est effectuée, LE Système DOIT lister toutes les pages dans src/pages/admin/hr/, src/pages/admin/administration/
2. POUR CHAQUE entité backend, LE Système DOIT vérifier l'existence d'une page de liste (XxxPage.tsx)
3. POUR CHAQUE entité backend, LE Système DOIT vérifier l'existence d'un formulaire de création/édition (XxxFormPage.tsx ou Dialog)
4. POUR CHAQUE entité backend, LE Système DOIT vérifier l'existence d'une page de détail (XxxDetailPage.tsx)
5. POUR CHAQUE composant UI, LE Système DOIT vérifier l'utilisation des hooks React Query (useQuery, useMutation)
6. POUR CHAQUE composant UI, LE Système DOIT vérifier l'utilisation du hook useRBAC pour les permissions
7. POUR CHAQUE composant UI, LE Système DOIT vérifier le respect des patterns établis (Dialog vs Page, TablePagination, expand support)

### Exigence 5: Identification des Écarts Backend-Frontend

**User Story:** En tant qu'analyste technique, je veux identifier tous les écarts entre backend et frontend, afin de planifier les corrections nécessaires.

#### Critères d'Acceptation

1. QUAND l'analyse est effectuée, LE Système DOIT identifier les entités backend sans implémentation frontend
2. QUAND l'analyse est effectuée, LE Système DOIT identifier les routes backend non consommées par le frontend
3. QUAND l'analyse est effectuée, LE Système DOIT identifier les champs backend manquants dans les types TypeScript
4. QUAND l'analyse est effectuée, LE Système DOIT identifier les relations backend non exploitées dans le frontend (expand non utilisé)
5. QUAND l'analyse est effectuée, LE Système DOIT identifier les fonctionnalités backend manquantes dans l'UI (export, statistics, bulk operations)
6. QUAND l'analyse est effectuée, LE Système DOIT identifier les incohérences de nommage entre backend et frontend
7. QUAND l'analyse est effectuée, LE Système DOIT identifier les patterns UI non respectés (Dialog vs Page)

### Exigence 6: Vérification de la Conformité des Schémas de Données

**User Story:** En tant qu'analyste technique, je veux vérifier la conformité des types TypeScript avec les schémas Pydantic, afin d'assurer la cohérence des données.

#### Critères d'Acceptation

1. POUR CHAQUE schéma Pydantic (schemas.py), LE Système DOIT vérifier l'existence d'une interface TypeScript correspondante
2. POUR CHAQUE champ Pydantic, LE Système DOIT vérifier la présence du champ TypeScript avec le type approprié
3. POUR CHAQUE validation Pydantic (Field constraints), LE Système DOIT vérifier l'existence de validation frontend correspondante
4. POUR CHAQUE relation backend, LE Système DOIT vérifier la définition TypeScript des objets imbriqués
5. POUR CHAQUE enum backend, LE Système DOIT vérifier l'existence des constantes TypeScript correspondantes (SEXE_OPTIONS, STATUT_EMPLOI_OPTIONS, etc.)
6. LE Système DOIT identifier les champs optionnels/requis incohérents entre backend et frontend

### Exigence 7: Vérification de l'Intégration RBAC

**User Story:** En tant qu'analyste technique, je veux vérifier l'intégration complète du système RBAC, afin d'assurer le contrôle d'accès approprié.

#### Critères d'Acceptation

1. POUR CHAQUE route backend avec require_permission, LE Système DOIT vérifier l'utilisation de useRBAC dans le composant frontend correspondant
2. POUR CHAQUE action UI (create, update, delete), LE Système DOIT vérifier la vérification de permission avant affichage
3. LE Système DOIT vérifier l'existence d'une page de gestion des groupes (GroupsPage.tsx)
4. LE Système DOIT vérifier l'existence d'une page de gestion des permissions (PermissionsPage.tsx)
5. LE Système DOIT vérifier l'existence d'une page de matrice groupe-permissions (GroupPermissionsPage.tsx)
6. LE Système DOIT vérifier l'existence d'une page d'assignation utilisateur-groupe (UserGroupsPage.tsx)
7. LE Système DOIT vérifier l'implémentation du composant GroupPermissionMatrix pour la gestion visuelle des permissions

### Exigence 8: Vérification des Patterns de Pagination et Filtrage

**User Story:** En tant qu'analyste technique, je veux vérifier l'implémentation correcte de la pagination et du filtrage, afin d'assurer la cohérence avec les patterns backend.

#### Critères d'Acceptation

1. POUR CHAQUE liste frontend, LE Système DOIT vérifier l'utilisation de TablePagination avec conversion page/limit vers skip/limit
2. POUR CHAQUE liste frontend, LE Système DOIT vérifier le support de no_pagination=true pour les dropdowns de filtres
3. POUR CHAQUE liste frontend, LE Système DOIT vérifier le support de ordering (tri ascendant/descendant)
4. POUR CHAQUE liste frontend, LE Système DOIT vérifier le support de search (recherche textuelle)
5. POUR CHAQUE liste frontend, LE Système DOIT vérifier le support des filtres spécifiques à l'entité
6. POUR CHAQUE liste frontend, LE Système DOIT vérifier le support d'expansion des relations (expand parameter)
7. LE Système DOIT vérifier la normalisation des réponses backend (results/total vs items/total)

### Exigence 9: Vérification des Fonctionnalités Avancées

**User Story:** En tant qu'analyste technique, je veux vérifier l'implémentation des fonctionnalités avancées, afin d'assurer une couverture complète.

#### Critères d'Acceptation

1. POUR l'entité Employe, LE Système DOIT vérifier l'implémentation de la création multi-étapes (EmployeeMultiStepCreationPage.tsx)
2. POUR l'entité Contrat, LE Système DOIT vérifier l'implémentation du calcul automatique de salaire
3. POUR l'entité Document, LE Système DOIT vérifier l'implémentation de l'upload de fichiers
4. POUR l'entité Document, LE Système DOIT vérifier l'implémentation de la gestion des versions
5. POUR l'entité Document, LE Système DOIT vérifier l'implémentation du suivi des documents expirants
6. POUR les entités avec export, LE Système DOIT vérifier l'implémentation de l'export en PDF/Excel/CSV
7. POUR les entités avec statistiques, LE Système DOIT vérifier l'implémentation des pages de statistiques/dashboard

### Exigence 10: Vérification de la Gestion des Relations

**User Story:** En tant qu'analyste technique, je veux vérifier l'exploitation correcte des relations backend, afin d'optimiser les performances et l'UX.

#### Critères d'Acceptation

1. POUR la relation Employe.poste (ServiceGroup), LE Système DOIT vérifier l'utilisation de expand=poste,poste.service,poste.group
2. POUR la relation Employe.responsable, LE Système DOIT vérifier l'utilisation de expand=responsable
3. POUR la relation Employe.contrats, LE Système DOIT vérifier l'affichage de la liste des contrats dans EmployeeDetailPage
4. POUR la relation Employe.documents, LE Système DOIT vérifier l'affichage de la liste des documents dans EmployeeDetailPage
5. POUR la relation User.employe, LE Système DOIT vérifier l'utilisation de expand=employe
6. POUR la relation User.user_groups, LE Système DOIT vérifier l'affichage des groupes assignés
7. POUR la relation Group.group_permissions, LE Système DOIT vérifier l'affichage de la matrice de permissions

### Exigence 11: Vérification de l'Audit et Traçabilité

**User Story:** En tant qu'analyste technique, je veux vérifier l'implémentation complète du système d'audit, afin d'assurer la traçabilité des actions.

#### Critères d'Acceptation

1. LE Système DOIT vérifier l'existence de AuditLogsPage.tsx pour la consultation des logs
2. LE Système DOIT vérifier l'utilisation de auditedService pour wrapper les services avec logging automatique
3. POUR CHAQUE action CRUD, LE Système DOIT vérifier l'enregistrement d'un log d'audit
4. LE Système DOIT vérifier le support des filtres d'audit (user_id, action, resource_type, date_range)
5. LE Système DOIT vérifier l'implémentation de l'export des logs d'audit
6. LE Système DOIT vérifier l'affichage des statistiques d'audit (actions par type, par utilisateur, par ressource)
7. LE Système DOIT vérifier l'affichage de l'historique des modifications pour les entités critiques (Contrat, Employe)

### Exigence 12: Identification des Améliorations Nécessaires

**User Story:** En tant qu'analyste technique, je veux proposer des améliorations pour assurer la conformité totale, afin de guider l'implémentation.

#### Critères d'Acceptation

1. POUR CHAQUE écart identifié, LE Système DOIT proposer une solution d'implémentation
2. POUR CHAQUE fonctionnalité manquante, LE Système DOIT estimer la complexité (faible, moyenne, élevée)
3. POUR CHAQUE amélioration proposée, LE Système DOIT référencer les specs existantes (user-management-system, conge-management-system)
4. LE Système DOIT prioriser les améliorations par criticité (critique, importante, souhaitable)
5. LE Système DOIT regrouper les améliorations par module (HR, Administration, RBAC, Audit)
6. LE Système DOIT proposer un ordre d'implémentation logique (dépendances entre améliorations)
7. LE Système DOIT documenter les patterns à suivre pour chaque type d'amélioration

### Exigence 13: Documentation des Patterns Établis

**User Story:** En tant qu'analyste technique, je veux documenter les patterns établis dans les specs existantes, afin d'assurer leur réutilisation.

#### Critères d'Acceptation

1. LE Système DOIT documenter le pattern Dialog CRUD (≤4 colonnes) avec exemple de référence
2. LE Système DOIT documenter le pattern Page CRUD (>4 colonnes) avec exemple de référence
3. LE Système DOIT documenter le pattern de pagination (TablePagination, skip/limit, no_pagination)
4. LE Système DOIT documenter le pattern d'expansion des relations (expand parameter)
5. LE Système DOIT documenter le pattern RBAC (useRBAC hook, permission checks)
6. LE Système DOIT documenter le pattern de service API (createCRUDService, handleAPIError)
7. LE Système DOIT documenter le pattern de hooks React Query (useQuery, useMutation, invalidation)

### Exigence 14: Vérification de la Cohérence des Routes

**User Story:** En tant qu'analyste technique, je veux vérifier la cohérence des routes entre backend et frontend, afin d'assurer l'intégration correcte.

#### Critères d'Acceptation

1. POUR CHAQUE endpoint backend, LE Système DOIT vérifier la correspondance avec API_ENDPOINTS dans userAppService.ts
2. POUR CHAQUE endpoint backend, LE Système DOIT vérifier le format de l'URL (trailing slash, paramètres)
3. POUR CHAQUE endpoint backend, LE Système DOIT vérifier la méthode HTTP utilisée (GET, POST, PUT, DELETE)
4. POUR CHAQUE endpoint backend avec paramètres de path, LE Système DOIT vérifier la construction correcte de l'URL frontend
5. POUR CHAQUE endpoint backend avec query parameters, LE Système DOIT vérifier la transmission correcte des paramètres
6. LE Système DOIT identifier les endpoints backend non référencés dans API_ENDPOINTS
7. LE Système DOIT identifier les endpoints frontend pointant vers des routes inexistantes

### Exigence 15: Vérification de la Gestion des Erreurs

**User Story:** En tant qu'analyste technique, je veux vérifier la gestion cohérente des erreurs, afin d'assurer une UX appropriée.

#### Critères d'Acceptation

1. POUR CHAQUE service frontend, LE Système DOIT vérifier l'utilisation de handleAPIError pour la gestion d'erreurs
2. POUR CHAQUE composant UI, LE Système DOIT vérifier l'affichage des messages d'erreur appropriés
3. POUR CHAQUE mutation React Query, LE Système DOIT vérifier la gestion des erreurs dans onError
4. LE Système DOIT vérifier l'utilisation de Toast/Message PrimeReact pour les notifications d'erreur
5. LE Système DOIT vérifier la gestion des erreurs de validation (400 Bad Request)
6. LE Système DOIT vérifier la gestion des erreurs d'autorisation (403 Forbidden)
7. LE Système DOIT vérifier la gestion des erreurs réseau (timeout, connexion perdue)

### Exigence 16: Établissement du Plan de Tâches

**User Story:** En tant qu'analyste technique, je veux établir un plan de tâches détaillé, afin de guider l'implémentation des améliorations.

#### Critères d'Acceptation

1. POUR CHAQUE amélioration identifiée, LE Système DOIT créer une tâche avec description détaillée
2. POUR CHAQUE tâche, LE Système DOIT définir les critères d'acceptation spécifiques
3. POUR CHAQUE tâche, LE Système DOIT identifier les dépendances avec d'autres tâches
4. POUR CHAQUE tâche, LE Système DOIT estimer l'effort (heures ou points)
5. LE Système DOIT organiser les tâches en phases logiques (Phase 1: Corrections critiques, Phase 2: Fonctionnalités manquantes, Phase 3: Optimisations)
6. LE Système DOIT prioriser les tâches par valeur métier et impact technique
7. LE Système DOIT documenter les tests à effectuer pour chaque tâche
