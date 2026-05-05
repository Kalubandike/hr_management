# Plan d'Implémentation : Système de Gestion de la Paie

## Vue d'Ensemble

Ce plan d'implémentation convertit la conception du système de gestion de la paie en tâches de développement incrémentales. L'implémentation suit strictement les patterns établis dans user-management-system et conge-management-system et s'intègre parfaitement avec le système RH existant.

## Règles Fondamentales d'Implémentation

### 1. Règle d'Emplacement des Pages
**OBLIGATOIRE**: Toutes les pages du module paie doivent être créées dans `src/pages/admin/paie/`

### 2. Règle de Complexité des Formulaires
**OBLIGATOIRE**: Appliquer la règle de complexité:
- **≤ 4 colonnes** → **Dialogs** (Alert simple)
- **> 4 colonnes** → **Pages** (RetenueEmploye, EntreePaie)

### 3. Patterns de Service API
**OBLIGATOIRE**: Suivre les patterns backend rhBackFast:
- Pagination: `skip`, `limit`, `no_pagination`
- Filtrage: paramètres de requête spécifiques
- Expansion: `expand=employe,periode`
- Ordering: `-created_at` pour tri descendant

### 4. Intégration RBAC
**OBLIGATOIRE**: Utiliser `useRBAC` pour toutes les vérifications de permissions

## Tâches

### Phase 1: Fondations et Modèles de Données

- [x] 1. Créer les interfaces TypeScript pour le module paie
  - [x] 1.1 Créer les interfaces de base
    - **Fichier**: `src/types/paie_app.ts` ✅
    - Définir `Alert`, `RetenueEmploye`, `PeriodePaie`, `EntreePaie` ✅
    - Définir les types de filtres: `AlertFilters`, `RetenueFilters`, `PeriodeFilters`, `EntreeFilters` ✅
    - Définir les types de statistiques: `PaieStats`, `PeriodeSummary`, `EmployeePayHistory` ✅
    - Définir les constantes: `PERIOD_STATUS`, `DEDUCTION_TYPES`, `ALERT_TYPES`, `ALERT_SEVERITY` ✅
    - **Structure**: Suivre le pattern de `src/types/conge_app.ts` ✅
    - _Exigences: 1.1, 2.1, 3.1, 4.1_
  
  - [x] 1.2 Créer les schémas de validation Yup
    - **Fichier**: `src/schemas/paieValidation.ts` ✅
    - Créer `alertValidationSchema` ✅
    - Créer `retenueEmployeValidationSchema` (avec validation 40% salaire net) ✅
    - Créer `periodePaieValidationSchema` ✅
    - Créer `entreePaieValidationSchema` ✅
    - **Structure**: Suivre le pattern de validation existant ✅
    - _Exigences: 1.1, 2.1, 3.1, 4.1_

### Phase 2: Services API et Hooks

- [x] 2. Créer les services API pour le module paie
  - [x] 2.1 Créer le service de base
    - **Fichier**: `src/services/paieAppService.ts` ✅
    - Créer `PaieAppService` avec méthodes CRUD pour chaque entité ✅
    - Implémenter la gestion des erreurs avec `APIError` ✅
    - Supporter pagination (skip/limit/no_pagination) ✅
    - Supporter filtrage et ordering ✅
    - Supporter expansion des relations ✅
    - **Endpoints Backend**: Tous implémentés ✅
    - **Structure**: Suivre le pattern de `src/services/congeAppService.ts` ✅
    - _Exigences: 1.1-1.3, 2.1-2.3, 3.1-3.6, 4.1-4.4, 5.1-5.4, 6.1-6.5_
  
  - [x] 2.2 Créer les hooks personnalisés React Query
    - **Fichier**: `src/hooks/usePaieApp.ts` ✅
    - Créer `useAlerts(filters?)` - CRUD alertes avec filtres ✅
    - Créer `useRetenues(filters?)` - CRUD retenues avec filtres ✅
    - Créer `usePeriodes(filters?)` - CRUD périodes avec filtres ✅
    - Créer `useEntrees(filters?)` - CRUD entrées avec filtres ✅
    - Créer `usePayrollExports()` - Exports et bulletins ✅
    - Créer `usePaieStatistics()` - Statistiques diverses ✅
    - Implémenter invalidation automatique des queries ✅
    - Implémenter notifications toast sur succès/erreur ✅
    - **Structure**: Suivre le pattern de `src/hooks/useCongeApp.ts` ✅
    - _Exigences: 1.1-1.3, 2.1-2.3, 3.1-3.6, 4.1-4.4, 5.1-5.4, 6.1-6.5_

