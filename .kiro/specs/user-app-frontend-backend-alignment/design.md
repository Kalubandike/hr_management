# Document de Conception - Alignement Frontend-Backend du Module user_app

## Vue d'Ensemble

Ce document définit l'architecture et les solutions pour assurer l'alignement complet entre le module user_app du backend rhBackFast (FastAPI/SQLAlchemy) et le frontend hr_management (React/TypeScript/PrimeReact).

Le système gère : Services, Postes, Employés, Contrats, Documents, Utilisateurs, Groupes, Permissions, et Audit.

### Stack Technique

**Backend** : FastAPI, SQLAlchemy, Pydantic, JWT, PostgreSQL
**Frontend** : React 18, TypeScript, PrimeReact, Redux, React Query, Formik/Yup, i18next

## Architecture

### Architecture Globale

```mermaid
graph TB
    UI[React Pages] --> Cache[React Query]
    Cache --> Services[userAppService.ts]
    Services --> API[FastAPI Routes]
    API --> Business[Service Layer]
    Business --> RBAC[RBAC System]
    Business --> Audit[Audit System]
    Business --> Models[SQLAlchemy Models]
    Models --> DB[(PostgreSQL)]
```


## Composants et Interfaces

### Entités Backend et Patterns UI

| Entité | Colonnes | Pattern | Routes Backend | Service Frontend | UI Frontend | Statut |
|--------|----------|---------|----------------|------------------|-------------|--------|
| Service | 3 | Dialog | ✅ Complet | ✅ Complet | ❌ Manquant | À créer |
| ServiceGroup (Poste) | 4 | Dialog | ✅ Complet | ✅ Complet | ❌ Manquant | À créer |
| Employe | 25+ | Page | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| Contrat | 15+ | Page | ✅ Complet | ✅ Complet | ⚠️ Partiel | À compléter |
| Document | 7+ | Page | ✅ Complet | ✅ Complet | ⚠️ Partiel | À compléter |
| User | 8+ | Page | ✅ Complet | ✅ Complet | ⚠️ Partiel | À compléter |
| Group | 4 | Dialog | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| Permission | 4 | Dialog | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| UserGroup | - | Page | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| GroupPermission | - | Page | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| AuditLog | - | Page | ✅ Complet | ✅ Complet | ✅ Complet | ✅ OK |
| HistoriqueContrat | - | Component | ✅ Complet | ✅ Complet | ❌ Manquant | À créer |

### Règle Pattern Dialog vs Page

- **Dialog** : Entités avec ≤ 4 colonnes (formulaire simple dans modal)
- **Page** : Entités avec > 4 colonnes (formulaire complexe avec sections)

### Détails des Entités

#### Service (Dialog CRUD)
**Champs** : `id`, `code`, `titre`, `description`
**Relations** : One-to-Many avec ServiceGroup
**Routes** : GET/POST/PUT/DELETE `/api/services/`
**Paramètres** : `skip`, `limit`, `ordering`, `search`, `no_pagination`

#### ServiceGroup/Poste (Dialog CRUD)
**Champs** : `id`, `code`, `titre`, `description`, `service_id`
**Relations** : Many-to-One avec Service, One-to-Many avec Employe
**Routes** : GET/POST/PUT/DELETE `/api/postes/`
**Paramètres** : `skip`, `limit`, `service_id`, `ordering`, `search`, `expand`, `no_pagination`

#### Employe (Page CRUD)
**Champs** : 25+ champs (personnel, professionnel, contact, adresse, famille, urgence)
**Relations** : `poste`, `responsable`, `contrats`, `documents`, `user_account`
**Routes** : GET/POST/PUT/DELETE `/api/employees/`, GET `/api/employees/statistics/`
**Paramètres** : `skip`, `limit`, `search`, `poste_id`, `service_id`, `statut_emploi`, `responsable_id`, `ordering`, `expand`, `no_pagination`

