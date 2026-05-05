# Document d'Exigences - Système de Gestion des Congés

## Introduction

Le système de gestion des congés est un module complet permettant la gestion intégrale des demandes de congés, des soldes, des validations hiérarchiques et du suivi des absences pour une organisation. Il s'intègre parfaitement avec le système de gestion RH existant et suit les mêmes patterns de conception et d'architecture.

## Glossaire

- **TypeConge**: Type de congé (congé payé, maladie, maternité, etc.) avec règles spécifiques
- **DemandeConge**: Demande de congé soumise par un employé avec workflow de validation
- **SoldeConge**: Solde de jours de congé disponibles par employé et par type
- **HistoriqueConge**: Historique des validations et modifications d'une demande
- **JourFerie**: Jour férié officiel exclu des calculs de congés
- **Validation**: Processus d'approbation hiérarchique avec délégation possible
- **Workflow**: Processus de validation multi-niveaux selon le type de congé

## Exigences

### Exigence 1: Gestion des Types de Congés

**User Story:** En tant qu'administrateur RH, je veux gérer les différents types de congés avec leurs règles spécifiques, afin de définir les politiques de congés de l'organisation.

#### Critères d'Acceptation

1. QUAND un type de congé est créé, LE Système DOIT enregistrer le nom, code, nombre de jours maximum par an
2. QUAND un type de congé est créé, LE Système DOIT permettre de définir si le report est autorisé
3. QUAND un type de congé est créé, LE Système DOIT permettre de définir le nombre de niveaux de validation requis
4. QUAND un type de congé est créé, LE Système DOIT permettre d'assigner une couleur pour l'affichage calendrier
5. LE Système DOIT permettre la recherche et le filtrage des types de congés
6. LE Système DOIT supporter la pagination avec skip/limit et no_pagination=true
7. LE Système DOIT supporter l'ordering (ex: -nom pour tri descendant)

### Exigence 2: Gestion des Demandes de Congés

**User Story:** En tant qu'employé, je veux soumettre des demandes de congés avec calcul automatique des jours ouvrables, afin de planifier mes absences.

#### Critères d'Acceptation

1. QUAND une demande est créée, LE Système DOIT calculer automatiquement le nombre de jours ouvrables
2. QUAND une demande est créée, LE Système DOIT exclure les jours fériés du calcul
3. QUAND une demande est créée, LE Système DOIT supporter les demi-journées (matin/après-midi)
4. QUAND une demande est créée, LE Système DOIT vérifier la disponibilité du solde
5. QUAND une demande est soumise, LE Système DOIT initialiser le workflow de validation
6. LE Système DOIT permettre le filtrage par employé, type de congé, statut, période
7. LE Système DOIT supporter l'expansion des relations (expand=employe,type_conge)
8. LE Système DOIT permettre l'export en JSON, CSV, Excel avec expand support

### Exigence 3: Workflow de Validation Hiérarchique

**User Story:** En tant que responsable, je veux valider ou rejeter les demandes de congés de mon équipe avec possibilité de délégation, afin de gérer les absences efficacement.

#### Critères d'Acceptation

1. QUAND une demande nécessite validation, LE Système DOIT notifier le validateur approprié
2. QUAND un validateur approuve, LE Système DOIT passer au niveau suivant si nécessaire
3. QUAND un validateur rejette, LE Système DOIT mettre la demande en statut REJECTED
4. QUAND une validation est effectuée, LE Système DOIT enregistrer l'historique complet
5. QUAND un validateur est absent, LE Système DOIT permettre la délégation à un autre utilisateur
6. LE Système DOIT supporter les validations multi-niveaux selon le type de congé
7. LE Système DOIT envoyer des notifications à chaque étape du workflow

### Exigence 4: Gestion des Soldes de Congés

**User Story:** En tant qu'administrateur RH, je veux gérer les soldes de congés par employé et par type, afin de suivre les droits à congés de chaque employé.

#### Critères d'Acceptation

