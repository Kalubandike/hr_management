# Plan d'Implémentation : Système de Gestion des Utilisateurs RH

## Vue d'Ensemble

Ce plan d'implémentation convertit la conception du système RH en une série de tâches de développement incrémentales. Chaque tâche construit sur les précédentes et se termine par l'intégration complète de tous les composants. L'implémentation utilise TypeScript avec React, PrimeReact, React Query et Redux.

## Règles Fondamentales d'Implémentation

### Règle d'Emplacement des Pages

**OBLIGATOIRE** : Toute création de nouvelles pages pour la gestion HR doit être ajoutée dans `src/pages/admin/` en suivant la structure hiérarchique existante et en utilisant la même logique et structure que les pages existantes.

#### Structure d'Organisation à Respecter

```
src/pages/admin/
├── hr/                               # Module HR
│   ├── layout.tsx                    # Layout avec sidebar
│   ├── dashboard/HRDashboard.tsx     # Tableau de bord
│   ├── employees/                    # Gestion employés
│   ├── contracts/                    # Gestion contrats
│   ├── documents/                    # Gestion documents
│   └── reports/                      # Rapports
└── administration/                   # Module Administration
    ├── layout.tsx                    # Layout avec sidebar
    ├── config/                       # Configuration (Services, Postes)
    ├── users/                        # Gestion utilisateurs
    ├── rbac/                         # Gestion RBAC
    └── audit/                        # Audit et logs
```

#### Patterns Obligatoires à Suivre

1. **Layouts** : Chaque module a son `layout.tsx` avec sidebar contextuel
2. **Pages de Liste** : Structure standardisée (Header + Filtres + Statistiques + Table)
3. **Pages de Formulaire** : Structure standardisée (Header + Navigation + Sections + Actions)
4. **Nommage** : `EntityPage.tsx`, `EntityFormPage.tsx`, `EntityDetailPage.tsx`
5. **Imports** : Ordre standardisé (React → Externes → Internes → Hooks → Types)

### Règle de Complexité des Formulaires

**OBLIGATOIRE** : Appliquer la règle de complexité pour déterminer l'interface :
- **≤ 4 colonnes** → **Dialogs** pour CUD
- **> 4 colonnes** → **Pages dédiées** pour CRUD

## Tâches

- [x] 1. Configuration de l'infrastructure et des fondations
  - Configurer la structure du projet TypeScript/React
  - Installer et configurer les dépendances (PrimeReact, React Query, Redux, Yup)
  - Configurer les outils de développement (ESLint, Prettier, Jest)
  - Créer la structure de dossiers selon les patterns établis
  - _Exigences: Architecture globale_

- [x] 2. Implémentation des modèles de données et interfaces TypeScript
  - [x] 2.1 Créer les interfaces TypeScript pour tous les modèles de données
    - Définir les interfaces Employee, Service, Position, Contract, Document, User, RBACGroup, Permission
    - Implémenter les types utilitaires et énumérations
    - _Exigences: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 4.1, 5.1_
  
  - [ ]* 2.2 Écrire les tests de propriété pour les modèles de données
    - **Propriété 1: Persistance complète des informations employés**
    - **Valide: Exigences 2.1, 2.2, 2.3**
  
  - [x] 2.3 Implémenter les schémas de validation Yup
    - Créer les schémas de validation pour Employee, Contract, Document
    - Implémenter la validation des formats (email, téléphone, numéro employé)
    - _Exigences: 2.1, 2.2, 2.3, 3.1_

- [x] 3. Implémentation des services API et gestion d'état
  - [x] 3.1 Créer les services API de base
    - Implémenter EmployeeService, ContractService, DocumentService, RBACService
    - Configurer la gestion d'erreurs et les intercepteurs HTTP
    - _Exigences: 2.1-2.7, 3.1-3.6, 4.1-4.6, 5.1-5.6_
  
  - [ ]* 3.2 Écrire les tests de propriété pour les services API
    - **Propriété 5: Association correcte des entités**
    - **Valide: Exigences 1.2, 4.1**
  
  - [x] 3.3 Configurer Redux store et slices
    - Créer les slices pour employees, contracts, documents, auth, rbac
    - Implémenter les actions et reducers
    - _Exigences: Architecture frontend_
  
  - [x] 3.4 Configurer React Query
    - Configurer le QueryClient avec cache et retry policies
    - Créer les hooks personnalisés pour chaque entité
    - _Exigences: Architecture frontend_