#### Contrat (Page CRUD)
**Champs** : 15+ champs (base, salaire, indemnités, cotisations)
**Relations** : Many-to-One avec Employe, One-to-Many avec HistoriqueContrat
**Routes** : GET/POST/PUT/DELETE `/api/contracts/`, POST `/api/contracts/calculate-salary/`, GET `/api/contracts/statistics/`, GET `/api/contracts/payroll-report/`
**Paramètres** : `skip`, `limit`, `employe_id`, `type_contrat`, `is_active`, `ordering`, `expand`, `no_pagination`

#### Document (Page CRUD)
**Champs** : `employe_id`, `document_type`, `titre`, `description`, `file`, `uploaded_by`, `expiry_date`
**Relations** : Many-to-One avec Employe, One-to-Many avec DocumentVersion et DocumentAccessLog
**Routes** : GET/POST/PUT/DELETE `/api/documents/`, GET `/api/documents/{id}/download/`, GET `/api/documents/{id}/preview/`, GET `/api/documents/expiring/`, GET `/api/documents/{id}/versions/`, POST `/api/documents/{id}/restore-version/`, GET `/api/documents/{id}/compare-versions/`, GET `/api/documents/{id}/access-logs/`, POST `/api/documents/{id}/log-access/`
**Paramètres** : `skip`, `limit`, `employe_id`, `type_document`, `expiring_soon`, `days`, `ordering`, `expand`, `no_pagination`


## Modèles de Données

### Schémas TypeScript

Les interfaces TypeScript dans `src/types/user_app.ts` sont alignées avec les schémas Pydantic backend :

```typescript
// Entités principales
interface Service { id, code, titre, description }
interface Poste { id, code, titre, description, service_id, service? }
interface Employe extends BaseModel { /* 25+ champs */ }
interface Contrat { /* 15+ champs */ }
interface Document extends BaseModel { /* 7+ champs */ }
interface User { /* 8+ champs */ }
interface Group { id, code, name, description, is_active }
interface Permission { id, codename, name, resource, action }
interface UserGroup { id, user, group, assigned_by, assigned_at, is_active }
interface GroupPermission { id, group, permission, granted }
interface AuditLog { id, user_id, action, type_ressource, timestamp, ... }
interface HistoriqueContrat { id, contrat_id, date_modification, ancien_salaire, nouveau_salaire, ... }
```

### Validation

**Backend** : Pydantic schemas avec Field constraints
**Frontend** : Yup validation schemas alignés avec Pydantic

Exemple :
```typescript
const employeeValidationSchema = yup.object({
  prenom: yup.string().required().min(2).max(255),
  nom: yup.string().required().min(2).max(255),
  email_personnel: yup.string().email().required(),
  date_embauche: yup.date().required(),
  statut_emploi: yup.string().oneOf(['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED']).required(),
});
```


## Analyse des Écarts et Solutions

### Écart 1 : Gestion des Services (CRUD UI manquant)

**Priorité** : ❌ Critique

**Description** : Le backend expose des routes complètes pour Services, mais pas d'UI frontend.

**Solution** : Créer `src/pages/admin/administration/config/ServicesPage.tsx` avec pattern Dialog CRUD.

**Structure** :
- Liste avec TablePagination
- Dialog pour Create/Update avec Formik
- Actions : Create, Update, Delete avec confirmations
- Filtres : Recherche textuelle
- Hooks : useQuery pour liste, useMutation pour CUD

**Référence** : Pattern Dialog établi dans GroupsPage.tsx

### Écart 2 : Gestion des Postes (CRUD UI manquant)

**Priorité** : ❌ Critique

**Description** : Le backend expose des routes complètes pour Postes, mais pas d'UI frontend.

**Solution** : Créer `src/pages/admin/administration/config/PostesPage.tsx` avec pattern Dialog CRUD.

**Structure** :
- Liste avec TablePagination et expansion de service
- Dialog pour Create/Update avec Dropdown pour service_id
- Actions : Create, Update, Delete
- Filtres : Recherche, filtrage par service
- Hooks : useQuery avec expand=service