1. QUAND un solde est créé, LE Système DOIT l'associer à un employé, type de congé et année
2. QUAND un solde est créé, LE Système DOIT enregistrer les jours acquis, utilisés et reportés
3. QUAND une demande est approuvée, LE Système DOIT déduire automatiquement du solde
4. QUAND une demande est annulée, LE Système DOIT recréditer le solde
5. LE Système DOIT permettre la création en masse des soldes pour tous les employés
6. LE Système DOIT calculer automatiquement le solde disponible (acquis + reportés - utilisés)
7. LE Système DOIT supporter le filtrage par employé, type de congé, année

### Exigence 5: Gestion des Jours Fériés

**User Story:** En tant qu'administrateur RH, je veux gérer les jours fériés par pays, afin d'exclure ces jours des calculs de congés.

#### Critères d'Acceptation

1. QUAND un jour férié est créé, LE Système DOIT enregistrer la date, nom et pays
2. QUAND un jour férié est créé, LE Système DOIT permettre de le marquer comme récurrent
3. QUAND des jours ouvrables sont calculés, LE Système DOIT exclure les jours fériés
4. LE Système DOIT permettre l'import en masse des jours fériés
5. LE Système DOIT supporter le filtrage par pays et année

### Exigence 6: Statistiques et Reporting

**User Story:** En tant que responsable RH, je veux visualiser des statistiques sur les congés, afin d'analyser les tendances et planifier les ressources.

#### Critères d'Acceptation

1. LE Système DOIT afficher les statistiques globales (total demandes, approuvées, en attente, rejetées)
2. LE Système DOIT afficher les statistiques par employé (jours pris, solde restant, demandes en cours)
3. LE Système DOIT afficher les statistiques par service (taux d'absence, jours moyens par employé)
4. LE Système DOIT permettre le filtrage des statistiques par période
5. LE Système DOIT permettre l'export des rapports en PDF et Excel

### Exigence 7: Intégration RBAC et Permissions

**User Story:** En tant qu'administrateur système, je veux contrôler l'accès aux fonctionnalités de congés via RBAC, afin de sécuriser les opérations sensibles.

#### Critères d'Acceptation

1. LE Système DOIT vérifier les permissions avant toute opération (conge:view, conge:create, conge:approve, etc.)
2. LE Système DOIT permettre aux employés de voir uniquement leurs propres demandes
3. LE Système DOIT permettre aux responsables de voir les demandes de leur équipe
4. LE Système DOIT permettre aux RH de voir toutes les demandes
5. LE Système DOIT utiliser le hook useRBAC pour les vérifications côté frontend

### Exigence 8: Interface Utilisateur et Expérience

**User Story:** En tant qu'utilisateur, je veux une interface intuitive pour gérer mes congés, afin de soumettre et suivre mes demandes facilement.

#### Critères d'Acceptation

1. LE Système DOIT suivre les patterns établis (Dialog pour ≤4 colonnes, Pages pour >4 colonnes)
2. LE Système DOIT utiliser TablePagination pour toutes les listes
3. LE Système DOIT utiliser no_pagination=true pour les dropdowns de filtres
4. LE Système DOIT afficher un calendrier visuel des congés
5. LE Système DOIT afficher des indicateurs de statut clairs (badges colorés)
6. LE Système DOIT supporter l'internationalisation (français/anglais)

### Exigence 9: Performance et Optimisation

**User Story:** En tant qu'utilisateur, je veux des temps de réponse rapides même avec un grand historique de congés, afin de maintenir ma productivité.

#### Critères d'Acceptation

1. LE Système DOIT implémenter la pagination côté serveur (skip/limit)
2. LE Système DOIT utiliser l'expansion pour réduire les requêtes N+1
3. LE Système DOIT mettre en cache les données fréquemment consultées
4. LE Système DOIT optimiser les calculs de jours ouvrables
5. LE Système DOIT retourner les résultats en moins de 2 secondes

### Exigence 10: Audit et Traçabilité

**User Story:** En tant qu'auditeur, je veux consulter l'historique complet des demandes et validations, afin d'assurer la conformité et la traçabilité.

#### Critères d'Acceptation

1. QUAND une demande est créée/modifiée/supprimée, LE Système DOIT enregistrer un log d'audit
2. QUAND une validation est effectuée, LE Système DOIT enregistrer dans l'historique
3. LE Système DOIT permettre la consultation de l'historique par demande
4. LE Système DOIT permettre la recherche dans les logs d'audit
5. LE Système DOIT permettre l'export des logs pour analyse externe