- [x] 4. Implémentation du système d'authentification et RBAC
  - [x] 4.1 Implémenter l'authentification JWT
    - Créer le service d'authentification avec gestion des tokens
    - Implémenter la gestion des sessions et de l'expiration
    - _Exigences: 9.1, 9.2, 9.6_
  
  - [ ]* 4.2 Écrire les tests de propriété pour l'authentification
    - **Propriété 17: Authentification JWT valide**
    - **Propriété 18: Gestion des sessions expirées**
    - **Propriété 21: Invalidation sécurisée des sessions**
    - **Valide: Exigences 9.1, 9.2, 9.6**
  
  - [x] 4.3 Implémenter le système RBAC complet
    - Créer les composants de gestion des groupes et permissions
    - Implémenter la logique de vérification des permissions
    - Créer les HOCs et hooks pour la protection des routes
    - _Exigences: 5.1-5.6_
  
  - [ ]* 4.4 Écrire les tests de propriété pour RBAC
    - **Propriété 13: Héritage des permissions**
    - **Propriété 14: Contrôle d'accès effectif**
    - **Propriété 15: Propagation immédiate des permissions**
    - **Propriété 16: Permissions effectives correctes**
    - **Valide: Exigences 5.2, 5.3, 5.4, 5.5**

- [ ] 5. Checkpoint - Vérification des fondations
  - S'assurer que tous les tests passent, demander à l'utilisateur si des questions se posent.

- [x] 6. Implémentation de la gestion des employés
  - [x] 6.1 Créer les composants de liste et recherche d'employés
    - **Emplacement** : `src/pages/admin/hr/employees/EmployeesPage.tsx`
    - Implémenter EmployeeListPage avec pagination, filtres et recherche
    - Créer EmployeeCard pour l'affichage résumé
    - **Structure** : Suivre le pattern de liste standardisé (Header + Filtres + Statistiques + Table)
    - **Note** : Employés = 8 colonnes → Pages CRUD (règle > 4 colonnes)
    - _Exigences: 2.6, 10.1_
  
  - [ ]* 6.2 Écrire les tests de propriété pour la recherche d'employés
    - **Propriété 8: Recherche précise**
    - **Propriété 22: Pagination efficace**
    - **Valide: Exigences 2.6, 10.1**
  
  - [x] 6.3 Créer le formulaire de création/édition d'employé
    - **Emplacement** : `src/pages/admin/hr/employees/EmployeeFormPage.tsx`
    - Implémenter EmployeeFormPage avec validation en temps réel
    - Gérer les informations personnelles, professionnelles et de contact
    - Implémenter la création automatique du compte utilisateur
    - **Structure** : Pages complètes avec sections (Infos personnelles, professionnelles, contact)
    - **Navigation** : Bouton retour vers `/hr/employees`
    - _Exigences: 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 6.4 Écrire les tests de propriété pour la gestion d'employés
    - **Propriété 2: Création automatique de compte utilisateur**
    - **Propriété 3: Synchronisation employé-utilisateur**
    - **Valide: Exigences 2.4, 2.7**
  
  - [x] 6.5 Créer la page de détail employé
    - **Emplacement** : `src/pages/admin/hr/employees/EmployeeDetailPage.tsx`
    - Implémenter EmployeeDetailPage avec onglets (infos, contrats, documents)
    - Afficher l'historique des modifications
    - **Structure** : Page complète avec TabView
    - **Navigation** : Bouton retour vers `/hr/employees`
    - _Exigences: 2.1-2.7_

