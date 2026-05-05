# Plan d'Implémentation : Système de Gestion des Congés

## Vue d'Ensemble

Ce plan d'implémentation convertit la conception du système de gestion des congés en tâches de développement incrémentales. L'implémentation suit strictement les patterns établis dans user-management-system et s'intègre parfaitement avec le système RH existant.

## Règles Fondamentales d'Implémentation

### 1. Règle d'Emplacement des Pages
**OBLIGATOIRE**: Toutes les pages du module congés doivent être créées dans `src/pages/admin/hr/conges/`

### 2. Règle de Complexité des Formulaires
**OBLIGATOIRE**: Appliquer la règle de complexité:
- **≤ 4 colonnes** → **Dialogs** (TypeConge, JourFerie)
- **> 4 colonnes** → **Pages** (DemandeConge, SoldeConge)

### 3. Patterns de Service API
**OBLIGATOIRE**: Suivre les patterns backend rhBackFast:
- Pagination: `skip`, `limit`, `no_pagination`
- Filtrage: paramètres de requête spécifiques
- Expansion: `expand=employe,type_conge`
- Ordering: `-created_at` pour tri descendant

### 4. Intégration RBAC
**OBLIGATOIRE**: Utiliser `useRBAC` pour toutes les vérifications de permissions

## Tâches

### Phase 1: Fondations et Modèles de Données

- [x] 1. Créer les interfaces TypeScript pour le module congés
  - [x] 1.1 Créer les interfaces de base
    - **Fichier**: `src/types/conge_app.ts`
    - Définir `TypeConge`, `DemandeConge`, `SoldeConge`, `HistoriqueConge`, `JourFerie`
    - Définir les types de filtres: `DemandeFilters`, `SoldeFilters`, `JourFerieFilters`
    - Définir les types de statistiques: `CongeStats`, `EmployeStats`, `ServiceStats`
    - **Structure**: Suivre le pattern de `src/types/user_app.ts`
    - _Exigences: 1.1, 2.1, 4.1, 5.1_
  
  - [x] 1.2 Créer les schémas de validation Yup
    - **Fichier**: `src/schemas/congeValidation.ts`
    - Créer `typeCongeValidationSchema`
    - Créer `demandeCongeValidationSchema`
    - Créer `soldeCongeValidationSchema`
    - Créer `jourFerieValidationSchema`
    - **Structure**: Suivre le pattern de validation existant
    - _Exigences: 1.1, 2.1, 4.1, 5.1_



### Phase 2: Services API et Hooks

- [x] 2. Créer les services API pour le module congés
  - [x] 2.1 Créer le service de base
    - **Fichier**: `src/services/congeAppService.ts`
    - Créer `CongeAppService` avec méthodes CRUD pour chaque entité
    - Implémenter la gestion des erreurs avec `APIError`
    - Supporter pagination (skip/limit/no_pagination)
    - Supporter filtrage et ordering
    - Supporter expansion des relations
    - **Endpoints Backend**:
      - `GET /api/conge/types` - Liste types congés
      - `POST /api/conge/types` - Créer type
      - `GET /api/conge/demandes` - Liste demandes
      - `POST /api/conge/demandes` - Créer demande
      - `POST /api/conge/demandes/{id}/approve` - Approuver
      - `POST /api/conge/demandes/{id}/reject` - Rejeter
      - `GET /api/conge/soldes` - Liste soldes
      - `POST /api/conge/soldes/bulk-create` - Création en masse
      - `GET /api/conge/jours-feries` - Liste jours fériés
      - `GET /api/conge/statistics` - Statistiques
    - **Structure**: Suivre le pattern de `src/services/userAppService.ts`
    - _Exigences: 1.1-1.7, 2.1-2.8, 4.1-4.7, 5.1-5.5_
  
  - [x] 2.2 Créer les hooks personnalisés React Query
    - **Fichier**: `src/hooks/useCongeApp.ts`
    - Créer `useTypesConges()` - CRUD types congés
    - Créer `useDemandesConges(filters?)` - CRUD demandes avec filtres
    - Créer `useSoldesConges(filters?)` - CRUD soldes avec filtres
    - Créer `useJoursFeries(filters?)` - CRUD jours fériés
    - Créer `useCongeStatistics(filters?)` - Statistiques
    - Créer `useApproveRejectDemande()` - Validation demandes
    - Implémenter invalidation automatique des queries
    - Implémenter notifications toast sur succès/erreur
    - **Structure**: Suivre le pattern de `src/hooks/useUserApp.ts`
    - _Exigences: 1.1-1.7, 2.1-2.8, 3.1-3.7, 4.1-4.7_