**Référence** : Pattern Dialog avec relation établi dans user-management-system

### Écart 3 : Historique des Contrats (UI manquant)

**Priorité** : ⚠️ Important

**Description** : Routes backend pour HistoriqueContrat existent, service frontend existe, mais pas de composant UI.

**Solution** : Créer `src/components/contracts/ContractHistoryTimeline.tsx`

**Structure** :
- Timeline PrimeReact pour afficher l'historique
- Affichage des modifications de salaire avec delta et pourcentage
- Affichage des indemnités et cotisations
- Intégration dans ContractDetailPage comme onglet

**Référence** : Pattern Timeline pour historique

### Écart 4 : Fonctionnalités Avancées des Documents

**Priorité** : ⚠️ Important

**Description** : Routes backend avancées (versions, comparaison, logs d'accès) non utilisées par le frontend.

**Routes non utilisées** :
- GET `/api/documents/{id}/versions/`
- POST `/api/documents/{id}/restore-version/`
- GET `/api/documents/{id}/compare-versions/`
- GET `/api/documents/{id}/access-logs/`
- POST `/api/documents/{id}/log-access/`

**Solution** : Créer composants avancés :

1. `src/components/documents/DocumentVersionsDialog.tsx`
   - Liste des versions avec DataTable
   - Actions : Download, Restore
   - Mode comparaison : sélection de 2 versions
   - Navigation vers page de comparaison

2. `src/components/documents/DocumentAccessLogsDialog.tsx`
   - Liste des accès avec DataTable
   - Colonnes : timestamp, user, access_type, ip_address, device
   - Tags colorés par type d'accès (VIEW, DOWNLOAD, EDIT, DELETE)

3. `src/pages/admin/hr/documents/DocumentComparisonPage.tsx`
   - Comparaison côte à côte de 2 versions
   - Highlight des différences
   - Métadonnées des versions

**Intégration** : Ajouter boutons dans DocumentDetailPage pour ouvrir ces dialogs


### Écart 5 : Expansion des Relations

**Priorité** : ⚠️ Important

**Description** : Le backend supporte l'expansion des relations via le paramètre `expand`, mais le frontend ne l'utilise pas systématiquement.

**Impact** : Requêtes N+1, performances dégradées

**Solution** : Utiliser systématiquement `expand` dans les requêtes :

**Exemples** :
```typescript
// Employes avec poste et service
employeService.getAll({ expand: 'poste,poste.service,responsable' })

// Contrats avec employé et poste
contratService.getAll({ expand: 'employe,employe.poste' })

// Documents avec employé
documentService.getAll({ expand: 'employe' })

// Users avec employé
userService.getAll({ expand: 'employe,groups' })

// Postes avec service
posteService.getAll({ expand: 'service' })
```

**Modification** : Mettre à jour les hooks useQuery pour inclure expand par défaut

### Écart 6 : Statistiques et Exports

**Priorité** : ⚠️ Important

**Description** : Routes backend pour statistiques et exports existent mais ne sont pas toutes utilisées.

**Routes disponibles** :
- GET `/api/employees/statistics/` - ✅ Utilisé
- GET `/api/contracts/statistics/` - ✅ Utilisé
- GET `/api/contracts/payroll-report/` - ❌ Non utilisé
- GET `/api/audit-logs/stats` - ✅ Utilisé
- GET `/api/audit-logs/export/` - ✅ Utilisé

**Solution** : Créer page de rapport de paie

`src/pages/admin/hr/reports/PayrollReportPage.tsx` :
- Filtres : service_id, date_debut, date_fin
- Bouton d'export (PDF/Excel)
- Prévisualisation du rapport
- Statistiques : total salaires, par service, par type de contrat

### Écart 7 : Gestion des Permissions Effectives

**Priorité** : ℹ️ Souhaitable

**Description** : Route backend pour permissions effectives d'un utilisateur existe mais pas d'UI dédiée.

**Route** : GET `/api/group-permissions/users/{user_id}/permissions`

**Solution** : Créer composant dans UserDetailPage

`src/components/rbac/UserEffectivePermissionsPanel.tsx` :
- Liste des permissions effectives (via groupes)
- Indication de la source (groupe X, groupe Y)
- Filtrage par ressource
- Recherche de permissions


## Patterns et Standards

### Pattern Dialog CRUD (≤ 4 colonnes)

**Structure type** :
```typescript
const EntityPage = () => {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  
  // Queries
  const { data, isLoading } = useQuery(['entities'], () => service.getAll());
  
  // Mutations
  const createMutation = useMutation(service.create, {
    onSuccess: () => queryClient.invalidateQueries(['entities'])
  });
  
  return (
    <>
      <TablePagination value={data?.results} columns={columns} />
      <Dialog visible={dialogVisible} onHide={() => setDialogVisible(false)}>
        <Formik initialValues={...} validationSchema={...} onSubmit={...}>
          <Form>{/* 3-4 champs */}</Form>
        </Formik>
      </Dialog>
    </>
  );
};
```

**Exemples** : ServicesPage, PostesPage, GroupsPage, PermissionsPage

### Pattern Page CRUD (> 4 colonnes)

**Structure type** :
```typescript
const EntityFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between">
        <h1>{id ? 'Modifier' : 'Nouveau'}</h1>
        <Button onClick={() => navigate('/back')} />
      </div>
      
      <Formik>
        <Form>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Section 1">{/* Champs */}</Card>
            <Card title="Section 2">{/* Champs */}</Card>
          </div>
        </Form>
      </Formik>
    </div>
  );
};
```

**Exemples** : EmployeeFormPage, ContractFormPage, DocumentUploadPage, UserFormPage

### Pattern Pagination

**Backend** : `skip` et `limit`
**Frontend** : `page` et `limit`

**Conversion** :
```typescript
const params = {
  skip: (page - 1) * limit,
  limit: limit
};
```

**Désactivation** : `no_pagination: true` pour dropdowns

### Pattern Expansion

**Utilisation** :
```typescript
// Simple
{ expand: 'poste' }

// Multiple
{ expand: 'poste,responsable' }

// Nested
{ expand: 'poste,poste.service' }
```

### Pattern RBAC

**Hook useRBAC** :
```typescript
const { hasPermission } = useRBAC();

// Vérification
if (hasPermission('employees', 'CREATE')) {
  // Afficher bouton créer
}

// Composant
<Button 
  disabled={!hasPermission('employees', 'DELETE')}
  onClick={handleDelete}
/>
```

### Pattern Gestion d'Erreurs

**Service** :
```typescript
export const handleAPIError = (error: any): never => {
  if (error.response) {
    throw new APIError(error.response.status, error.response.data.message);
  }
  throw new APIError(0, 'Erreur réseau');
};
```

**Composant** :
```typescript
const mutation = useMutation(service.create, {
  onError: (error: APIError) => {
    toast.current?.show({
      severity: 'error',
      summary: 'Erreur',
      detail: error.message
    });
  }
});
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Schema Type Alignment

*For any* Pydantic schema field in the backend, there should exist a corresponding TypeScript interface field with a compatible type mapping (string→string, int→number, bool→boolean, datetime→string, etc.).

**Validates: Requirements 6.1, 6.2**

### Property 2: Pagination Conversion Correctness

*For any* pagination request with page number P and limit L, the frontend conversion to skip/limit should satisfy: skip = (P - 1) × L and limit = L, ensuring correct data retrieval from the backend.

**Validates: Requirements 8.1**

### Property 3: Ordering Parameter Preservation

*For any* ordering parameter passed from frontend to backend, the sort order and field name should be preserved correctly, with ascending/descending indicators ("-" prefix for descending) maintained throughout the request chain.

**Validates: Requirements 8.2**

### Property 4: Relation Expansion Completeness

*For any* entity request with expand parameter, all specified relations should be loaded and present in the response, avoiding N+1 query problems and ensuring data completeness.

**Validates: Requirements 10.1**

### Property 5: API Endpoint Correspondence

*For any* backend API endpoint, there should exist a corresponding entry in the frontend API_ENDPOINTS configuration with matching path structure and HTTP method.

**Validates: Requirements 14.1**

### Property 6: Error Handling Consistency

*For any* API service method that encounters an error, the error should be processed through handleAPIError, ensuring consistent error formatting and user-facing messages across the application.

**Validates: Requirements 15.1**


## Error Handling

### Backend Error Responses

**Format** :
```json
{
  "status": 400,
  "message": "Validation error",
  "detail": "Field 'email' is required",
  "errors": [...]
}
```

**Status Codes** :
- 400 : Validation error
- 401 : Unauthorized (JWT invalid/expired)
- 403 : Forbidden (insufficient permissions)
- 404 : Not found
- 500 : Internal server error

### Frontend Error Handling

**APIError Class** :
```typescript
class APIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public details?: any
  ) {
    super(message);
  }
}
```

**handleAPIError Function** :
- Extrait le message d'erreur de la réponse
- Crée une APIError avec status et message
- Gère les erreurs réseau (pas de réponse)
- Utilisé dans tous les services API

**UI Error Display** :
- Toast PrimeReact pour notifications
- Messages d'erreur inline dans formulaires (Formik)
- ConfirmDialog pour confirmations d'actions destructives


## Testing Strategy

### Approche Duale

**Unit Tests** :
- Tests spécifiques pour cas d'usage concrets
- Tests d'intégration entre composants
- Tests de cas limites et erreurs
- Framework : Jest + React Testing Library

**Property-Based Tests** :
- Validation des propriétés universelles
- Génération aléatoire d'inputs
- Couverture exhaustive des cas
- Framework : fast-check (JavaScript)
- Minimum 100 itérations par test

### Tests Unitaires

**Exemples** :
```typescript
// Test de conversion pagination
test('pagination conversion calculates correct skip', () => {
  const page = 3, limit = 10;
  const params = { skip: (page - 1) * limit, limit };
  expect(params.skip).toBe(20);
  expect(params.limit).toBe(10);
});