- [x] 7. Implémentation de la gestion des contrats
  - [x] 7.1 Créer le moteur de calcul de salaire
    - Implémenter SalaryCalculator avec toutes les règles de calcul
    - Gérer les cotisations sociales et fiscales
    - Implémenter la recalculation automatique
    - _Exigences: 3.2, 3.3, 3.4_
  
  - [ ]* 7.2 Écrire les tests de propriété pour les calculs de salaire
    - **Propriété 6: Calculs de salaire cohérents**
    - **Valide: Exigences 3.2, 3.3, 3.4**
  
  - [x] 7.3 Créer les composants de gestion des contrats
    - Implémenter ContractListPage et ContractFormPage
    - Intégrer le calculateur de salaire en temps réel
    - Gérer l'historique des versions de contrats
    - **Note** : Contrats = 8 colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure** : Pages complètes avec sections (Général, Salarial, Cotisations)
    - _Exigences: 3.1, 3.5, 3.6_
  
  - [ ]* 7.4 Écrire les tests de propriété pour l'historique des contrats
    - **Propriété 11: Conservation de l'historique**
    - **Valide: Exigences 3.5**

- [x] 8. Implémentation de la gestion des documents
  -z [x] 8.1 Créer le système d'upload de documents
    - Implémenter DocumentUploader avec drag & drop
    - Gérer les validations de taille et type de fichier
    - Implémenter la prévisualisation des documents
    - **Note** : Documents = 7 colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure** : Pages complètes avec upload avancé
    - _Exigences: 4.1, 4.4, 10.4_
  
  - [ ]* 8.2 Écrire les tests de propriété pour l'upload de documents
    - **Propriété 24: Support d'upload de fichiers**
    - **Valide: Exigences 10.4**
  
  - [x] 8.3 Créer le système de suivi des échéances
    - Implémenter ExpirationTracker pour les documents
    - Créer le système de notifications d'expiration
    - _Exigences: 4.2, 4.3_
  
  - [x] 8.7 Créer le système de suivi des échéances de contrats
    - **Emplacement** : `src/components/contracts/ContractExpirationTracker.tsx`
    - Implémenter ExpirationTracker pour les contrats
    - Créer le système de notifications d'expiration des contrats
    - Intégrer les alertes dans le tableau de bord
    - **Intégration** : Ajouter un TabView sur la page ContractsPage avec deux onglets :
      - Onglet 1 : "Liste des Contrats" (contenu existant)
      - Onglet 2 : "Suivi des Échéances" (nouveau composant ContractExpirationTracker)
    - **Structure** : Composant réutilisable avec notifications automatiques
    - _Exigences: 3.5, 6.2_
    - _Exigences: 3.5, 6.2_
  
  - [ ]* 8.4 Écrire les tests de propriété pour le suivi des documents
    - **Propriété 29: Notifications d'expiration**
    - **Propriété 30: Suivi des échéances**
    - **Valide: Exigences 4.2, 4.3**
  
  - [x] 8.5 Implémenter la gestion des versions de documents
    - Créer l'historique des versions avec comparaison
    - Implémenter l'audit des accès aux documents
    - **Structure** : Page complète DocumentDetailPage avec historique
    - _Exigences: 4.5, 4.6_
  
  - [ ]* 8.6 Écrire les tests de propriété pour l'audit des documents
    - **Propriété 12: Audit des accès aux documents**
    - **Valide: Exigences 4.6**

