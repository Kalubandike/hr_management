# Guide de Contribution - HR Management System

## Table des Matières

1. [Introduction](#introduction)
2. [Structure du Projet](#structure-du-projet)
3. [Conventions de Nommage](#conventions-de-nommage)
4. [Workflows de Développement](#workflows-de-développement)
5. [Patterns et Best Practices](#patterns-et-best-practices)
6. [Tests](#tests)
7. [Documentation](#documentation)
8. [Pull Requests](#pull-requests)

## Introduction

Bienvenue dans le projet HR Management System ! Ce guide vous aidera à contribuer efficacement au projet en suivant nos standards et conventions.

## Structure du Projet

```
hr_management/
├── public/                    # Fichiers statiques
│   └── locales/              # Traductions i18n
│       ├── fr/
│       └── en/
├── src/
│   ├── components/           # Composants réutilisables
│   │   ├── [module]/        # Composants spécifiques à un module
│   │   └── common/          # Composants communs
│   ├── pages/               # Pages de l'application
│   │   └── admin/
│   │       ├── hr/          # Module RH
│   │       ├── paie/        # Module Paie
│   │       ├── conges/      # Module Congés
│   │       └── administration/ # Module Administration
│   ├── hooks/               # Custom React hooks
│   ├── services/            # Services API
│   ├── types/               # Types TypeScript
│   ├── utils/               # Utilitaires
│   ├── contexts/            # React contexts
│   ├── routes/              # Configuration des routes
│   └── store/               # Redux store
├── docs/                    # Documentation
│   ├── patterns/           # Patterns de développement
│   └── guides/             # Guides techniques
└── .kiro/                  # Configuration Kiro
    ├── specs/              # Spécifications
    └── steering/           # Règles de développement
```

## Conventions de Nommage

### Fichiers et Dossiers

```typescript
// Pages : PascalCase avec suffixe "Page"
EmployeesPage.tsx
ContractDetailPage.tsx

// Composants : PascalCase
ServiceDialog.tsx
TablePagination.tsx

// Hooks : camelCase avec préfixe "use"
useEmployes.ts
useUserApp.ts

// Services : camelCase avec suffixe "Service"
employeService.ts
authService.ts

// Types : PascalCase
user_app.ts (contient User, Employee, Contract, etc.)

// Utils : camelCase
formatters.ts
validators.ts

// Dossiers : kebab-case ou camelCase selon le contexte
components/config/
pages/admin/hr/
```

### Variables et Fonctions

```typescript
// Variables : camelCase
const employeeList = [];
const isLoading = false;

// Constantes : UPPER_SNAKE_CASE
const API_BASE_URL = 'http://api.example.com';
const MAX_RETRY_ATTEMPTS = 3;

// Fonctions : camelCase avec verbe
function fetchEmployees() {}
function handleSubmit() {}
function calculateSalary() {}

// Composants : PascalCase
const EmployeeCard = () => {};
const ServiceDialog = () => {};

// Types/Interfaces : PascalCase
interface Employee {}
type ContractStatus = 'active' | 'inactive';

// Enums : PascalCase
enum UserRole {
  Admin = 'ADMIN',
  User = 'USER',
}
```

### Handlers d'Événements

```typescript
// Préfixe "handle" pour les handlers
const handleClick = () => {};
const handleSubmit = () => {};
const handleChange = (e: ChangeEvent) => {};

// Préfixe "on" pour les props de callback
interface Props {
  onClick: () => void;
  onSubmit: (data: FormData) => void;
  onChange: (value: string) => void;
}
```

## Workflows de Développement

### 1. Créer une Nouvelle Feature

```bash
# 1. Créer une branche depuis main
git checkout main
git pull origin main
git checkout -b feature/employee-management

# 2. Développer la feature
# - Créer les composants nécessaires
# - Ajouter les hooks
# - Implémenter les services
# - Ajouter les types

# 3. Tester localement
npm run dev

# 4. Commit avec message descriptif
git add .
git commit -m "feat: add employee management page with CRUD operations"

# 5. Push et créer une PR
git push origin feature/employee-management
```

### 2. Corriger un Bug

```bash
# 1. Créer une branche depuis main
git checkout -b fix/employee-search-bug

# 2. Reproduire et corriger le bug
# 3. Ajouter un test si possible
# 4. Commit
git commit -m "fix: resolve employee search not filtering correctly"

# 5. Push et créer une PR
git push origin fix/employee-search-bug
```

### 3. Ajouter une Page CRUD

```bash
# 1. Créer le composant Dialog
src/components/[module]/[Entity]Dialog.tsx

# 2. Créer la page
src/pages/admin/[module]/[Entity]Page.tsx

# 3. Ajouter le hook
# Dans src/hooks/useUserApp.ts ou créer un nouveau hook

# 4. Ajouter le service
# Dans src/services/[module]Service.ts

# 5. Ajouter les types
# Dans src/types/[module].ts

# 6. Ajouter la route
# Dans src/routes/admin/[module]/[module]_routes.tsx

# 7. Ajouter les traductions
# Dans public/locales/fr/translation.json
# Dans public/locales/en/translation.json
```

## Patterns et Best Practices

### 1. Pattern Dialog CRUD

Voir [docs/patterns/dialog-crud-pattern.md](docs/patterns/dialog-crud-pattern.md)

```typescript
// Toujours utiliser Formik pour les formulaires
// Toujours valider avec Yup
// Toujours gérer les états de chargement
// Toujours confirmer avant suppression
```

### 2. Pattern Page CRUD

Voir [docs/patterns/page-crud-pattern.md](docs/patterns/page-crud-pattern.md)

```typescript
// Toujours utiliser pagination backend pour > 100 items
// Toujours ajouter des filtres et recherche
// Toujours afficher des statistics cards
// Toujours gérer les états vides et d'erreur
```

### 3. Pattern Pagination

Voir [docs/patterns/pagination-pattern.md](docs/patterns/pagination-pattern.md)

```typescript
// Toujours utiliser skip/limit pour backend
// Toujours utiliser keepPreviousData
// Toujours debouncer la recherche (300ms)
// Toujours réinitialiser page lors du filtrage
```

### 4. Pattern Expansion

Voir [docs/patterns/expansion-pattern.md](docs/patterns/expansion-pattern.md)

```typescript
// Toujours utiliser expand pour éviter N+1
// Toujours documenter les relations disponibles
// Toujours permettre de surcharger l'expand
```

### 5. Pattern RBAC

Voir [docs/patterns/rbac-pattern.md](docs/patterns/rbac-pattern.md)

```typescript
// Toujours utiliser pagination backend
// Toujours utiliser expand pour les relations
// Toujours vérifier les permissions avant affichage
```

## Tests

### Tests Unitaires

```typescript
// Utiliser Jest et React Testing Library
import { render, screen, fireEvent } from '@testing-library/react';
import ServiceDialog from './ServiceDialog';

describe('ServiceDialog', () => {
  it('should render correctly', () => {
    render(<ServiceDialog visible={true} onHide={() => {}} />);
    expect(screen.getByText('Nouveau service')).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    render(<ServiceDialog visible={true} onHide={() => {}} />);
    fireEvent.click(screen.getByText('Enregistrer'));
    expect(await screen.findByText('Le code est requis')).toBeInTheDocument();
  });
});
```

### Tests d'Intégration

```typescript
// Tester les flux complets
describe('Employee Management Flow', () => {
  it('should create, edit, and delete an employee', async () => {
    // 1. Créer un employé
    // 2. Vérifier qu'il apparaît dans la liste
    // 3. Modifier l'employé
    // 4. Vérifier les modifications
    // 5. Supprimer l'employé
    // 6. Vérifier qu'il n'apparaît plus
  });
});
```

### Lancer les Tests

```bash
# Tous les tests
npm run test

# Tests en mode watch
npm run test:watch

# Coverage
npm run test:coverage
```

## Documentation

### Documenter un Composant

```typescript
/**
 * Dialog pour créer/modifier un service
 * 
 * @param visible - Contrôle la visibilité du dialog
 * @param onHide - Callback appelé lors de la fermeture
 * @param service - Service à modifier (null pour création)
 * @param onSave - Callback appelé lors de la sauvegarde
 * @param isSaving - Indique si une sauvegarde est en cours
 * 
 * @example
 * ```tsx
 * <ServiceDialog
 *   visible={showDialog}
 *   onHide={() => setShowDialog(false)}
 *   service={selectedService}
 *   onSave={handleSave}
 *   isSaving={isCreating || isUpdating}
 * />
 * ```
 */
const ServiceDialog: React.FC<ServiceDialogProps> = ({
  visible,
  onHide,
  service,
  onSave,
  isSaving,
}) => {
  // ...
};
```

### Documenter un Hook

```typescript
/**
 * Hook pour gérer les employés
 * 
 * Relations disponibles via expand:
 * - poste: Position de l'employé
 * - poste.service: Service du poste
 * - responsable: Manager de l'employé
 * 
 * @param filters - Filtres optionnels (search, service_id, etc.)
 * @returns Employés, fonctions CRUD, et états de chargement
 * 
 * @example
 * ```tsx
 * const { employes, createEmploye, isLoading } = useEmployes({
 *   expand: 'poste,responsable',
 *   search: 'John',
 * });
 * ```
 */
export const useEmployes = (filters?: EmployeeFilters) => {
  // ...
};
```

## Pull Requests

### Checklist PR

Avant de soumettre une PR, vérifier :

- [ ] Le code compile sans erreur (`npm run build`)
- [ ] Les tests passent (`npm run test`)
- [ ] Le linting passe (`npm run lint`)
- [ ] Les types TypeScript sont corrects
- [ ] La documentation est à jour
- [ ] Les traductions sont ajoutées (fr + en)
- [ ] Les patterns sont respectés
- [ ] Les performances sont optimisées
- [ ] Le code est commenté si nécessaire
- [ ] Les commits sont bien nommés

### Format des Commits

Utiliser [Conventional Commits](https://www.conventionalcommits.org/) :

```bash
# Features
feat: add employee search functionality
feat(hr): implement contract history timeline

# Fixes
fix: resolve pagination bug in employees page
fix(rbac): correct permission check logic

# Documentation
docs: update RBAC pattern documentation
docs(api): add service endpoint examples

# Refactoring
refactor: simplify employee form validation
refactor(hooks): optimize useEmployes performance

# Tests
test: add unit tests for ServiceDialog
test(integration): add employee CRUD flow tests

# Chores
chore: update dependencies
chore(config): adjust webpack settings
```

### Template de PR

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Checklist
- [ ] Code compile
- [ ] Tests passent
- [ ] Documentation à jour
- [ ] Traductions ajoutées
- [ ] Patterns respectés

## Screenshots (si applicable)
[Ajouter des captures d'écran]

## Tests effectués
- [ ] Test manuel
- [ ] Tests unitaires
- [ ] Tests d'intégration

## Notes supplémentaires
Informations complémentaires pour les reviewers
```

## Ressources

### Documentation Interne

- [Dialog CRUD Pattern](docs/patterns/dialog-crud-pattern.md)
- [Page CRUD Pattern](docs/patterns/page-crud-pattern.md)
- [Pagination Pattern](docs/patterns/pagination-pattern.md)
- [Expansion Pattern](docs/patterns/expansion-pattern.md)
- [RBAC Pattern](docs/patterns/rbac-pattern.md)
- [Optimization Strategies](docs/optimization-strategies.md)

### Documentation Externe

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [PrimeReact Documentation](https://primereact.org/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Formik Documentation](https://formik.org/)
- [Yup Documentation](https://github.com/jquense/yup)

## Support

Pour toute question :

1. Consulter la documentation dans `/docs`
2. Vérifier les patterns existants
3. Demander sur le canal de développement
4. Créer une issue GitHub si nécessaire

## Licence

Ce projet est sous licence [LICENSE_TYPE]. Voir le fichier LICENSE pour plus de détails.