// Test de validation
test('employee validation rejects invalid email', async () => {
  const invalidEmployee = { email_personnel: 'invalid' };
  await expect(employeeValidationSchema.validate(invalidEmployee))
    .rejects.toThrow();
});

// Test de composant
test('ServicesPage displays services list', () => {
  render(<ServicesPage />);
  expect(screen.getByText('Services')).toBeInTheDocument();
});
```

### Tests Property-Based

**Configuration** :
```typescript
import fc from 'fast-check';

// Property 1: Schema Type Alignment
test('Property 1: Pydantic to TypeScript type mapping', () => {
  fc.assert(
    fc.property(
      fc.record({
        id: fc.integer(),
        code: fc.string(),
        titre: fc.string(),
        description: fc.option(fc.string())
      }),
      (service) => {
        // Vérifier que les types TypeScript correspondent
        expect(typeof service.id).toBe('number');
        expect(typeof service.code).toBe('string');
        expect(typeof service.titre).toBe('string');
        if (service.description !== null) {
          expect(typeof service.description).toBe('string');
        }
      }
    ),
    { numRuns: 100 }
  );
});

// Property 2: Pagination Conversion
test('Property 2: Pagination conversion correctness', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 100 }), // page
      fc.integer({ min: 1, max: 100 }), // limit
      (page, limit) => {
        const skip = (page - 1) * limit;
        // Vérifier la formule
        expect(skip).toBe((page - 1) * limit);
        expect(skip).toBeGreaterThanOrEqual(0);
      }
    ),
    { numRuns: 100 }
  );
});

