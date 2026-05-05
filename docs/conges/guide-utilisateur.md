# Guide Utilisateur - Système de Gestion des Congés

## Table des Matières

1. [Introduction](#introduction)
2. [Processus de Demande de Congés](#processus-de-demande-de-congés)
3. [Workflow de Validation](#workflow-de-validation)
4. [Gestion des Soldes](#gestion-des-soldes)
5. [Types de Congés](#types-de-congés)
6. [Jours Fériés](#jours-fériés)
7. [Statistiques et Rapports](#statistiques-et-rapports)
8. [FAQ](#faq)

## Introduction

Le système de gestion des congés permet aux employés de soumettre des demandes de congés, aux responsables de les valider, et aux RH de gérer les soldes et les politiques de congés de l'organisation.

### Rôles et Permissions

- **Employé**: Peut créer et consulter ses propres demandes de congés
- **Responsable**: Peut valider/rejeter les demandes de son équipe
- **RH**: Peut gérer tous les aspects du système (types de congés, soldes, jours fériés)
- **Administrateur**: Accès complet au système

## Processus de Demande de Congés

### Créer une Demande de Congés

1. **Accéder au module congés**
   - Naviguez vers "RH" > "Congés" dans le menu principal
   - Cliquez sur le bouton "Nouvelle Demande"

2. **Remplir le formulaire**
   - **Type de congé**: Sélectionnez le type (congé payé, maladie, etc.)
   - **Date de début**: Choisissez la date de début de votre congé
   - **Date de fin**: Choisissez la date de fin de votre congé
   - **Demi-journée**: Cochez si vous souhaitez prendre une demi-journée (matin ou après-midi)
   - **Motif**: Ajoutez un motif ou commentaire (optionnel)

3. **Calcul automatique**
   - Le système calcule automatiquement le nombre de jours ouvrables
   - Les jours fériés sont exclus du calcul
   - Les week-ends sont automatiquement exclus

4. **Vérification du solde**
   - Le système vérifie que vous avez suffisamment de jours disponibles
   - Si le solde est insuffisant, un message d'erreur s'affiche

5. **Soumettre la demande**
   - Cliquez sur "Soumettre" pour envoyer votre demande
   - Une notification est envoyée à votre responsable

### Consulter vos Demandes

- **Liste des demandes**: Visualisez toutes vos demandes avec leur statut
- **Filtres disponibles**:
  - Par type de congé
  - Par statut (En attente, Approuvée, Rejetée, Annulée)
  - Par période (date de début/fin)
- **Détails d'une demande**: Cliquez sur une demande pour voir tous les détails et l'historique de validation

### Annuler une Demande

1. Ouvrez la demande que vous souhaitez annuler
2. Cliquez sur le bouton "Annuler"
3. Confirmez l'annulation
4. Le solde de congés est automatiquement recrédité si la demande était approuvée

**Note**: Vous ne pouvez annuler que vos propres demandes en statut "En attente" ou "Approuvée" (avant la date de début).

## Workflow de Validation

### Pour les Responsables

#### Valider une Demande

1. **Accéder aux demandes en attente**
   - Naviguez vers "RH" > "Congés"
   - Filtrez par statut "En attente"
   - Vous voyez uniquement les demandes de votre équipe

2. **Examiner la demande**
   - Consultez les détails (dates, durée, motif)
   - Vérifiez le solde disponible de l'employé
   - Consultez le calendrier de l'équipe pour éviter les conflits

3. **Approuver la demande**
   - Cliquez sur le bouton "Approuver"
   - Ajoutez un commentaire (optionnel)
   - Confirmez l'approbation
   - L'employé reçoit une notification

4. **Rejeter la demande**
   - Cliquez sur le bouton "Rejeter"
   - Ajoutez un commentaire expliquant le motif du rejet (obligatoire)
   - Confirmez le rejet
   - L'employé reçoit une notification avec le motif

#### Validation Multi-niveaux

Certains types de congés nécessitent plusieurs niveaux de validation:

1. **Niveau 1**: Validation par le responsable direct
2. **Niveau 2**: Validation par le responsable hiérarchique supérieur
3. **Niveau 3**: Validation finale par les RH (si nécessaire)

Le système gère automatiquement le passage d'un niveau à l'autre.

#### Délégation de Validation

Si vous êtes absent, vous pouvez déléguer vos validations:

1. Accédez à "RH" > "Congés" > "Délégations"
2. Cliquez sur "Nouvelle Délégation"
3. Sélectionnez le délégué (personne qui validera à votre place)
4. Définissez la période de délégation (date début/fin)
5. Sauvegardez

Le délégué recevra les demandes de validation pendant cette période.

## Gestion des Soldes

### Consulter vos Soldes

1. Accédez à "RH" > "Congés" > "Mes Soldes"
2. Visualisez vos soldes par type de congé:
   - **Jours acquis**: Jours attribués pour l'année
   - **Jours reportés**: Jours reportés de l'année précédente
   - **Jours utilisés**: Jours déjà pris
   - **Jours disponibles**: Solde restant (acquis + reportés - utilisés)

### Mise à Jour Automatique des Soldes

Les soldes sont automatiquement mis à jour:
- **Lors de l'approbation**: Les jours sont déduits du solde disponible
- **Lors de l'annulation**: Les jours sont recrédités au solde
- **Lors du rejet**: Aucun impact sur le solde

### Pour les RH: Gestion des Soldes

#### Créer des Soldes Individuels

1. Accédez à "RH" > "Congés" > "Soldes"
2. Cliquez sur "Nouveau Solde"
3. Remplissez le formulaire:
   - Employé
   - Type de congé
   - Année
   - Jours acquis
   - Jours reportés (si applicable)
4. Sauvegardez

#### Création en Masse des Soldes

Pour créer les soldes de tous les employés en début d'année:

1. Accédez à "RH" > "Congés" > "Soldes"
2. Cliquez sur "Création en Masse"
3. Sélectionnez:
   - Type de congé
   - Année
   - Nombre de jours à attribuer
4. Cliquez sur "Créer pour tous les employés"
5. Le système crée automatiquement les soldes pour tous les employés actifs

## Types de Congés

### Types de Congés Disponibles

Les types de congés courants incluent:

- **Congé Payé (CP)**: Congés annuels payés
- **Congé Maladie**: Absence pour raison médicale
- **Congé Maternité/Paternité**: Congé parental
- **Congé Sans Solde**: Congé non rémunéré
- **RTT**: Réduction du temps de travail
- **Congé Formation**: Formation professionnelle

### Caractéristiques des Types de Congés

Chaque type de congé a des caractéristiques spécifiques:

- **Nombre de jours maximum par an**: Limite annuelle
- **Report autorisé**: Possibilité de reporter les jours non utilisés
- **Niveaux de validation**: Nombre de validations requises
- **Couleur**: Couleur d'affichage dans le calendrier

### Pour les RH: Gérer les Types de Congés

1. Accédez à "RH" > "Congés" > "Types de Congés"
2. Pour créer un nouveau type:
   - Cliquez sur "Nouveau Type"
   - Remplissez le formulaire (nom, code, jours max, etc.)
   - Définissez les règles de validation
   - Sauvegardez
3. Pour modifier un type existant:
   - Cliquez sur l'icône d'édition
   - Modifiez les informations
   - Sauvegardez

## Jours Fériés

### Consultation des Jours Fériés

Les jours fériés sont automatiquement exclus des calculs de congés.

1. Accédez à "RH" > "Congés" > "Jours Fériés"
2. Filtrez par pays et année
3. Visualisez la liste des jours fériés

### Pour les RH: Gérer les Jours Fériés

#### Ajouter un Jour Férié

1. Cliquez sur "Nouveau Jour Férié"
2. Remplissez:
   - Date
   - Nom (ex: "Fête Nationale")
   - Pays
   - Récurrent (si le jour férié se répète chaque année)
3. Sauvegardez

#### Import en Masse

Pour importer tous les jours fériés d'une année:

1. Cliquez sur "Import en Masse"
2. Sélectionnez le pays et l'année
3. Téléchargez le fichier modèle CSV
4. Remplissez le fichier avec les jours fériés
5. Importez le fichier
6. Vérifiez les résultats de l'import

## Statistiques et Rapports

### Statistiques Globales

Accédez à "RH" > "Congés" > "Statistiques" pour visualiser:

- **Total des demandes**: Nombre total de demandes sur la période
- **Demandes approuvées**: Nombre et pourcentage de demandes approuvées
- **Demandes en attente**: Nombre de demandes en attente de validation
- **Demandes rejetées**: Nombre et pourcentage de demandes rejetées
- **Taux d'approbation**: Pourcentage de demandes approuvées

### Statistiques par Employé

Consultez les statistiques individuelles:

- Jours de congés pris dans l'année
- Solde restant par type de congé
- Demandes en cours
- Historique des demandes

### Statistiques par Service

Pour les responsables et RH:

- Taux d'absence par service
- Jours moyens de congés par employé
- Périodes de forte absence
- Planification des ressources

### Export des Rapports

1. Sélectionnez le type de rapport (demandes, soldes, statistiques)
2. Appliquez les filtres souhaités (période, service, type de congé)
3. Choisissez le format d'export:
   - **CSV**: Pour analyse dans Excel
   - **Excel**: Rapport formaté avec graphiques
   - **PDF**: Rapport imprimable
4. Cliquez sur "Exporter"
5. Le fichier est téléchargé automatiquement

## FAQ

### Questions Fréquentes

**Q: Puis-je modifier une demande de congés après l'avoir soumise?**
R: Non, vous devez annuler la demande existante et en créer une nouvelle.

**Q: Que se passe-t-il si je n'ai pas assez de jours disponibles?**
R: Le système vous empêchera de soumettre la demande. Contactez votre responsable RH pour discuter des options (congé sans solde, avance sur l'année suivante, etc.).

**Q: Combien de temps faut-il pour qu'une demande soit validée?**
R: Cela dépend de votre organisation et du type de congé. Les responsables reçoivent une notification immédiate et doivent valider dans les délais définis par votre politique RH.

**Q: Puis-je voir les congés de mes collègues?**
R: Les employés peuvent voir uniquement leurs propres congés. Les responsables voient les congés de leur équipe. Les RH ont accès à tous les congés.

**Q: Comment sont calculés les jours ouvrables?**
R: Le système compte uniquement les jours du lundi au vendredi, en excluant les week-ends et les jours fériés officiels.

**Q: Que signifie "demi-journée"?**
R: Une demi-journée représente 0.5 jour de congé. Vous pouvez choisir matin (AM) ou après-midi (PM).

**Q: Mes jours de congés non utilisés sont-ils reportés?**
R: Cela dépend du type de congé. Certains types autorisent le report (généralement les congés payés), d'autres non. Consultez votre politique RH.

**Q: Comment déléguer mes validations pendant mes vacances?**
R: Accédez à "Délégations" dans le module congés et créez une délégation pour la période de votre absence.

**Q: Puis-je annuler une demande déjà approuvée?**
R: Oui, tant que la date de début n'est pas passée. Le solde sera automatiquement recrédité.

**Q: Où puis-je voir l'historique de validation de ma demande?**
R: Ouvrez les détails de votre demande et consultez la section "Historique" qui affiche toutes les actions de validation avec dates et commentaires.

### Support

Pour toute question ou problème non couvert par ce guide:

- Contactez votre service RH
- Envoyez un email à support-rh@votre-entreprise.com
- Consultez la documentation technique pour les administrateurs système
