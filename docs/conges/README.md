# Documentation du Système de Gestion des Congés

Bienvenue dans la documentation complète du système de gestion des congés.

## Documents Disponibles

### 📘 [Guide Utilisateur](./guide-utilisateur.md)

Documentation destinée aux utilisateurs finaux du système (employés, responsables, RH).

**Contenu:**
- Introduction et rôles
- Processus de demande de congés
- Workflow de validation
- Gestion des soldes
- Types de congés et jours fériés
- Statistiques et rapports
- FAQ

**Public cible:** Employés, Responsables, RH

### 🔧 [Documentation Technique](./documentation-technique.md)

Documentation destinée aux développeurs et administrateurs système.

**Contenu:**
- Architecture du module
- Services API et leur utilisation
- Composants React (Dialog, Pages, Statistiques)
- Hooks personnalisés
- Types TypeScript
- Audit et traçabilité
- Intégration RBAC
- Patterns de développement
- Tests et déploiement

**Public cible:** Développeurs, Architectes, DevOps

### 📡 [API Reference](./api-reference.md)

Documentation complète de l'API REST du module congés.

**Contenu:**
- Endpoints disponibles
- Paramètres de requête
- Formats de réponse
- Codes d'erreur
- Pagination et filtrage
- Expansion de relations
- Webhooks

**Public cible:** Développeurs Frontend/Backend, Intégrateurs

## Démarrage Rapide

### Pour les Utilisateurs

1. Lisez le [Guide Utilisateur](./guide-utilisateur.md)
2. Connectez-vous à l'application
3. Naviguez vers "RH" > "Congés"
4. Créez votre première demande de congés

### Pour les Développeurs

1. Lisez la [Documentation Technique](./documentation-technique.md)
2. Consultez l'[API Reference](./api-reference.md)
3. Explorez le code source dans:
   - `src/services/congeAppService.ts` - Services API
   - `src/services/auditedCongeService.ts` - Services avec audit
   - `src/components/conges/` - Composants réutilisables
   - `src/pages/admin/hr/conges/` - Pages du module

## Architecture Globale

```
┌─────────────────────────────────────────────────────────┐
│                    Interface Utilisateur                 │
│  (Pages React + Composants PrimeReact + Formik)         │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│              Gestion d'État (React Query)                │
│         (Cache, Mutations, Invalidations)                │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│           Services Audités (auditedCongeService)         │
│    (Enregistrement automatique des logs d'audit)        │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│          Services de Base (congeAppService)              │
│     (CRUD, Validations, Calculs, Exports)               │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│              Client HTTP (Axios Instance)                │
│         (Authentification JWT, Intercepteurs)            │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│              Backend API (rhBackFast)                    │
│    (Logique métier, Base de données, RBAC)             │
└─────────────────────────────────────────────────────────┘
```

## Fonctionnalités Principales

### ✅ Gestion des Demandes de Congés
- Création de demandes avec calcul automatique des jours ouvrables
- Support des demi-journées (matin/après-midi)
- Vérification automatique du solde disponible
- Workflow de validation multi-niveaux
- Historique complet des validations

### ✅ Gestion des Soldes
- Soldes par employé, type de congé et année
- Calcul automatique du solde disponible
- Création en masse des soldes
- Mise à jour automatique lors des validations

### ✅ Types de Congés
- Configuration flexible des types (CP, maladie, maternité, etc.)
- Règles personnalisables (report, niveaux de validation)
- Couleurs pour affichage calendrier

### ✅ Jours Fériés
- Gestion par pays
- Support des jours récurrents
- Import en masse
- Exclusion automatique des calculs

### ✅ Workflow de Validation
- Validation hiérarchique multi-niveaux
- Délégation de validation
- Notifications automatiques
- Commentaires de validation

### ✅ Statistiques et Rapports
- Statistiques globales, par employé, par service
- Graphiques de tendances
- Export en CSV, Excel, PDF
- Filtrage par période

### ✅ Audit et Traçabilité
- Enregistrement automatique de toutes les opérations
- Logs d'audit consultables
- Historique de validation détaillé
- Conformité et traçabilité

### ✅ Sécurité et Permissions
- Intégration RBAC complète
- Permissions granulaires
- Filtrage automatique selon le rôle
- Authentification JWT

## Technologies Utilisées

### Frontend
- **React 18** - Framework UI
- **TypeScript** - Typage statique
- **PrimeReact** - Composants UI
- **React Query** - Gestion d'état et cache
- **Formik + Yup** - Gestion de formulaires
- **FullCalendar** - Vue calendrier
- **Chart.js** - Graphiques
- **Axios** - Client HTTP

### Backend
- **rhBackFast** - API REST
- **PostgreSQL** - Base de données
- **JWT** - Authentification
- **RBAC** - Contrôle d'accès

## Support et Contribution

### Signaler un Bug
- Créez une issue sur GitHub avec le label "bug"
- Incluez les étapes de reproduction
- Joignez des captures d'écran si possible

### Demander une Fonctionnalité
- Créez une issue sur GitHub avec le label "enhancement"
- Décrivez le cas d'usage
- Expliquez la valeur ajoutée

### Contribuer au Code
1. Forkez le repository
2. Créez une branche feature (`git checkout -b feature/ma-fonctionnalite`)
3. Committez vos changements (`git commit -m 'Ajout de ma fonctionnalité'`)
4. Pushez vers la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrez une Pull Request

## Licence

Ce projet est sous licence propriétaire. Tous droits réservés.

## Contact

- **Support Utilisateurs:** support-rh@votre-entreprise.com
- **Support Technique:** dev-team@votre-entreprise.com
- **Documentation:** https://docs.votre-entreprise.com/conges

---

**Dernière mise à jour:** 2024
**Version:** 1.0.0