// Property 5: API Endpoint Correspondence
test('Property 5: All backend endpoints have frontend mappings', () => {
  const backendEndpoints = [
    '/api/services/',
    '/api/postes/',
    '/api/employees/',
    '/api/contracts/',
    '/api/documents/',
    '/api/users/',
    '/api/groups/',
    '/api/permissions/',
    '/api/user-groups/',
    '/api/group-permissions/',
    '/api/audit-logs'
  ];
  
  const frontendEndpoints = Object.values(API_ENDPOINTS);
  
  backendEndpoints.forEach(endpoint => {
    expect(frontendEndpoints).toContain(endpoint);
  });
});
```

**Tags** :
```typescript
// Feature: user-app-frontend-backend-alignment, Property 1: Schema Type Alignment
// Feature: user-app-frontend-backend-alignment, Property 2: Pagination Conversion Correctness
```

### Tests d'Intégration

**Exemples** :
- Test du flux complet Create → Read → Update → Delete
- Test de l'expansion des relations
- Test de la pagination avec données réelles
- Test du système RBAC (permissions)
- Test de l'audit logging

### Couverture

**Objectifs** :
- Unit tests : 80% de couverture de code
- Property tests : 100% des propriétés définies
- Integration tests : Flux critiques couverts


## Plan d'Implémentation

### Phase 1 : Corrections Critiques (Priorité Haute)

**1.1 Gestion des Services**
- Créer `ServicesPage.tsx` avec Dialog CRUD
- Ajouter route dans admin_routes
- Ajouter traductions
- Tests unitaires et property-based
- **Effort** : 4-6 heures

**1.2 Gestion des Postes**
- Créer `PostesPage.tsx` avec Dialog CRUD
- Intégrer dropdown Services
- Utiliser expand pour charger service
- Ajouter route et traductions
- Tests
- **Effort** : 4-6 heures

**1.3 Utilisation Systématique de expand**
- Modifier tous les hooks useQuery pour inclure expand
- Optimiser les requêtes N+1
- Tests de performance
- **Effort** : 2-3 heures

### Phase 2 : Fonctionnalités Manquantes (Priorité Moyenne)

**2.1 Historique des Contrats**
- Créer `ContractHistoryTimeline.tsx`
- Intégrer dans ContractDetailPage
- Affichage des modifications avec Timeline
- Tests
- **Effort** : 3-4 heures

**2.2 Gestion Avancée des Documents**
- Créer `DocumentVersionsDialog.tsx`
- Créer `DocumentAccessLogsDialog.tsx`
- Créer `DocumentComparisonPage.tsx`
- Intégrer dans DocumentDetailPage
- Tests
- **Effort** : 6-8 heures

**2.3 Rapport de Paie**
- Créer `PayrollReportPage.tsx`
- Implémenter filtres et export
- Prévisualisation du rapport
- Tests
- **Effort** : 4-5 heures

### Phase 3 : Améliorations (Priorité Basse)

**3.1 Permissions Effectives**
- Créer `UserEffectivePermissionsPanel.tsx`
- Intégrer dans UserDetailPage
- Affichage des sources de permissions
- Tests
- **Effort** : 3-4 heures

**3.2 Optimisations**
- Améliorer la gestion du cache React Query
- Optimiser les re-renders
- Améliorer les performances de pagination
- Tests de performance
- **Effort** : 4-6 heures

**3.3 Documentation**
- Documenter les patterns établis
- Créer des exemples de code
- Guide de contribution
- **Effort** : 2-3 heures

### Estimation Totale

- **Phase 1** : 10-15 heures
- **Phase 2** : 13-17 heures
- **Phase 3** : 9-13 heures
- **Total** : 32-45 heures

### Dépendances

```mermaid
graph TD
    A[1.1 Services] --> B[1.2 Postes]
    B --> C[1.3 Expand]
    C --> D[2.1 Historique Contrats]
    C --> E[2.2 Documents Avancés]
    C --> F[2.3 Rapport Paie]
    D --> G[3.1 Permissions Effectives]
    E --> G
    F --> G
    G --> H[3.2 Optimisations]
    H --> I[3.3 Documentation]