- [x] 9. Implémentation de la gestion des entités simples (Dialogs)
  - [x] 9.1 Créer la gestion des Services
    - **Emplacement** : `src/pages/admin/administration/config/ServicesPage.tsx`
    - **Dialog** : `src/components/hr/ServiceDialog.tsx`
    - Implémenter ServicesPage avec ServiceDialog
    - **Note** : Services = 3 colonnes (code, titre, description) → Dialog CUD (règle ≤ 4 colonnes)
    - **Structure** : Page de liste + Dialog simple avec 3 champs
    - **Navigation** : Accessible via `/administration/services`
    - _Exigences: 1.1, 1.3_
  
  - [x] 9.2 Créer la gestion des Postes
    - **Emplacement** : `src/pages/admin/administration/config/PostesPage.tsx`
    - **Dialog** : `src/components/hr/PosteDialog.tsx`
    - Implémenter PostesPage avec PosteDialog
    - **Note** : Postes = 4 colonnes (code, titre, service, description) → Dialog CUD (règle ≤ 4 colonnes)
    - **Structure** : Page de liste + Dialog simple avec 4 champs + dropdown service
    - **Navigation** : Accessible via `/administration/positions`
    - _Exigences: 1.2, 1.4_
  
  - [ ]* 9.3 Écrire les tests de propriété pour les contraintes d'intégrité
    - **Propriété 4: Contraintes d'intégrité hiérarchique**
    - **Valide: Exigences 1.3, 1.4**
  
  - [x] 9.4 Créer la gestion des Groupes RBAC
    - **Emplacement** : `src/pages/admin/administration/rbac/GroupsPage.tsx`
    - **Dialog** : `src/components/rbac/GroupDialog.tsx`
    - Implémenter GroupsPage avec GroupDialog
    - **Note** : Groupes = 4 colonnes (code, nom, description, statut) → Dialog CUD (règle ≤ 4 colonnes)
    - **Structure** : Page de liste + Dialog simple avec 4 champs
    - **Navigation** : Accessible via `/administration/rbac/groups`
    - _Exigences: 5.1_
  
  - [x] 9.5 Créer la gestion des Permissions
    - **Emplacement** : `src/pages/admin/administration/rbac/PermissionsPage.tsx`
    - **Dialog** : `src/components/rbac/PermissionDialog.tsx`
    - Implémenter PermissionsPage avec PermissionDialog
    - **Note** : Permissions = 4 colonnes (nom, ressource, action, description) → Dialog CUD (règle ≤ 4 colonnes)
    - **Structure** : Page de liste + Dialog simple avec 4 champs + dropdowns
    - **Navigation** : Accessible via `/administration/rbac/permissions`
    - _Exigences: 5.1_
  
  - [ ] 9.6 Créer la page unifiée de gestion Permissions et Groupes de Permissions
    - **Emplacement** : `src/pages/admin/administration/rbac/PermissionsManagementPage.tsx`
    - Créer une page avec TabView combinant :
      - Onglet 1 : Composant PermissionsPage (gestion des permissions individuelles)
      - Onglet 2 : Composant GroupPermissionsPage (matrice permissions-groupes)
    - **Structure** : Page complète avec TabView et navigation entre les deux vues
    - **Navigation** : Accessible via `/administration/rbac/permissions-management`
    - _Exigences: 5.1, 5.4, 5.5_