### Phase 3: Gestion des Alertes (Dialog Pattern)

- [x] 3. Implémenter la gestion des alertes
  - [x] 3.1 Créer la page de liste des alertes
    - **Emplacement**: `src/pages/admin/paie/alertes/AlertesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres (type, sévérité, statut, employé, période)
    - Afficher badges colorés pour sévérité (LOW=info, MEDIUM=warning, HIGH=danger, CRITICAL=error)
    - Ajouter bouton "Nouvelle Alerte"
    - Afficher statistiques (total, actives, résolues)
    - Actions: Voir détails, Marquer comme lue, Résoudre, Envoyer notification
    - **Structure**: Suivre le pattern de liste standardisé
    - **Navigation**: Accessible via `/paie/alertes`
    - _Exigences: 1.1, 4.1_
  
  - [x] 3.2 Créer le dialog de création/édition d'alerte
    - **Composant**: `src/components/paie/AlertDialog.tsx`
    - Implémenter formulaire avec validation Yup
    - Champs: type, sévérité, titre, message, employé (optionnel), période (optionnel)
    - **Note**: Alert = 4 colonnes → Dialog (règle ≤ 4 colonnes)
    - **Structure**: Dialog simple
    - _Exigences: 1.2_
  
  - [x] 3.3 Créer le dialog de détails d'alerte
    - **Composant**: `src/components/paie/AlertDetailDialog.tsx`
    - Afficher toutes les informations de l'alerte
    - Afficher historique (créée par, lue par, résolue par)
    - Actions: Marquer comme lue, Résoudre, Envoyer notification
    - **Structure**: Dialog en lecture seule avec actions
    - _Exigences: 1.3_
  
  - [x] 3.4 Intégrer RBAC pour les alertes
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `alert:view`, `alert:create`, `alert:update`
    - Protéger les boutons d'action avec `<Can>`
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 4: Gestion des Retenues Employés (Page Pattern)

- [x] 4. Implémenter la gestion des retenues
  - [x] 4.1 Créer la page de liste des retenues
    - **Emplacement**: `src/pages/admin/paie/retenues/RetenuesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres avancés:
      - Recherche (description)
      - Employé (dropdown avec no_pagination=true)
      - Type de retenue (AVANCE_SALAIRE, PRET, ASSURANCE, SYNDICAT, AUTRE)
      - Statut (active/inactive)
      - Période (date_debut, date_fin)
    - Afficher progression (ProgressBar: montant_deja_deduit / montant_total)
    - Ajouter bouton "Nouvelle Retenue"
    - Afficher statistiques (total actives, montant total à déduire, montant déjà déduit)
    - **Note**: RetenueEmploye = 8+ colonnes → Pages CRUD (règle > 4 colonnes)
    - **Structure**: Page complète avec filtres avancés
    - **Navigation**: Accessible via `/paie/retenues`
    - _Exigences: 2.1_
  
  - [x] 4.2 Créer la page de formulaire de retenue
    - **Emplacement**: `src/pages/admin/paie/retenues/RetenueFormPage.tsx`
    - Implémenter formulaire multi-sections:
      - Section 1: Informations générales (employé, type, description)
      - Section 2: Montants (mensuel, total, dates)
      - Section 3: Options (récurrente, informations bancaires)
    - Calculer automatiquement le nombre de mois
    - Valider que montant mensuel ≤ 40% du salaire net de l'employé
    - Afficher le salaire net de l'employé pour référence
    - **Structure**: Page complète avec Cards et sections
    - **Navigation**: Bouton retour vers `/paie/retenues`
    - _Exigences: 2.2, 2.3_
  
  - [x] 4.3 Intégrer RBAC pour les retenues
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `retenue:view`, `retenue:create`, `retenue:update`
    - Protéger les boutons d'action avec `<Can>`
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 5: Gestion des Périodes de Paie (Page Pattern)