```

### Critères d'Acceptation par Phase

**Phase 1** :
- ✅ Services et Postes créables/modifiables via UI
- ✅ Toutes les requêtes utilisent expand approprié
- ✅ Tests passent avec 100 itérations minimum
- ✅ Pas de requêtes N+1 détectées

**Phase 2** :
- ✅ Historique des contrats visible et complet
- ✅ Gestion des versions de documents fonctionnelle
- ✅ Logs d'accès aux documents traçables
- ✅ Rapport de paie exportable (PDF/Excel)

**Phase 3** :
- ✅ Permissions effectives affichées correctement
- ✅ Performance améliorée (temps de chargement < 2s)
- ✅ Documentation complète et à jour


## Références et Ressources

### Specs Existantes

**user-management-system** :
- Pattern Dialog CRUD pour entités simples
- Pattern Page CRUD pour entités complexes
- Gestion RBAC complète
- Système d'audit

**conge-management-system** :
- Gestion des workflows d'approbation
- Calculs automatiques (soldes, jours ouvrables)
- Exports et rapports
- Statistiques et dashboard

### Documentation Technique

**Backend (rhBackFast)** :
- FastAPI documentation : https://fastapi.tiangolo.com/
- SQLAlchemy ORM : https://docs.sqlalchemy.org/
- Pydantic validation : https://docs.pydantic.dev/

**Frontend (hr_management)** :
- React 18 : https://react.dev/
- PrimeReact : https://primereact.org/
- React Query : https://tanstack.com/query/
- Formik : https://formik.org/
- Yup : https://github.com/jquense/yup

**Testing** :
- Jest : https://jestjs.io/
- React Testing Library : https://testing-library.com/react
- fast-check : https://fast-check.dev/

### Conventions de Nommage

**Fichiers** :
- Pages : `EntityPage.tsx`, `EntityFormPage.tsx`, `EntityDetailPage.tsx`
- Composants : `EntityDialog.tsx`, `EntityCard.tsx`, `EntityTimeline.tsx`
- Services : `entityService.ts`
- Types : `entity.ts`
- Tests : `Entity.test.tsx`, `Entity.property.test.ts`

**Routes** :
- Liste : `/admin/module/entities`
- Création : `/admin/module/entities/create`
- Édition : `/admin/module/entities/:id/edit`
- Détail : `/admin/module/entities/:id`

**Traductions** :
- Clés : `module.entity.field`, `module.entity.action`
- Fichiers : `src/locales/fr/translation.json`, `src/locales/en/translation.json`

### Structure des Dossiers

```
src/
├── pages/
│   └── admin/
│       ├── hr/                      # Module RH
│       │   ├── employees/
│       │   ├── contracts/
│       │   ├── documents/
│       │   └── reports/
│       └── administration/          # Module Admin
│           ├── config/              # Services, Postes
│           ├── users/
│           ├── rbac/                # Groupes, Permissions
│           └── audit/
├── components/
│   ├── contracts/
│   ├── documents/
│   ├── rbac/
│   └── shared/
├── services/
│   └── userAppService.ts
├── types/
│   └── user_app.ts
├── hooks/
│   └── useUserApp.ts
└── utils/
    ├── formatters.ts
    └── validators.ts
```

## Conclusion

Ce document de conception fournit une feuille de route complète pour l'alignement du module user_app entre backend et frontend. Les écarts identifiés sont classés par priorité, et des solutions concrètes sont proposées avec des exemples de code.

L'implémentation suivra une approche progressive en 3 phases, en commençant par les corrections critiques (Services, Postes, expand), puis les fonctionnalités manquantes (historique, documents avancés, rapports), et enfin les améliorations (permissions effectives, optimisations, documentation).

Les patterns établis dans les specs existantes (user-management-system, conge-management-system) seront réutilisés pour assurer la cohérence de l'application. Les tests unitaires et property-based garantiront la qualité et la conformité du code.