### Phase 3: Gestion des Types de Congés (Dialog Pattern)

- [x] 3. Implémenter la gestion des types de congés
  - [x] 3.1 Créer la page de liste des types
    - **Emplacement**: `src/pages/admin/hr/conges/TypesCongesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres (search, actif/inactif)
    - Ajouter bouton "Nouveau Type"
    - Afficher statistiques (nombre total, actifs, inactifs)
    - **Structure**: Suivre le pattern de liste standardisé
    - **Navigation**: Accessible via `/hr/conges/types`
    - _Exigences: 1.1, 1.5, 1.6, 1.7_
  
  - [x] 3.2 Créer le dialog de création/édition
    - **Composant**: `src/components/conges/TypeCongeDialog.tsx`
    - Implémenter formulaire avec validation Yup
    - Champs: nom, code, nb_jours_max_par_an, report_autorise, niveaux_validation, couleur
    - Intégrer color picker pour la couleur
    - **Note**: TypeConge = 4 colonnes → Dialog (règle ≤ 4 colonnes)
    - **Structure**: Dialog simple avec 6 champs
    - _Exigences: 1.1, 1.2, 1.3, 1.4_
  
  - [x] 3.3 Intégrer RBAC pour les types de congés
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `conge:view`, `conge:create`, `conge:update`, `conge:delete`
    - Protéger les boutons d'action avec `<Can>`
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: 7.1, 7.4_

### Phase 4: Gestion des Demandes de Congés (Page Pattern)

- [x] 4. Implémenter la gestion des demandes de congés
  - [x] 4.1 Créer la page de liste des demandes
    - **Emplacement**: `src/pages/admin/hr/conges/CongesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres avancés:
      - Recherche (employé, motif)
      - Type de congé (dropdown avec no_pagination=true)
      - Statut (PENDING, APPROVED, REJECTED, CANCELLED)
      - Période (date_debut, date_fin)
      - Employé (dropdown avec no_pagination=true)
    - Afficher badges colorés pour les statuts
    - Ajouter bouton "Nouvelle Demande"
    - Afficher statistiques (total, en attente, approuvées, rejetées)
    - **Note**: DemandeConge = 8+ colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure**: Page complète avec filtres avancés
    - **Navigation**: Accessible via `/hr/conges/demandes`
    - _Exigences: 2.6, 2.7, 9.1, 9.2_
  
  - [x] 4.2 Créer la page de formulaire de demande
    - **Emplacement**: `src/pages/admin/hr/conges/DemandeFormPage.tsx`
    - Implémenter formulaire multi-sections:
      - Section 1: Informations générales (employé, type, dates)
      - Section 2: Détails (demi-journée, motif, pièces jointes)
      - Section 3: Calcul automatique (jours ouvrables, solde disponible)
    - Intégrer DatePicker avec exclusion des jours fériés
    - Calculer automatiquement les jours ouvrables
    - Afficher le solde disponible en temps réel
    - Valider la disponibilité du solde avant soumission
    - **Structure**: Page complète avec Cards et sections
    - **Navigation**: Bouton retour vers `/hr/conges/demandes`
    - _Exigences: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [x] 4.3 Créer la page de détail de demande
    - **Emplacement**: `src/pages/admin/hr/conges/DemandeDetailPage.tsx`
    - Implémenter vue détaillée avec onglets:
      - Onglet 1: Informations de la demande
      - Onglet 2: Historique des validations
      - Onglet 3: Documents joints
    - Afficher timeline du workflow de validation
    - Ajouter boutons d'action (Approuver, Rejeter, Annuler) selon permissions
    - Afficher le statut avec badge coloré
    - **Structure**: Page complète avec TabView
    - **Navigation**: Bouton retour vers `/hr/conges/demandes`
    - _Exigences: 2.1-2.8, 3.1-3.7, 10.2, 10.3_
  
  - [x] 4.4 Implémenter le workflow de validation
    - **Composant**: `src/components/conges/ValidationWorkflow.tsx`
    - Créer composant de validation avec:
      - Bouton "Approuver" avec dialog de confirmation
      - Bouton "Rejeter" avec dialog de motif
      - Support de la délégation
      - Affichage du niveau de validation actuel
    - Intégrer notifications en temps réel
    - Mettre à jour automatiquement le solde après approbation
    - **Structure**: Composant réutilisable avec dialogs
    - _Exigences: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_
  
  - [x] 4.5 Intégrer RBAC pour les demandes
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `conge:view`, `conge:create`, `conge:approve`, `conge:reject`
    - Filtrer les demandes selon le rôle:
      - Employé: voir uniquement ses demandes
      - Responsable: voir demandes de son équipe
      - RH: voir toutes les demandes
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: 7.1, 7.2, 7.3, 7.4, 7.5_

