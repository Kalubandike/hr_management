# Guide Utilisateur - Module de Gestion de la Paie

## Table des Matières

1. [Introduction](#introduction)
2. [Accès au Module](#accès-au-module)
3. [Tableau de Bord](#tableau-de-bord)
4. [Gestion des Périodes de Paie](#gestion-des-périodes-de-paie)
5. [Gestion des Retenues Employés](#gestion-des-retenues-employés)
6. [Gestion des Alertes](#gestion-des-alertes)
7. [Entrées de Paie](#entrées-de-paie)
8. [Exports et Bulletins](#exports-et-bulletins)
9. [Statistiques et Rapports](#statistiques-et-rapports)
10. [FAQ](#faq)

---

## Introduction

Le module de gestion de la paie permet de gérer l'ensemble du processus de paie des employés de votre organisation. Il automatise les calculs de salaire selon les réglementations congolaises (INSS, IRE, allocations familiales) et offre un workflow complet d'approbation.

### Fonctionnalités Principales

- **Calculs automatiques** : Salaire brut, cotisations INSS, IRE, allocations familiales
- **Workflow d'approbation** : Processus structuré de validation des périodes de paie
- **Gestion des retenues** : Avances, prêts, assurances avec suivi automatique
- **Génération de bulletins** : Bulletins de paie PDF individuels ou en masse
- **Exports comptables** : Excel et CSV pour l'intégration comptable
- **Statistiques détaillées** : Analyses par période, employé, service

### Rôles et Permissions

- **Gestionnaire de Paie** : Crée et traite les périodes, gère les retenues
- **Responsable RH** : Valide et approuve les périodes de paie
- **Directeur Financier** : Approuve les paiements finaux
- **Employé** : Consulte ses bulletins de paie et historique

---

## Accès au Module

### Navigation

1. Connectez-vous à l'application HR Management
2. Dans le menu latéral, cliquez sur **"Paie"**
3. Vous accédez au tableau de bord de la paie

### Menu du Module

Le menu de navigation du module paie comprend :

- **Tableau de bord** : Vue d'ensemble et statistiques
- **Périodes de paie** : Gestion des périodes mensuelles
- **Entrées de paie** : Détails des calculs par employé
- **Retenues employés** : Gestion des déductions
- **Alertes** : Notifications et alertes système
- **Exports** : Génération de bulletins et exports
- **Statistiques** : Rapports et analyses détaillées

---

## Tableau de Bord

Le tableau de bord offre une vue d'ensemble de l'état actuel de la paie.

### Indicateurs Clés (KPIs)

- **Montant total du mois** : Masse salariale nette à payer
- **Nombre d'employés payés** : Total des employés actifs
- **Alertes actives** : Nombre d'alertes nécessitant une attention
- **Périodes en cours** : Périodes non finalisées

### Graphiques

- **Évolution des salaires** : Tendance sur 12 mois
- **Répartition par service** : Distribution de la masse salariale
- **Top 10 salaires** : Employés les mieux rémunérés

### Actions Rapides

- Créer une nouvelle période
- Créer une nouvelle retenue
- Créer une alerte
- Voir les alertes critiques

---

## Gestion des Périodes de Paie

Les périodes de paie représentent les cycles mensuels de traitement de la paie.

### Créer une Nouvelle Période

1. Cliquez sur **"Périodes de paie"** dans le menu
2. Cliquez sur le bouton **"Nouvelle période"**
3. Sélectionnez le **mois** et l'**année**
4. Cliquez sur **"Créer"**

> **Note** : Une seule période peut être active par mois. Le système vérifie automatiquement qu'aucune période n'existe déjà.

### Workflow de Traitement

Une période passe par plusieurs statuts :

#### 1. DRAFT (Brouillon)
- Période créée mais non traitée
- **Action disponible** : Traiter

#### 2. PROCESSING (En traitement)
- Calculs en cours pour tous les employés
- Génération automatique des entrées de paie
- **Statut automatique** : Passe à COMPLETED une fois terminé

#### 3. COMPLETED (Terminée)
- Tous les calculs sont effectués
- **Action disponible** : Finaliser
- Vous pouvez encore modifier les entrées individuelles

#### 4. FINALIZED (Finalisée)
- Période verrouillée pour modifications
- Validation que tous les calculs sont corrects
- **Action disponible** : Approuver (Responsable RH uniquement)

#### 5. APPROVED (Approuvée)
- Période approuvée par le Responsable RH
- **Action disponible** : Marquer comme payé (Directeur uniquement)

#### 6. PAID (Payée)
- Salaires effectivement payés
- **Actions disponibles** : Archiver, Exporter, Générer bulletins

#### 7. ARCHIVED (Archivée)
- Période archivée pour historique
- Aucune modification possible

### Traiter une Période

1. Sélectionnez la période en statut DRAFT
2. Cliquez sur **"Traiter"**
3. Confirmez l'action
4. Le système :
   - Récupère tous les employés actifs
   - Calcule le salaire brut (base + primes + heures sup)
   - Calcule les allocations familiales
   - Calcule les cotisations INSS (employé et employeur)
   - Calcule l'IRE selon le barème progressif
   - Applique les retenues actives
   - Calcule le salaire net
   - Génère les alertes si nécessaire

### Détails d'une Période

Cliquez sur une période pour voir ses détails organisés en onglets :

#### Onglet Récapitulatif
- Statistiques globales de la période
- Nombre d'employés
- Montant total brut et net
- Total des cotisations et impôts
- Timeline du workflow

#### Onglet Entrées
- Liste de toutes les entrées de paie
- Filtres par employé, service, statut de validation
- Actions : Voir détails, Modifier, Recalculer

#### Onglet Alertes
- Alertes liées à cette période
- Filtres par type et sévérité
- Actions : Voir détails, Résoudre

#### Onglet Historique
- Historique complet des modifications
- Qui a fait quoi et quand
- Traçabilité complète

---

## Gestion des Retenues Employés

Les retenues sont des déductions appliquées automatiquement sur le salaire des employés.

### Types de Retenues

- **AVANCE_SALAIRE** : Avance sur salaire à rembourser
- **PRET** : Prêt accordé à l'employé
- **ASSURANCE** : Cotisation d'assurance
- **SYNDICAT** : Cotisation syndicale
- **AUTRE** : Autres types de retenues

### Créer une Retenue

1. Cliquez sur **"Retenues employés"** dans le menu
2. Cliquez sur **"Nouvelle retenue"**
3. Remplissez le formulaire :

#### Section 1 : Informations Générales
- **Employé** : Sélectionnez l'employé concerné
- **Type de retenue** : Choisissez le type
- **Description** : Décrivez la retenue (ex: "Avance du 15/01/2024")

#### Section 2 : Montants
- **Montant mensuel** : Montant à déduire chaque mois
- **Montant total** : Montant total de la retenue
- **Date de début** : Date de début de la retenue
- **Date de fin** : Date de fin (calculée automatiquement)

> **Règle importante** : Le montant mensuel ne peut pas dépasser 40% du salaire net de l'employé. Le système affiche le salaire net et la limite maximale.

#### Section 3 : Options
- **Récurrente** : Cochez si la retenue se répète automatiquement
- **Informations bancaires** : Coordonnées bancaires si nécessaire

4. Cliquez sur **"Enregistrer"**

### Suivi des Retenues

La liste des retenues affiche :

- **Progression** : Barre de progression (montant déduit / montant total)
- **Montant déduit** : Somme déjà prélevée
- **Montant restant** : Somme restant à déduire
- **Statut** : Active ou Inactive

### Activer/Désactiver une Retenue

- Cliquez sur l'icône d'activation/désactivation
- Une retenue inactive n'est pas appliquée lors des calculs de paie
- Utile pour suspendre temporairement une retenue

### Filtres Disponibles

- Par employé
- Par type de retenue
- Par statut (active/inactive)
- Par période (date de début/fin)

---

## Gestion des Alertes

Les alertes signalent des situations nécessitant une attention particulière.

### Types d'Alertes

- **MISSING_DATA** : Données manquantes pour un employé
- **CALCULATION_ERROR** : Erreur lors du calcul
- **VALIDATION_ERROR** : Erreur de validation
- **THRESHOLD_EXCEEDED** : Seuil dépassé (ex: retenue > 40%)
- **APPROVAL_REQUIRED** : Approbation nécessaire
- **PAYMENT_DUE** : Paiement en attente

### Niveaux de Sévérité

- **LOW** (Faible) : Information, badge bleu
- **MEDIUM** (Moyen) : Attention requise, badge orange
- **HIGH** (Élevé) : Action requise, badge rouge
- **CRITICAL** (Critique) : Action urgente, badge rouge foncé

### Créer une Alerte Manuelle

1. Cliquez sur **"Alertes"** dans le menu
2. Cliquez sur **"Nouvelle alerte"**
3. Remplissez le formulaire :
   - **Type d'alerte** : Sélectionnez le type
   - **Sévérité** : Choisissez le niveau
   - **Titre** : Titre court et descriptif
   - **Message** : Message détaillé
   - **Employé** (optionnel) : Employé concerné
   - **Période** (optionnel) : Période concernée
4. Cliquez sur **"Créer"**

### Actions sur les Alertes

- **Marquer comme lue** : Indique que l'alerte a été prise en compte
- **Résoudre** : Marque l'alerte comme résolue
- **Envoyer notification** : Envoie un email aux personnes concernées
- **Voir détails** : Affiche tous les détails de l'alerte

### Filtres

- Par type d'alerte
- Par sévérité
- Par statut (active, prise en compte, résolue)
- Par employé
- Par période

---

## Entrées de Paie

Les entrées de paie représentent les calculs détaillés pour chaque employé d'une période.

### Consulter les Entrées

1. Cliquez sur **"Entrées de paie"** dans le menu
2. Utilisez les filtres :
   - Par période
   - Par employé
   - Par service
   - Par statut de validation

### Détails d'une Entrée

Cliquez sur une entrée pour voir les détails organisés en cards :

#### Card 1 : Informations Employé
- Nom complet
- Matricule
- Service et poste
- Nombre d'enfants

#### Card 2 : Salaire Brut
- **Salaire de base** : Salaire contractuel
- **Primes** : Liste des primes (fonction, performance, etc.)
- **Heures supplémentaires** : Heures sup avec taux majoré
- **Allocations familiales** : Calculées automatiquement selon le barème
- **Total Brut** : Somme de tous les éléments

#### Card 3 : Cotisations INSS Employeur
- **Pension** : 6% du salaire brut (plafonné à 27,000 FC)
- **Risque professionnel** : 6% du salaire brut (plafonné à 2,400 FC)
- **Total INSS Employeur** : Somme des cotisations

#### Card 4 : Cotisations INSS Employé
- **INSS Employé** : 4% du salaire brut (plafonné à 18,000 FC)

#### Card 5 : IRE (Impôt sur le Revenu)
Détail du calcul par tranche :
- **Tranche 1** (0 à 150,000 FC) : 0%
- **Tranche 2** (150,001 à 300,000 FC) : 20%
- **Tranche 3** (> 300,000 FC) : 30%
- **Total IRE** : Somme des tranches

#### Card 6 : Retenues
Liste des retenues appliquées :
- Type de retenue
- Description
- Montant déduit ce mois
- Progression

#### Card 7 : Salaire Net Final
```
Salaire Net = Salaire Brut - INSS Employé - IRE - Retenues
```

### Modifier une Entrée

> **Attention** : Possible uniquement si la période est en statut COMPLETED

1. Cliquez sur **"Modifier"**
2. Modifiez les éléments :
   - Salaire de base
   - Primes (ajouter, modifier, supprimer)
   - Heures supplémentaires
3. Le système recalcule automatiquement en temps réel
4. Cliquez sur **"Enregistrer"**

### Recalculer une Entrée

Si vous avez modifié des données (retenues, contrat, etc.) :

1. Cliquez sur **"Recalculer"**
2. Le système refait tous les calculs avec les données actuelles
3. L'historique conserve les anciennes valeurs

### Valider une Entrée

La validation indique que l'entrée a été vérifiée et est correcte :

1. Vérifiez tous les calculs
2. Cliquez sur **"Valider"**
3. L'entrée est marquée comme validée

---

## Exports et Bulletins

### Générer un Bulletin Individuel

1. Depuis les détails d'une entrée, cliquez sur **"Voir le bulletin"**
2. Le bulletin s'affiche en prévisualisation
3. Cliquez sur **"Télécharger PDF"**

Le bulletin contient :
- Logo de l'entreprise
- Informations légales
- Détails de l'employé
- Détail complet du calcul
- Salaire net à payer
- Signature électronique

### Générer Tous les Bulletins d'une Période

1. Cliquez sur **"Exports"** dans le menu
2. Sélectionnez la période
3. Cliquez sur **"Générer tous les bulletins"**
4. Le système génère un fichier ZIP contenant tous les bulletins PDF
5. Téléchargez le fichier ZIP

### Export Excel

L'export Excel contient plusieurs feuilles :

1. **Récapitulatif** : Vue d'ensemble de la période
2. **Détails** : Ligne par employé avec tous les calculs
3. **Cotisations** : Détail des cotisations INSS et IRE
4. **Retenues** : Liste des retenues appliquées

Pour exporter :
1. Cliquez sur **"Exports"** dans le menu
2. Sélectionnez la période
3. Cliquez sur **"Exporter en Excel"**
4. Le fichier se télécharge automatiquement

### Export CSV

Export simple pour l'intégration comptable :

1. Cliquez sur **"Exports"** dans le menu
2. Sélectionnez la période
3. Cliquez sur **"Exporter en CSV"**
4. Le fichier CSV se télécharge

Format du CSV :
```
Matricule,Nom,Prénom,Service,Salaire Brut,INSS,IRE,Retenues,Salaire Net
```

### Historique des Exports

La page Exports affiche l'historique :
- Date de l'export
- Type (Excel, CSV, Bulletins)
- Utilisateur
- Bouton de téléchargement

---

## Statistiques et Rapports

### Dashboard de Paie

Le dashboard affiche :
- KPIs du mois en cours
- Comparaison avec le mois précédent
- Graphiques d'évolution
- Alertes actives

### Récapitulatif de Période

1. Cliquez sur **"Statistiques"** dans le menu
2. Onglet **"Récapitulatif Période"**
3. Sélectionnez une période
4. Consultez :
   - Nombre d'employés payés
   - Montant total brut et net
   - Total cotisations INSS
   - Total IRE
   - Total retenues
   - Répartition par service

### Historique Employé

1. Onglet **"Historique Employé"**
2. Sélectionnez un employé
3. Consultez :
   - Historique de paie sur 12 mois
   - Évolution du salaire (graphique)
   - Détail par mois
   - Moyenne sur la période

### Analyse Comparative

1. Onglet **"Analyse Comparative"**
2. Sélectionnez deux périodes à comparer
3. Consultez :
   - Évolution de la masse salariale
   - Variation du nombre d'employés
   - Évolution des coûts
   - Analyse par service

### Top Salaires

1. Onglet **"Top Salaires"**
2. Consultez la liste des plus hauts salaires
3. Filtrez par service si nécessaire
4. Exportez la liste en Excel

### Récapitulatif Annuel

1. Onglet **"Récapitulatif Annuel"**
2. Sélectionnez une année
3. Consultez :
   - Statistiques annuelles globales
   - Évolution mensuelle (graphique)
   - Répartition par service
   - Coût total employeur

---

## FAQ

### Questions Générales

**Q : Puis-je modifier une période déjà approuvée ?**
R : Non, une fois qu'une période est finalisée (statut FINALIZED ou supérieur), elle ne peut plus être modifiée. Vous devez créer une nouvelle période ou contacter un administrateur.

**Q : Comment annuler une retenue ?**
R : Vous ne pouvez pas supprimer une retenue déjà appliquée, mais vous pouvez la désactiver pour qu'elle ne soit plus appliquée aux prochaines périodes.

**Q : Que se passe-t-il si je modifie le contrat d'un employé en cours de mois ?**
R : Les modifications de contrat ne sont pas rétroactives. Vous devez recalculer manuellement l'entrée de paie de l'employé pour la période en cours.

### Calculs de Paie

**Q : Comment sont calculées les allocations familiales ?**
R : Selon le barème congolais :
- 0 à 3 enfants : Montant fixe selon le barème
- Au-delà de 3 enfants : +3,000 FC par enfant supplémentaire

**Q : Quel est le plafond des cotisations INSS ?**
R :
- INSS Employé (4%) : Plafonné à 18,000 FC
- INSS Employeur Pension (6%) : Plafonné à 27,000 FC
- INSS Employeur Risque (6%) : Plafonné à 2,400 FC

**Q : Comment fonctionne le calcul de l'IRE ?**
R : L'IRE est calculé par tranches progressives :
- 0 à 150,000 FC : 0%
- 150,001 à 300,000 FC : 20% sur la portion dans cette tranche
- Au-delà de 300,000 FC : 30% sur la portion dans cette tranche

Exemple pour un salaire imposable de 400,000 FC :
- Tranche 1 : 150,000 × 0% = 0 FC
- Tranche 2 : 150,000 × 20% = 30,000 FC
- Tranche 3 : 100,000 × 30% = 30,000 FC
- **Total IRE : 60,000 FC**

### Retenues

**Q : Pourquoi ma retenue est refusée ?**
R : Le montant mensuel de la retenue ne peut pas dépasser 40% du salaire net de l'employé. Réduisez le montant mensuel ou augmentez la durée.

**Q : Comment fonctionne une retenue récurrente ?**
R : Une retenue récurrente est automatiquement recréée chaque mois après la fin de la période initiale. Utile pour les cotisations syndicales ou assurances.

**Q : Puis-je avoir plusieurs retenues pour un même employé ?**
R : Oui, mais la somme de toutes les retenues ne doit pas dépasser 40% du salaire net.

### Workflow

**Q : Qui peut approuver une période ?**
R : Seul un utilisateur avec le rôle "Responsable RH" et la permission `periode:update` peut approuver une période.

**Q : Combien de temps prend le traitement d'une période ?**
R : Le traitement dépend du nombre d'employés. Comptez environ 1-2 minutes pour 1000 employés.

**Q : Puis-je traiter plusieurs périodes en même temps ?**
R : Non, une seule période peut être en traitement à la fois pour éviter les conflits.

### Exports

**Q : Où sont stockés les bulletins générés ?**
R : Les bulletins sont générés à la demande et ne sont pas stockés. Vous pouvez les régénérer à tout moment.

**Q : Le format Excel est-il compatible avec mon logiciel comptable ?**
R : L'export Excel suit un format standard. Vérifiez avec votre comptable si des ajustements sont nécessaires.

**Q : Puis-je personnaliser le bulletin de paie ?**
R : Le format du bulletin est standardisé selon les exigences légales. Contactez un administrateur pour des modifications.

### Alertes

**Q : Pourquoi ai-je reçu une alerte "Données manquantes" ?**
R : Un employé n'a pas toutes les informations nécessaires au calcul (ex: nombre d'enfants, salaire de base). Complétez les données dans le module RH.

**Q : Comment désactiver les notifications par email ?**
R : Les notifications critiques ne peuvent pas être désactivées. Contactez un administrateur pour ajuster les paramètres.

### Statistiques

**Q : Les statistiques sont-elles en temps réel ?**
R : Oui, les statistiques sont calculées en temps réel à partir des données actuelles.

**Q : Puis-je exporter les statistiques ?**
R : Oui, chaque page de statistiques dispose d'un bouton "Exporter en Excel".

---

## Support

Pour toute question ou problème non couvert par ce guide :

1. Consultez la documentation technique (PAIE_TECHNICAL.md)
2. Contactez votre administrateur système
3. Vérifiez les logs d'audit pour tracer les actions

---

**Version** : 1.0  
**Dernière mise à jour** : Janvier 2024  
**Module** : Gestion de la Paie - HR Management System