- [x] 10. Implémentation des fonctionnalités RBAC avancées manquantes
  - [x] 10.1 Créer la page de gestion des assignations utilisateur-groupe
    - **Emplacement** : `src/pages/admin/administration/rbac/UserGroupsPage.tsx`
    - Implémenter UserGroupsPage avec gestion des assignations
    - **Note** : UserGroups = 5+ colonnes → Page CRUD (règle > 4 colonnes)
    - **Structure** : Page complète avec filtres et assignations en masse
    - **Navigation** : Accessible via `/administration/rbac/user-groups`
    - _Exigences: 5.2, 5.3_
  
  - [ ] 10.7 Créer la page unifiée de gestion Groupes RBAC et Assignations Utilisateur-Groupe
    - **Emplacement** : `src/pages/admin/administration/rbac/GroupsManagementPage.tsx`
    - Créer une page avec TabView combinant :
      - Onglet 1 : Composant GroupsPage (gestion des groupes RBAC)
      - Onglet 2 : Composant UserGroupsPage (assignations utilisateur-groupe)
    - **Structure** : Page complète avec TabView et navigation entre les deux vues
    - **Navigation** : Accessible via `/administration/rbac/groups-management`
    - _Exigences: 5.1, 5.2, 5.3_
  
  - [x] 10.2 Créer la page de gestion des permissions de groupe
    - **Emplacement** : `src/pages/admin/administration/rbac/GroupPermissionsPage.tsx`
    - Implémenter GroupPermissionsPage avec matrice de permissions
    - **Note** : GroupPermissions = 5+ colonnes → Page CRUD (règle > 4 colonnes)
    - **Structure** : Page complète avec matrice interactive
    - **Navigation** : Accessible via `/administration/rbac/group-permissions`
    - _Exigences: 5.4, 5.5_
  
  - [x] 10.3 Créer les pages de détail pour utilisateurs et groupes
    - **Emplacement** : `src/pages/admin/administration/users/UserDetailPage.tsx`
    - **Emplacement** : `src/pages/admin/administration/rbac/GroupDetailPage.tsx`
    - Implémenter UserDetailPage avec onglets (infos, groupes, permissions effectives)
    - Implémenter GroupDetailPage avec onglets (infos, utilisateurs, permissions)
    - **Structure** : Pages complètes avec TabView
    - **Navigation** : Boutons retour vers pages de liste
    - _Exigences: 5.2, 5.3, 5.4, 5.5_
  
  - [x] 10.4 Créer les composants RBAC avancés
    - **Composant** : `src/components/rbac/UserGroupDialog.tsx`
    - **Composant** : `src/components/rbac/GroupPermissionMatrix.tsx`
    - **Composant** : `src/components/rbac/UserPermissionView.tsx`
    - **Composant** : `src/components/rbac/BulkUserAssignment.tsx`
    - Implémenter les dialogs et composants pour la gestion RBAC avancée
    - **Structure** : Composants réutilisables avec validation
    - _Exigences: 5.2, 5.3, 5.4, 5.5_
  
  - [x] 10.5 Étendre les services API pour RBAC complet
    - Compléter UserManagementApiService avec toutes les méthodes RBAC
    - Ajouter les endpoints pour permissions effectives et statistiques
    - Implémenter les services pour assignations en masse
    - _Exigences: 5.1-5.6_
  
  - [x] 10.6 Mettre à jour les routes et navigation
    - Ajouter les nouvelles routes RBAC dans administration_routes.tsx
    - Mettre à jour les menus de navigation dans SidebarItems.tsx
    - Configurer les permissions d'accès aux nouvelles pages
    - _Exigences: Architecture globale_
  
  - [x] 10.8 Mettre à jour les routes pour les nouvelles pages unifiées
    - Ajouter les routes pour PermissionsManagementPage et GroupsManagementPage
    - Mettre à jour les menus de navigation dans SidebarItems.tsx
    - Configurer les redirections depuis les anciennes pages individuelles
    - _Exigences: Architecture globale_

- [ ] 11. Checkpoint - Vérification des modules principaux
  - S'assurer que tous les tests passent, demander à l'utilisateur si des questions se posent.

- [x] 11. Implémentation du système d'audit et de logging
  - [x] 11.1 Créer le système d'audit complet
    - Implémenter AuditLogger pour toutes les actions CRUD
    - Créer les composants de consultation des logs d'audit
    - Implémenter la recherche et le filtrage des logs
    - **Note** : Audit Logs = 6+ colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure** : Pages complètes avec filtres avancés
    - _Exigences: 2.5, 5.6, 7.1, 7.2, 7.3_
  
  - [ ]* 11.2 Écrire les tests de propriété pour l'audit
    - **Propriété 10: Audit complet des actions**
    - **Valide: Exigences 2.5, 5.6, 7.1, 7.2**
  
  - [x] 11.3 Implémenter l'export des logs d'audit
    - Créer les fonctionnalités d'export en PDF et Excel
    - **Structure** : Page dédiée AuditExportPage
    - _Exigences: 7.6_

