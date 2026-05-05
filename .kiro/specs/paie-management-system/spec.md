# Spécification : Système de Gestion de la Paie

## Vue d'Ensemble

Le système de gestion de la paie permet de gérer l'ensemble du processus de paie des employés, incluant les calculs de salaire, les retenues, les périodes de paie, les bulletins de paie et les statistiques. Le système s'intègre avec le module RH existant et suit les réglementations congolaises (INSS, IRE, allocations familiales).

## Objectifs

1. Automatiser les calculs de paie avec les cotisations sociales et fiscales
2. Gérer les périodes de paie avec workflow d'approbation
3. Gérer les retenues employés (avances, prêts, assurances)
4. Générer les bulletins de paie et exports comptables
5. Fournir des statistiques et rapports détaillés
6. Gérer les alertes et notifications du système de paie

## Acteurs

- **Gestionnaire de Paie** : Crée et traite les périodes de paie, gère les retenues
- **Responsable RH** : Valide et approuve les périodes de paie
- **Directeur Financier** : Approuve les paiements finaux
- **Employé** : Consulte ses bulletins de paie et historique
- **Comptable** : Exporte les données pour la comptabilité

## Règles Métier

### 1. Calculs de Paie

#### 1.1 Salaire Brut
- Salaire de base + primes + heures supplémentaires
- Allocations familiales selon barème (0-3 enfants + 3000 FC par enfant supplémentaire)

#### 1.2 Cotisations INSS Employeur
- Pension : 6% du salaire brut (plafonné à 27,000 FC)
- Risque professionnel : 6% du salaire brut (plafonné à 2,400 FC)

#### 1.3 Cotisations INSS Employé
- 4% du salaire brut (plafonné à 18,000 FC)

#### 1.4 IRE (Impôt sur le Revenu)
Barème progressif :
- 0 à 150,000 FC : 0%
- 150,001 à 300,000 FC : 20%
- Au-delà de 300,000 FC : 30%

#### 1.5 Salaire Net
```
Salaire Net = Salaire Brut 
            - INSS Employé 
            - IRE 
            - Retenues diverses
```

### 2. Gestion des Périodes de Paie

#### 2.1 Statuts de Période
- **DRAFT** : Brouillon en cours de création
- **PROCESSING** : Calculs en cours
- **COMPLETED** : Calculs terminés
- **FINALIZED** : Finalisée, prête pour approbation
- **APPROVED** : Approuvée par le responsable
- **PAID** : Salaires payés
- **ARCHIVED** : Archivée

#### 2.2 Workflow
1. Création de la période (DRAFT)
2. Traitement et calculs (PROCESSING → COMPLETED)
3. Finalisation (FINALIZED)
4. Approbation RH (APPROVED)
5. Paiement (PAID)
6. Archivage (ARCHIVED)

#### 2.3 Contraintes
- Une seule période active par mois
- Impossible de modifier une période approuvée
- Les calculs doivent être validés avant finalisation

### 3. Gestion des Retenues

#### 3.1 Types de Retenues
- **AVANCE_SALAIRE** : Avance sur salaire
- **PRET** : Prêt à rembourser
- **ASSURANCE** : Assurance
- **SYNDICAT** : Cotisation syndicale
- **AUTRE** : Autres retenues

#### 3.2 Règles de Retenue
- Montant mensuel défini
- Montant total à déduire
- Suivi du montant déjà déduit
- Date de début et fin
- Peut être récurrente ou ponctuelle
- Peut être activée/désactivée

#### 3.3 Validation
- Le montant mensuel ne peut pas dépasser 40% du salaire net
- Les retenues actives sont automatiquement appliquées lors du calcul de paie

### 4. Alertes et Notifications

#### 4.1 Types d'Alertes
- **MISSING_DATA** : Données manquantes
- **CALCULATION_ERROR** : Erreur de calcul
- **VALIDATION_ERROR** : Erreur de validation
- **THRESHOLD_EXCEEDED** : Seuil dépassé
- **APPROVAL_REQUIRED** : Approbation requise
- **PAYMENT_DUE** : Paiement dû

#### 4.2 Niveaux de Sévérité
- **LOW** : Information
- **MEDIUM** : Attention requise
- **HIGH** : Action requise
- **CRITICAL** : Action urgente