- [x] 5. Implémenter la gestion des périodes
  - [x] 5.1 Créer la page de liste des périodes
    - **Emplacement**: `src/pages/admin/paie/periodes/PeriodesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres:
      - Année (dropdown)
      - Mois (dropdown)
      - Statut (DRAFT, PROCESSING, COMPLETED, FINALIZED, APPROVED, PAID, ARCHIVED)
    - Afficher badges colorés pour les statuts
    - Afficher statistiques par période (nombre employés, montant total)
    - Ajouter bouton "Nouvelle Période"
    - Actions contextuelles selon statut:
      - DRAFT: Traiter, Supprimer
      - COMPLETED: Finaliser
      - FINALIZED: Approuver
      - APPROVED: Marquer comme payé
      - PAID: Archiver, Exporter, Générer bulletins
    - **Structure**: Page complète avec actions contextuelles
    - **Navigation**: Accessible via `/paie/periodes`
    - _Exigences: 3.1, 3.2_
  
  - [x] 5.2 Créer la page de détails de période
    - **Emplacement**: `src/pages/admin/paie/periodes/PeriodeDetailPage.tsx`
    - Implémenter TabView avec onglets:
      - **Récapitulatif**: Statistiques globales de la période
      - **Entrées**: Liste des entrées de paie avec filtres
      - **Alertes**: Alertes liées à cette période
      - **Historique**: Historique des modifications
    - Afficher workflow de statut avec Timeline
    - Actions contextuelles en haut de page
    - **Structure**: Page avec TabView
    - **Navigation**: Accessible via `/paie/periodes/:id`
    - _Exigences: 3.1-3.6, 6.2_
  
  - [x] 5.3 Créer le dialog de création de période
    - **Composant**: `src/components/paie/PeriodeDialog.tsx`
    - Champs: Mois, Année
    - Validation: Vérifier qu'aucune période active n'existe pour ce mois
    - **Structure**: Dialog simple
    - _Exigences: 3.2_
  
  - [x] 5.4 Implémenter les actions de workflow
    - **Composant**: `src/components/paie/PeriodeActions.tsx`
    - Boutons contextuels selon statut
    - Confirmations pour actions critiques
    - Feedback visuel pendant traitement
    - **Structure**: Composant réutilisable
    - _Exigences: 3.3, 3.4, 3.5, 3.6_
  
  - [x] 5.5 Intégrer RBAC pour les périodes
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `periode:view`, `periode:create`, `periode:update`
    - Protéger les actions selon le rôle:
      - Gestionnaire: Créer, Traiter, Finaliser
      - Responsable RH: Approuver
      - Directeur: Marquer comme payé
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 6: Gestion des Entrées de Paie (Page Pattern)

- [x] 6. Implémenter la gestion des entrées
  - [x] 6.1 Créer la page de liste des entrées
    - **Emplacement**: `src/pages/admin/paie/entrees/EntreesPage.tsx`
    - Implémenter liste avec TablePagination
    - Ajouter filtres:
      - Période (dropdown)
      - Employé (dropdown avec no_pagination=true)
      - Service (dropdown)
      - Validé (oui/non)
    - Afficher colonnes: Employé, Service, Salaire brut, Salaire net, Statut validation
    - Ajouter actions: Voir détails, Modifier, Recalculer
    - Afficher totaux en bas de liste
    - **Structure**: Page complète avec totaux
    - **Navigation**: Accessible via `/paie/entrees`
    - _Exigences: 4.1_
  
  - [x] 6.2 Créer la page de détails d'entrée
    - **Emplacement**: `src/pages/admin/paie/entrees/EntreeDetailPage.tsx`
    - Implémenter affichage détaillé avec Cards:
      - Card 1: Informations employé
      - Card 2: Salaire brut (base + primes + heures sup + allocations)
      - Card 3: Cotisations INSS (employeur et employé)
      - Card 4: IRE (avec détail du calcul par tranche)
      - Card 5: Retenues (liste des retenues appliquées)
      - Card 6: Salaire net final
    - Afficher formules de calcul
    - Bouton "Modifier" et "Recalculer"
    - Historique des modifications en bas
    - **Structure**: Page avec Cards détaillées
    - **Navigation**: Accessible via `/paie/entrees/:id`
    - _Exigences: 4.2_
  
  - [x] 6.3 Créer la page de modification d'entrée
    - **Emplacement**: `src/pages/admin/paie/entrees/EntreeFormPage.tsx`
    - Implémenter formulaire avec sections:
      - Section 1: Salaire de base
      - Section 2: Primes (liste éditable)
      - Section 3: Heures supplémentaires
      - Section 4: Allocations familiales (calculées automatiquement)
    - Recalcul automatique en temps réel
    - Afficher aperçu du salaire net
    - Validation avant sauvegarde
    - **Structure**: Page avec formulaire et aperçu
    - **Navigation**: Accessible via `/paie/entrees/:id/edit`
    - _Exigences: 4.3_
  
  - [x] 6.4 Intégrer RBAC pour les entrées
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `entree:view`, `entree:update`
    - Protéger les boutons d'action avec `<Can>`
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 7: Bulletins de Paie et Exports

- [x] 7. Implémenter la génération et l'export
  - [x] 7.1 Créer la page d'export
    - **Emplacement**: `src/pages/admin/paie/exports/ExportsPage.tsx`
    - Sélection de période
    - Options d'export:
      - Excel (détaillé)
      - CSV (simple)
      - Bulletins PDF (un ou tous)
    - Boutons d'export avec feedback
    - Historique des exports
    - **Structure**: Page simple avec options
    - **Navigation**: Accessible via `/paie/exports`
    - _Exigences: 5.1, 5.2, 5.3, 5.4_
  
  - [x] 7.2 Créer le composant de prévisualisation de bulletin
    - **Composant**: `src/components/paie/PayslipPreview.tsx`
    - Afficher le bulletin dans un Dialog
    - Bouton "Télécharger PDF"
    - **Structure**: Dialog avec iframe ou canvas
    - _Exigences: 5.1_
  
  - [x] 7.3 Intégrer RBAC pour les exports
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `payroll:view`, `payroll:export`, `payroll:generate`
    - Protéger les boutons d'action avec `<Can>`
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 8: Statistiques et Rapports

- [x] 8. Implémenter les statistiques et rapports
  - [x] 8.1 Créer le dashboard de paie
    - **Emplacement**: `src/pages/admin/paie/dashboard/PaieDashboard.tsx`
    - Afficher KPIs:
      - Montant total du mois
      - Nombre d'employés payés
      - Alertes actives
      - Périodes en cours
    - Graphiques:
      - Évolution des salaires (12 mois)
      - Répartition par service
      - Top 10 salaires
    - Liste des alertes critiques
    - Actions rapides
    - **Structure**: Dashboard avec Cards et Charts
    - **Navigation**: Accessible via `/paie/dashboard`
    - _Exigences: 6.1_
  
  - [x] 8.2 Créer la page de statistiques détaillées
    - **Emplacement**: `src/pages/admin/paie/statistiques/StatistiquesPage.tsx`
    - Implémenter TabView avec onglets:
      - **Récapitulatif Période**: Sélection période + statistiques
      - **Historique Employé**: Sélection employé + historique 12 mois
      - **Analyse Comparative**: Comparaison entre périodes
      - **Top Salaires**: Liste des plus hauts salaires
      - **Récapitulatif Annuel**: Statistiques annuelles
    - Graphiques interactifs (Chart.js ou Recharts)
    - Export des statistiques en Excel
    - **Structure**: Page avec TabView et Charts
    - **Navigation**: Accessible via `/paie/statistiques`
    - _Exigences: 6.2, 6.3, 6.4, 6.5_
  
  - [x] 8.3 Intégrer RBAC pour les statistiques
    - Utiliser `useRBAC` pour vérifier permissions
    - Permissions: `payroll:view`
    - Protéger l'accès aux statistiques sensibles
    - **Structure**: Suivre le pattern RBAC existant
    - _Exigences: Permissions_

### Phase 9: Layout et Navigation

- [x] 9. Créer le layout et la navigation du module paie
  - [x] 9.1 Créer le layout du module
    - **Fichier**: `src/pages/admin/paie/layout.tsx`
    - Implémenter sidebar contextuel avec menu items:
      - Dashboard
      - Périodes de paie
      - Entrées de paie
      - Retenues employés
      - Alertes
      - Exports
      - Statistiques
    - Icônes appropriées pour chaque item
    - Support mobile avec SidebarItemsMob
    - **Structure**: Suivre le pattern de `src/pages/admin/conges/layout.tsx`
    - _Exigences: Architecture_
  
  - [x] 9.2 Créer les routes du module
    - **Fichier**: `src/routes/admin/paie/paie_routes.tsx`
    - Définir toutes les routes avec lazy loading:
      - `/paie/dashboard`
      - `/paie/periodes` (liste, détails)
      - `/paie/entrees` (liste, détails, édition)
      - `/paie/retenues` (liste, création, édition)
      - `/paie/alertes`
      - `/paie/exports`
      - `/paie/statistiques`
    - Handles pour breadcrumbs
    - **Structure**: Suivre le pattern de `src/routes/admin/conges/conges_routes.tsx`
    - _Exigences: Architecture_
  
  - [x] 9.3 Intégrer les routes dans admin_routes
    - **Fichier**: `src/routes/admin/admin_routes.tsx`
    - Importer et ajouter `paieRoutes` dans les children
    - **Structure**: Suivre le pattern existant
    - _Exigences: Architecture_
  
  - [x] 9.4 Ajouter l'entrée dans la sidebar principale
    - **Fichier**: `src/layouts/Sidebar.tsx`
    - Ajouter item "Paie" avec icône et lien vers `/paie/dashboard`
    - Permissions: `payroll:view`
    - **Structure**: Suivre le pattern existant
    - _Exigences: Architecture_

### Phase 10: Traductions et Finalisation

- [-] 10. Finaliser les traductions et la documentation
  - [x] 10.1 Ajouter les traductions
    - **Fichiers**: `src/locales/fr/translation.json`, `src/locales/en/translation.json`
    - Ajouter toutes les clés de traduction pour le module paie
    - Sections: paie.*, alert.*, retenue.*, periode.*, entree.*
    - **Structure**: Suivre le pattern existant
    - _Exigences: Utilisabilité_
  
  - [x] 10.2 Créer la documentation utilisateur
    - **Fichier**: `hr_management/docs/PAIE_USER_GUIDE.md`
    - Guide complet d'utilisation du module
    - Captures d'écran et exemples
    - FAQ
    - **Structure**: Documentation markdown
    - _Exigences: Documentation_
  
  - [-] 10.3 Créer la documentation technique
    - **Fichier**: `hr_management/docs/PAIE_TECHNICAL.md`
    - Architecture du module
    - API endpoints
    - Modèles de données
    - Formules de calcul
    - **Structure**: Documentation markdown
    - _Exigences: Documentation_

## Notes d'Implémentation

### Ordre d'Exécution Recommandé
1. Phase 1: Fondations (types et validation)
2. Phase 2: Services et hooks
3. Phase 9: Layout et navigation (pour tester rapidement)
4. Phase 3: Alertes (simple, pour valider le pattern)
5. Phase 4: Retenues (complexité moyenne)
6. Phase 5: Périodes (complexité élevée)
7. Phase 6: Entrées (complexité élevée)
8. Phase 7: Exports
9. Phase 8: Statistiques
10. Phase 10: Traductions et documentation

### Dépendances Entre Tâches
- Phase 2 dépend de Phase 1
- Phases 3-8 dépendent de Phase 2
- Phase 9 peut être faite en parallèle avec Phase 3
- Phase 10 doit être faite en dernier

### Points d'Attention
1. **Calculs de Paie**: Utiliser Decimal pour la précision, valider avec le backend
2. **Workflow de Période**: Respecter strictement les transitions de statut
3. **Validation des Retenues**: Vérifier la règle des 40% du salaire net
4. **Performance**: Optimiser les requêtes pour les listes longues
5. **Sécurité**: Chiffrer les données sensibles, audit complet
6. **RBAC**: Vérifier les permissions à chaque action

### Tests Recommandés
1. Tests unitaires pour les calculs de paie
2. Tests d'intégration pour le workflow de période
3. Tests de validation pour les retenues
4. Tests de performance pour les exports
5. Tests de sécurité pour les permissions

## Estimation
- **Phase 1**: 4 heures
- **Phase 2**: 8 heures
- **Phase 3**: 6 heures
- **Phase 4**: 8 heures
- **Phase 5**: 12 heures
- **Phase 6**: 10 heures
- **Phase 7**: 6 heures
- **Phase 8**: 10 heures
- **Phase 9**: 4 heures
- **Phase 10**: 4 heures

**Total estimé**: 72 heures (9 jours de développement)