- [x] 12. Implémentation du tableau de bord et reporting
  - [x] 12.1 Créer le tableau de bord principal
    - **Emplacement** : `src/pages/admin/hr/dashboard/HRDashboard.tsx`
    - Implémenter DashboardPage avec statistiques en temps réel
    - Créer les cartes de statistiques (employés par service, types de contrats)
    - Afficher les documents arrivant à expiration
    - **Structure** : Page complète avec widgets et graphiques
    - **Navigation** : Accessible via `/hr/dashboard`
    - _Exigences: 6.1, 6.2, 6.3_
  
  - [ ]* 12.2 Écrire les tests de propriété pour les statistiques
    - **Propriété 7: Statistiques exactes du tableau de bord**
    - **Propriété 9: Documents à expiration**
    - **Valide: Exigences 6.1, 6.2, 6.3**
  
  - [x] 12.3 Créer le système de génération de rapports
    - **Emplacement** : `src/pages/admin/hr/reports/`
    - `ReportsPage.tsx` : Liste des rapports disponibles
    - `ReportBuilderPage.tsx` : Constructeur de rapports personnalisés
    - `SalaryReportsPage.tsx` : Rapports de masse salariale
    - Implémenter ReportGenerator pour les rapports personnalisés
    - Créer les interfaces de configuration des rapports
    - Implémenter l'export en PDF et Excel
    - **Structure** : Pages complètes ReportBuilderPage et ReportsPage
    - **Navigation** : Accessible via `/hr/reports`
    - _Exigences: 3.6, 6.4, 6.6_
  
  - [ ]* 12.4 Écrire les tests de propriété pour les rapports
    - **Propriété 25: Génération de rapports précis**
    - **Propriété 26: Export de données valides**
    - **Valide: Exigences 3.6, 6.4, 6.6**

- [x] 13. Implémentation des fonctionnalités avancées
  - [x] 13.1 Implémenter l'internationalisation
    - Configurer i18n avec support français/anglais
    - Créer tous les fichiers de traduction
    - _Exigences: 8.3_
  
  - [ ]* 13.2 Écrire les tests de propriété pour l'internationalisation
    - **Propriété 27: Support multilingue**
    - **Valide: Exigences 8.3**
  
  - [x] 13.3 Implémenter la personnalisation utilisateur
    - Créer le système de préférences utilisateur (thème, langue)
    - Implémenter la persistance des préférences
    - **Structure** : Dialog simple UserPreferencesDialog (≤ 4 champs)
    - _Exigences: 8.6_
  
  - [ ]* 13.4 Écrire les tests de propriété pour les préférences
    - **Propriété 28: Persistance des préférences utilisateur**
    - **Valide: Exigences 8.6**
  
  - [x] 13.5 Implémenter les fonctionnalités de sécurité avancées
    - Créer la protection contre la force brute
    - Implémenter le chiffrement des données sensibles
    - Configurer la mise en cache sécurisée
    - _Exigences: 9.4, 9.5, 10.3_
  
  - [ ]* 13.6 Écrire les tests de propriété pour la sécurité
    - **Propriété 19: Chiffrement des données sensibles**
    - **Propriété 20: Protection contre la force brute**
    - **Propriété 23: Cohérence du cache**
    - **Valide: Exigences 9.4, 9.5, 10.3**

- [x] 14. Intégration et finalisation
  - [x] 14.1 Intégrer tous les composants
    - Connecter tous les modules entre eux
    - Configurer le routage complet de l'application
    - Implémenter la navigation et les menus
    - _Exigences: Architecture globale_
  
  - [x] 14.2 Optimiser les performances
    - Implémenter le lazy loading des composants
    - Optimiser les requêtes et le cache React Query
    - Configurer la compression et l'optimisation des bundles
    - _Exigences: 10.1, 10.2, 10.3_
  
  - [ ]* 14.3 Écrire les tests d'intégration complets
    - Tester les parcours utilisateur principaux
    - Vérifier l'intégration entre tous les modules
    - Tester les contraintes d'intégrité référentielle
    - **Propriété 4: Contraintes d'intégrité hiérarchique**
    - **Valide: Exigences 1.3, 1.4**
  
  - [x] 14.4 Finaliser la configuration de production
    - Configurer les variables d'environnement
    - Optimiser la configuration Webpack
    - Préparer les scripts de déploiement
    - _Exigences: Architecture globale_