### Phase 5: Gestion des Soldes de Congés (Page Pattern)

- [x] 5. Implémenter la gestion des soldes de congés
  - [x] 5.1 Créer la page de liste des soldes
    - **Emplacement**: `src/pages/admin/hr/conges/SoldesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres:
      - Employé (dropdown avec no_pagination=true)
      - Type de congé (dropdown avec no_pagination=true)
      - Année
    - Afficher indicateurs visuels (progress bars pour solde utilisé/disponible)
    - Ajouter bouton "Nouveau Solde"
    - Ajouter bouton "Création en Masse"
    - Afficher statistiques (total jours acquis, utilisés, disponibles)
    - **Note**: SoldeConge = 6 colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure**: Page complète avec filtres et statistiques
    - **Navigation**: Accessible via `/hr/conges/soldes`
    - _Exigences: 4.7, 9.1, 9.2_
  
  - [x] 5.2 Créer la page de formulaire de solde
    - **Emplacement**: `src/pages/admin/hr/conges/SoldeFormPage.tsx`
    - Implémenter formulaire avec sections:
      - Section 1: Identification (employé, type, année)
      - Section 2: Soldes (jours acquis, reportés, utilisés)
      - Section 3: Calcul automatique (solde disponible)
    - Calculer automatiquement le solde disponible
    - Valider les données (jours utilisés ≤ jours acquis + reportés)
    - **Structure**: Page complète avec Cards
    - **Navigation**: Bouton retour vers `/hr/conges/soldes`
    - _Exigences: 4.1, 4.2, 4.6_
  
  - [x] 5.3 Créer le dialog de création en masse
    - **Composant**: `src/components/conges/BulkCreateSoldeDialog.tsx`
    - Implémenter formulaire de création en masse:
      - Sélection du type de congé
      - Sélection de l'année
      - Nombre de jours acquis par défaut
      - Option de filtrage par service/poste
    - Afficher aperçu des employés concernés
    - Créer les soldes pour tous les employés sélectionnés
    - **Structure**: Dialog avec preview et confirmation
    - _Exigences: 4.5_
  
  - [x] 5.4 Implémenter la mise à jour automatique des soldes
    - Créer service de mise à jour automatique
    - Déduire du solde lors de l'approbation d'une demande
    - Recréditer le solde lors de l'annulation d'une demande
    - Enregistrer l'historique des modifications
    - **Structure**: Service avec transactions atomiques
    - _Exigences: 4.3, 4.4_
  
  - [x] 5.5 Intégrer RBAC pour les soldes
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `conge:view`, `conge:manage_soldes`
    - Restreindre la création/modification aux RH uniquement
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: 7.1, 7.4_

### Phase 6: Gestion des Jours Fériés (Dialog Pattern)

- [x] 6. Implémenter la gestion des jours fériés
  - [x] 6.1 Créer la page de liste des jours fériés
    - **Emplacement**: `src/pages/admin/hr/conges/JoursFeriesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres (pays, année, récurrent)
    - Ajouter bouton "Nouveau Jour Férié"
    - Ajouter bouton "Import en Masse"
    - Afficher calendrier visuel des jours fériés
    - **Note**: JourFerie = 3 colonnes → Dialog (règle ≤ 4 colonnes)
    - **Structure**: Page de liste avec calendrier
    - **Navigation**: Accessible via `/hr/conges/jours-feries`
    - _Exigences: 5.3, 5.5_
  
  - [x] 6.2 Créer le dialog de création/édition
    - **Composant**: `src/components/conges/JourFerieDialog.tsx`
    - Implémenter formulaire simple:
      - Date (DatePicker)
      - Nom
      - Pays (dropdown)
      - Récurrent (checkbox)
    - **Structure**: Dialog simple avec 4 champs
    - _Exigences: 5.1, 5.2_
  
  - [x] 6.3 Créer le dialog d'import en masse
    - **Composant**: `src/components/conges/ImportJoursFeriesDialog.tsx`
    - Implémenter upload de fichier CSV/Excel
    - Valider le format des données
    - Afficher aperçu avant import
    - Importer les jours fériés en masse
    - **Structure**: Dialog avec upload et preview
    - _Exigences: 5.4_
  
  - [x] 6.4 Intégrer les jours fériés dans les calculs
    - Modifier le service de calcul de jours ouvrables
    - Exclure automatiquement les jours fériés
    - Afficher les jours fériés dans le DatePicker
    - **Structure**: Service de calcul avec cache
    - _Exigences: 2.2, 5.3_