#### 4.3 Statuts d'Alerte
- **ACTIVE** : Active
- **ACKNOWLEDGED** : Prise en compte
- **RESOLVED** : Résolue
- **DISMISSED** : Ignorée

### 5. Exports et Rapports

#### 5.1 Formats d'Export
- Excel (.xlsx)
- CSV (.csv)
- PDF (bulletins de paie)

#### 5.2 Types de Rapports
- Récapitulatif de période
- Historique employé
- Analyse comparative
- Top salaires
- Statistiques annuelles
- Dashboard de paie

## Exigences Fonctionnelles

### 1. Gestion des Alertes

#### 1.1 Liste des Alertes
- Afficher toutes les alertes avec filtres (type, sévérité, statut)
- Pagination et tri
- Badges colorés selon sévérité
- Actions : Voir détails, Marquer comme lue, Résoudre

#### 1.2 Création d'Alerte
- Type d'alerte (sélection)
- Sévérité (LOW, MEDIUM, HIGH, CRITICAL)
- Titre et message
- Employé concerné (optionnel)
- Période de paie concernée (optionnel)
- Détails additionnels (JSON)

#### 1.3 Gestion d'Alerte
- Marquer comme lue (acknowledged)
- Résoudre l'alerte
- Envoyer notification email
- Historique des actions

### 2. Gestion des Retenues Employés

#### 2.1 Liste des Retenues
- Afficher toutes les retenues avec filtres
- Filtres : Employé, Type, Statut (active/inactive), Période
- Afficher progression (montant déduit / montant total)
- Actions : Créer, Modifier, Activer/Désactiver

#### 2.2 Création de Retenue
- Sélection employé
- Type de retenue
- Description
- Montant mensuel et montant total
- Dates de début et fin
- Récurrente ou ponctuelle
- Informations bancaires (optionnel)

#### 2.3 Validation de Retenue
- Vérifier que le montant mensuel ≤ 40% du salaire net
- Vérifier les dates (début < fin)
- Vérifier que l'employé existe et est actif

### 3. Gestion des Périodes de Paie

#### 3.1 Liste des Périodes
- Afficher toutes les périodes avec filtres
- Filtres : Année, Mois, Statut
- Afficher statistiques (nombre employés, montant total)
- Actions : Créer, Traiter, Finaliser, Approuver, Exporter

#### 3.2 Création de Période
- Sélection mois et année
- Vérification qu'aucune période active n'existe
- Statut initial : DRAFT

#### 3.3 Traitement de Période
- Lancer les calculs pour tous les employés actifs
- Créer les entrées de paie
- Calculer salaires bruts, cotisations, impôts, retenues
- Générer les alertes si nécessaire
- Passer au statut COMPLETED

#### 3.4 Finalisation de Période
- Valider tous les calculs
- Vérifier qu'il n'y a pas d'alertes critiques
- Passer au statut FINALIZED

#### 3.5 Approbation de Période
- Vérifier les permissions (responsable RH)
- Passer au statut APPROVED
- Envoyer notifications

#### 3.6 Marquage comme Payé
- Vérifier les permissions (directeur financier)
- Passer au statut PAID
- Enregistrer la date de paiement

### 4. Gestion des Entrées de Paie

#### 4.1 Liste des Entrées
- Afficher toutes les entrées d'une période
- Filtres : Employé, Service, Statut de validation
- Afficher détails de calcul
- Actions : Voir détails, Modifier, Recalculer

#### 4.2 Détails d'Entrée
- Informations employé
- Salaire de base et primes
- Allocations familiales
- Cotisations INSS (employeur et employé)
- IRE calculé
- Retenues appliquées
- Salaire net final
- Historique des modifications

#### 4.3 Modification d'Entrée
- Modifier salaire de base
- Ajouter/modifier primes
- Ajouter/modifier heures supplémentaires
- Recalculer automatiquement

#### 4.4 Validation d'Entrée
- Vérifier cohérence des calculs
- Vérifier que les retenues ne dépassent pas 40%
- Marquer comme validée

### 5. Bulletins de Paie et Exports

#### 5.1 Génération de Bulletin
- Générer PDF pour un employé
- Inclure toutes les informations de calcul
- Logo entreprise et informations légales
- Signature électronique