- [ ] 15. Implémentation de la création d'employé multi-étapes
  - [x] 15.1 Créer les schémas de validation Yup pour chaque étape
    - **Emplacement** : `src/schemas/multiStepEmployeeValidation.ts`
    - Implémenter employeeStepValidationSchema pour l'étape 1
    - Implémenter contractStepValidationSchema pour l'étape 2
    - Implémenter documentValidationSchema pour l'étape 3
    - **Structure** : Schémas séparés avec validation progressive
    - _Exigences: 11.1, 11.2, 11.3_
  
  - [x] 15.2 Créer le composant principal multi-étapes avec Formik
    - **Emplacement** : `src/pages/admin/hr/employees/EmployeeMultiStepCreationPage.tsx`
    - Implémenter EmployeeMultiStepCreationPage avec gestion d'état Formik
    - Créer StepIndicator pour l'indicateur de progression
    - Gérer la navigation entre les étapes avec validation
    - **Structure** : Page complète avec Formik wrapper et gestion d'état centralisée
    - **Navigation** : Accessible via `/hr/employees/create-complete`
    - _Exigences: 11.1, 11.9_
  
  - [x] 15.3 Implémenter l'étape 1 - Informations Employé
    - **Composant** : `src/components/employees/EmployeeInfoStep.tsx`
    - Créer EmployeeInfoStep avec validation Formik/Yup
    - Implémenter les sections : Informations personnelles, Contact, Professionnel
    - Gérer la validation avant passage à l'étape suivante
    - **Structure** : Composant avec Cards et champs Formik
    - _Exigences: 11.2_
  
  - [x] 15.4 Implémenter l'étape 2 - Informations Contrat
    - **Composant** : `src/components/employees/ContractInfoStep.tsx`
    - Créer ContractInfoStep avec calculs automatiques
    - Intégrer SalaryCalculationPreview en temps réel
    - Gérer la validation des données contractuelles
    - **Structure** : Composant avec sections Général et Salarial
    - _Exigences: 11.3_
  
  - [x] 15.5 Implémenter l'étape 3 - Documents avec système de panier
    - **Composant** : `src/components/employees/DocumentsStep.tsx`
    - Créer DocumentsStep avec système de panier/liste
    - Implémenter DocumentUploader pour ajout multiple
    - Créer la liste des documents avec possibilité de suppression
    - Afficher le récapitulatif complet (employé + contrat + documents)
    - **Structure** : Composant avec uploader et liste interactive
    - _Exigences: 11.4, 11.5, 11.6_
  
  - [x] 15.6 Créer le service API pour l'endpoint unique
    - **Service** : Étendre `EmployeeService.createCompleteEmployee()`
    - Implémenter l'endpoint qui accepte le payload complet
    - Gérer l'upload des fichiers avec FormData
    - Créer la transaction atomique (employé + contrat + documents + utilisateur)
    - **Structure** : Méthode service avec gestion multipart/form-data
    - _Exigences: 11.7, 11.8_
  
  - [x] 15.7 Ajouter la route et navigation
    - Ajouter la route `/hr/employees/create-complete` dans hr_routes.tsx
    - Mettre à jour le bouton "Nouvel Employé" dans EmployeesPage
    - Créer un dropdown avec deux options :
      - "Création Simple" → `/hr/employees/create`
      - "Création Complète" → `/hr/employees/create-complete`
    - **Structure** : SplitButton ou Dropdown dans EmployeesPage
    - _Exigences: 11.1_
  
  - [ ]* 15.8 Écrire les tests de propriété pour la création multi-étapes
    - **Propriété 31: Création complète multi-étapes**
    - **Propriété 32: Persistance des données entre étapes**
    - **Propriété 33: Système de panier pour documents**
    - **Valide: Exigences 11.7, 11.8, 11.9, 11.5**

- [ ] 16. Checkpoint final - Validation complète
  - S'assurer que tous les tests passent, demander à l'utilisateur si des questions se posent.

## Notes

- Les tâches marquées avec `*` sont optionnelles et peuvent être ignorées pour un MVP plus rapide
- Chaque tâche référence les exigences spécifiques pour la traçabilité
- Les checkpoints assurent une validation incrémentale
- Les tests de propriétés valident les propriétés de correction universelles
- Les tests unitaires valident les exemples spécifiques et les cas limites
- L'implémentation suit les patterns établis du frontend React/TypeScript existant