### Phase 7: Statistiques et Reporting

- [x] 7. Implémenter les statistiques et rapports
  - [x] 7.1 Créer la page de statistiques
    - **Emplacement**: `src/pages/admin/hr/conges/StatistiquesPage.tsx`
    - Implémenter dashboard avec:
      - Cartes de statistiques globales
      - Graphiques (Chart.js ou Recharts)
      - Filtres par période, service, type de congé
    - Afficher:
      - Total demandes par statut
      - Taux d'absence par service
      - Jours moyens par employé
      - Tendances mensuelles
    - **Structure**: Page complète avec widgets
    - **Navigation**: Accessible via `/hr/conges/statistiques`
    - _Exigences: 6.1, 6.2, 6.3, 6.4_
  
  - [x] 7.2 Créer les composants de statistiques
    - **Composant**: `src/components/conges/CongeStatsCard.tsx`
    - **Composant**: `src/components/conges/EmployeStatsCard.tsx`
    - **Composant**: `src/components/conges/ServiceStatsCard.tsx`
    - **Composant**: `src/components/conges/TrendChart.tsx`
    - Implémenter composants réutilisables pour les statistiques
    - **Structure**: Composants avec props typées
    - _Exigences: 6.1, 6.2, 6.3_
  
  - [x] 7.3 Implémenter l'export des rapports
    - Créer service d'export (PDF, Excel)
    - Ajouter boutons d'export sur les pages de liste
    - Supporter l'export avec filtres appliqués
    - Supporter l'export avec expansion des relations
    - **Structure**: Service d'export réutilisable
    - _Exigences: 2.8, 6.5_

### Phase 8: Vue Calendrier

- [x] 8. Implémenter la vue calendrier des congés
  - [x] 8.1 Créer la page calendrier
    - **Emplacement**: `src/pages/admin/hr/conges/CalendrierPage.tsx`
    - Intégrer FullCalendar ou PrimeReact Calendar
    - Afficher les demandes approuvées sur le calendrier
    - Utiliser les couleurs des types de congés
    - Ajouter filtres (service, employé, type)
    - Permettre la création de demande depuis le calendrier
    - **Structure**: Page complète avec calendrier interactif
    - **Navigation**: Accessible via `/hr/conges/calendrier`
    - _Exigences: 8.4_
  
  - [x] 8.2 Créer le composant de légende
    - **Composant**: `src/components/conges/CalendarLegend.tsx`
    - Afficher la légende des types de congés avec couleurs
    - Afficher la légende des statuts
    - **Structure**: Composant simple avec badges colorés
    - _Exigences: 8.4, 8.5_

### Phase 9: Intégration et Finalisation