#### 5.2 Génération en Masse
- Générer bulletins pour tous les employés d'une période
- Téléchargement en ZIP

#### 5.3 Export Excel
- Export détaillé de la période
- Feuilles : Récapitulatif, Détails, Cotisations, Retenues
- Format comptable

#### 5.4 Export CSV
- Export simple pour import comptable
- Colonnes configurables

### 6. Statistiques et Rapports

#### 6.1 Dashboard de Paie
- Statistiques du mois en cours
- Comparaison avec mois précédent
- Alertes actives
- Périodes en cours

#### 6.2 Récapitulatif de Période
- Nombre d'employés payés
- Montant total brut et net
- Total cotisations INSS
- Total IRE
- Total retenues

#### 6.3 Historique Employé
- Historique de paie sur 12 mois
- Évolution du salaire
- Graphiques

#### 6.4 Analyse Comparative
- Comparaison entre périodes
- Évolution des coûts
- Analyse par service

#### 6.5 Top Salaires
- Liste des plus hauts salaires
- Filtrable par service

## Exigences Non Fonctionnelles

### 1. Performance
- Calcul de paie pour 1000 employés en moins de 2 minutes
- Génération de bulletin PDF en moins de 3 secondes
- Export Excel en moins de 10 secondes

### 2. Sécurité
- Chiffrement des données sensibles (salaires)
- Audit de toutes les modifications
- Permissions strictes par rôle
- Signature électronique des bulletins

### 3. Fiabilité
- Précision des calculs à 2 décimales
- Sauvegarde automatique des calculs
- Historique complet des modifications
- Validation à chaque étape

### 4. Utilisabilité
- Interface intuitive pour les gestionnaires de paie
- Feedback visuel sur les calculs
- Alertes claires et actionnables
- Export en un clic

## Permissions RBAC

### Permissions Requises

#### Alertes
- `alert:view` : Voir les alertes
- `alert:create` : Créer des alertes
- `alert:update` : Modifier/résoudre des alertes

#### Retenues
- `retenue:view` : Voir les retenues
- `retenue:create` : Créer des retenues
- `retenue:update` : Modifier des retenues

#### Périodes
- `periode:view` : Voir les périodes
- `periode:create` : Créer des périodes
- `periode:update` : Traiter/finaliser/approuver des périodes

#### Entrées
- `entree:view` : Voir les entrées de paie
- `entree:update` : Modifier des entrées

#### Paie
- `payroll:view` : Voir les données de paie
- `payroll:export` : Exporter les données
- `payroll:generate` : Générer les bulletins

### Groupes Recommandés

#### Gestionnaire de Paie
- Toutes les permissions sauf approbation finale

#### Responsable RH
- Toutes les permissions de visualisation
- Approbation des périodes

#### Directeur Financier
- Visualisation complète
- Approbation des paiements

#### Employé
- Visualisation de ses propres bulletins uniquement

## Intégrations

### 1. Module RH
- Récupération des données employés
- Récupération des contrats actifs
- Récupération des services et postes

### 2. Module Congés
- Prise en compte des absences non payées
- Calcul des jours travaillés

### 3. Module Audit
- Enregistrement de toutes les actions
- Traçabilité complète

### 4. Système de Notifications
- Notifications email pour les alertes
- Notifications pour les approbations requises

## Contraintes Techniques

### 1. Backend (rhBackFast)
- FastAPI avec SQLAlchemy
- PostgreSQL pour la base de données
- Calculs avec Decimal pour la précision
- Services métier séparés

### 2. Frontend (hr_management)
- React avec TypeScript
- PrimeReact pour les composants UI
- React Query pour la gestion d'état
- Yup pour la validation

### 3. Structure Frontend
- Pages dans `src/pages/admin/paie/`
- Services dans `src/services/paieAppService.ts`
- Types dans `src/types/paie_app.ts`
- Hooks dans `src/hooks/usePaieApp.ts`
- Routes dans `src/routes/admin/paie/paie_routes.tsx`
- Layout dans `src/pages/admin/paie/layout.tsx`

## Livrables

1. Spécification complète (ce document)
2. Plan d'implémentation avec tâches détaillées
3. Interfaces TypeScript et schémas de validation
4. Services API et hooks React Query
5. Composants et pages UI
6. Tests unitaires et d'intégration
7. Documentation utilisateur