## Règle de Complexité des Formulaires

**Règle fondamentale appliquée dans toutes les tâches** :

### Entités Simples (≤ 4 colonnes) → Dialogs CUD
- **Services** : code, titre, description → 3 colonnes → ServiceDialog
- **Postes** : code, titre, service, description → 4 colonnes → PosteDialog  
- **Groupes RBAC** : code, nom, description, statut → 4 colonnes → GroupDialog
- **Permissions** : nom, ressource, action, description → 4 colonnes → PermissionDialog
- **Préférences** : thème, langue, notifications, timezone → 4 colonnes → PreferencesDialog

### Entités Complexes (> 4 colonnes) → Pages CRUD
- **Employés** : 8+ colonnes → EmployeeFormPage, EmployeeDetailPage
- **Contrats** : 8+ colonnes → ContractFormPage, ContractDetailPage
- **Documents** : 7+ colonnes → DocumentUploadPage, DocumentDetailPage
- **Utilisateurs** : 8+ colonnes → UserFormPage, UserDetailPage
- **Audit Logs** : 6+ colonnes → AuditLogsPage, AuditExportPage
- **Rapports** : Configuration complexe → ReportBuilderPage, ReportsPage

Cette règle assure une expérience utilisateur cohérente et appropriée à la complexité de chaque entité.

## Règles Fondamentales à Respecter

### 1. Règle d'Emplacement des Pages
**OBLIGATOIRE** : Toutes les nouvelles pages HR doivent être créées dans `src/pages/admin/` selon la structure hiérarchique :
- **Module HR** : `src/pages/admin/hr/[sous-module]/[Page].tsx`
- **Module Administration** : `src/pages/admin/administration/[sous-module]/[Page].tsx`

### 2. Règle de Complexité des Formulaires
**OBLIGATOIRE** : Appliquer la règle de complexité pour déterminer l'interface :
- **≤ 4 colonnes** → **Dialogs** pour CUD (Services, Postes, Groupes RBAC, Permissions)
- **> 4 colonnes** → **Pages dédiées** pour CRUD (Employés, Contrats, Documents, Utilisateurs)

### 3. Patterns de Structure Obligatoires
- **Layouts** : Chaque module a son `layout.tsx` avec sidebar contextuel
- **Pages de Liste** : Header + Filtres + Statistiques (optionnel) + Table
- **Pages de Formulaire** : Header + Navigation + Sections + Actions
- **Dialogs** : Modal simple avec 3-4 champs maximum

### 4. Règles de Nommage
- **Fichiers** : `EntityPage.tsx`, `EntityFormPage.tsx`, `EntityDetailPage.tsx`
- **Composants** : Même nom que le fichier
- **Exports** : Export par défaut
- **Imports** : Ordre standardisé (React → Externes → Internes → Hooks → Types)

### 5. Navigation et Routage
- **Boutons retour** : Obligatoires dans les formulaires
- **Chemins cohérents** : `/hr/entities`, `/administration/config`, etc.
- **Sidebar contextuel** : Menu adapté au module

### 6. Analyse des Pages Existantes
Avant toute création de nouvelle page, analyser les pages existantes pour :
- **Structure** : Respecter les patterns établis
- **Logique** : Utiliser les mêmes hooks et services
- **Style** : Maintenir la cohérence visuelle
- **Navigation** : Suivre les conventions de routage

### 7. Pages Unifiées avec TabView
Pour améliorer l'expérience utilisateur, certaines fonctionnalités liées sont regroupées dans des pages unifiées utilisant TabView :
- **PermissionsManagementPage** : Combine la gestion des permissions individuelles et la matrice permissions-groupes
- **GroupsManagementPage** : Combine la gestion des groupes RBAC et les assignations utilisateur-groupe
- **ContractExpirationTracker** : Système de suivi des échéances pour les contrats, similaire aux documents

Cette approche garantit une cohérence totale dans l'application et facilite la maintenance et l'évolution du système.