- [x] 9. Intégrer le module congés dans l'application
  - [x] 9.1 Créer les routes du module
    - **Fichier**: `src/routes/admin/conges_routes.tsx`
    - Définir toutes les routes du module congés
    - Intégrer avec ProtectedRoute et RBAC
    - **Structure**: Suivre le pattern de `hr_routes.tsx`
    - _Exigences: Architecture globale_
  
  - [x] 9.2 Mettre à jour le layout HR
    - **Fichier**: `src/pages/admin/hr/layout.tsx`
    - Ajouter les items de menu pour le module congés:
      - Mes Demandes
      - Toutes les Demandes
      - Soldes
      - Types de Congés
      - Jours Fériés
      - Calendrier
      - Statistiques
    - **Structure**: Suivre le pattern existant
    - _Exigences: Architecture globale_
  
  - [x] 9.3 Mettre à jour les traductions
    - **Fichiers**: `src/locales/fr/translation.json`, `src/locales/en/translation.json`
    - Ajouter toutes les clés de traduction pour le module congés
    - **Structure**: Suivre le pattern existant
    - _Exigences: 8.6_
  
  - [x] 9.4 Créer les tests unitaires
    - Tester les services API
    - Tester les hooks personnalisés
    - Tester les composants principaux
    - Tester les calculs de jours ouvrables
    - **Structure**: Suivre le pattern de test existant
    - _Exigences: Architecture globale_
  
  - [x] 9.5 Optimiser les performances
    - Implémenter le lazy loading des composants
    - Optimiser les requêtes avec React Query
    - Mettre en cache les données fréquentes
    - **Structure**: Suivre les best practices
    - _Exigences: 9.1, 9.2, 9.3, 9.4, 9.5_

### Phase 10: Audit et Documentation

- [x] 10. Finaliser l'audit et la documentation
  - [x] 10.1 Intégrer l'audit pour le module congés
    - Enregistrer tous les événements CRUD
    - Enregistrer les validations/rejets
    - Enregistrer les modifications de soldes
    - **Structure**: Utiliser le service d'audit existant
    - _Exigences: 10.1, 10.2, 10.4, 10.5_
  
  - [x] 10.2 Créer la documentation utilisateur
    - Documenter les processus de demande
    - Documenter le workflow de validation
    - Documenter la gestion des soldes
    - **Structure**: Markdown dans `/docs`
    - _Exigences: Architecture globale_
  
  - [x] 10.3 Créer la documentation technique
    - Documenter l'architecture du module
    - Documenter les services API
    - Documenter les hooks et composants
    - **Structure**: JSDoc et Markdown
    - _Exigences: Architecture globale_

## Résumé des Patterns à Suivre

### Services API
- Pagination: `skip`, `limit`, `no_pagination`
- Filtrage: paramètres de requête typés
- Expansion: `expand=employe,type_conge`
- Ordering: `-created_at` pour tri descendant
- Gestion d'erreurs: `APIError` avec status et details

### Hooks React Query
- Utiliser `useQuery` pour les lectures
- Utiliser `useMutation` pour les écritures
- Invalider les queries après mutations
- Afficher toast notifications

### Composants UI
- Dialog pour entités simples (≤ 4 colonnes)
- Pages pour entités complexes (> 4 colonnes)
- TablePagination pour toutes les listes
- no_pagination=true pour les dropdowns
- Badges colorés pour les statuts

### RBAC
- Utiliser `useRBAC` pour vérifications
- Protéger avec `<ProtectedRoute>`
- Conditionner avec `<Can>` / `<Cannot>`
- Permissions: `conge:view`, `conge:create`, `conge:approve`, etc.

### Navigation
- Boutons retour dans les formulaires
- Chemins cohérents: `/hr/conges/[entity]`
- Sidebar contextuel dans le layout HR

## Notes Importantes

- Toutes les pages doivent être dans `src/pages/admin/hr/conges/`
- Tous les composants doivent être dans `src/components/conges/`
- Suivre strictement les patterns de user-management-system
- Utiliser TypeScript strict
- Implémenter l'internationalisation dès le début
- Tester chaque fonctionnalité avant de passer à la suivante
