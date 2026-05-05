# Stratégies d'Optimisation - Frontend HR Management

## 1. Gestion du Cache React Query

### Configuration Actuelle

Toutes les requêtes utilisent des stratégies de cache optimisées selon la fréquence de changement des données :

#### Données Statiques (30 minutes)
- **Permissions** : `staleTime: 30 * 60 * 1000`
  - Les permissions changent rarement
  - Cache long pour réduire les requêtes réseau

#### Données Semi-Statiques (10 minutes)
- **Groups** : `staleTime: 10 * 60 * 1000`
  - Les groupes changent moins fréquemment
- **Dashboard Statistics** : `staleTime: 10 * 60 * 1000`
  - Statistiques mises à jour périodiquement

#### Données Dynamiques (5 minutes)
- **Services, Postes, Employés, Contrats, Documents** : `staleTime: 5 * 60 * 1000`
  - Données modifiées régulièrement
  - Balance entre fraîcheur et performance

#### Données Temps Réel (2 minutes)
- **Audit Logs** : `staleTime: 2 * 60 * 1000`
  - Logs changent fréquemment
  - Cache court pour données récentes

### Stratégies d'Invalidation

#### 1. Invalidation Ciblée
```typescript
// Après création/modification/suppression
queryClient.invalidateQueries({ queryKey: ['services'] });
```

#### 2. Invalidation en Cascade
```typescript
// Après modification d'un employé, invalider aussi les contrats liés
queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EMPLOYEES });
queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONTRACTS });
queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
```

#### 3. Mise à Jour Optimiste (setQueryData)
Pour les opérations critiques où l'UI doit être instantanée :
```typescript
// Exemple : Toggle status
queryClient.setQueryData(['employee', id], (old) => ({
  ...old,
  is_active: !old.is_active
}));
```

### Prefetching

#### Prefetch sur Hover
```typescript
// Dans les listes, prefetch au survol
const handleMouseEnter = (id: number) => {
  queryClient.prefetchQuery({
    queryKey: ['employee', id],
    queryFn: () => employeService.getById(id),
  });
};
```

#### Prefetch Prédictif
```typescript
// Après chargement d'une liste, prefetch les détails des premiers items
useEffect(() => {
  if (employees.length > 0) {
    employees.slice(0, 5).forEach(emp => {
      queryClient.prefetchQuery({
        queryKey: ['employee', emp.id],
        queryFn: () => employeService.getById(emp.id),
      });
    });
  }
}, [employees]);
```

### KeepPreviousData

Utilisé pour la pagination pour éviter les états de chargement :
```typescript
const employesQuery = useQuery({
  queryKey: [...QUERY_KEYS.EMPLOYEES, apiFilters],
  queryFn: () => employeService.getWithFilters(apiFilters),
  keepPreviousData: true, // Garde les données précédentes pendant le chargement
  staleTime: 5 * 60 * 1000,
});
```

## 2. Optimisation des Re-renders

### React.memo

Utilisé pour les composants lourds qui reçoivent les mêmes props :

```typescript
// Exemple : Dialog components
const ServiceDialog = React.memo<ServiceDialogProps>(({ visible, onHide, service }) => {
  // Component logic
});

// Exemple : Table rows
const EmployeeRow = React.memo<EmployeeRowProps>(({ employee, onEdit, onDelete }) => {
  // Row rendering
});
```

### useMemo

Pour les calculs coûteux :

```typescript
// Filtrage et tri de données
const filteredEmployees = useMemo(() => {
  return employees
    .filter(emp => emp.name.includes(searchTerm))
    .sort((a, b) => a.name.localeCompare(b.name));
}, [employees, searchTerm]);

// Calculs de statistiques
const statistics = useMemo(() => {
  return {
    total: employees.length,
    active: employees.filter(e => e.is_active).length,
    average_salary: employees.reduce((sum, e) => sum + e.salary, 0) / employees.length,
  };
}, [employees]);
```

### useCallback

Pour les fonctions passées en props :

```typescript
// Handlers passés aux composants enfants
const handleEdit = useCallback((id: number) => {
  navigate(`/employees/${id}/edit`);
}, [navigate]);

const handleDelete = useCallback((id: number) => {
  confirmDialog({
    message: 'Êtes-vous sûr ?',
    accept: () => deleteEmployee(id),
  });
}, [deleteEmployee]);
```

### Dépendances useEffect

Vérification stricte des dépendances :

```typescript
// ✅ Bon : Dépendances minimales
useEffect(() => {
  if (userId) {
    loadUserData(userId);
  }
}, [userId]); // Seulement userId

// ❌ Mauvais : Trop de dépendances
useEffect(() => {
  if (userId) {
    loadUserData(userId);
  }
}, [userId, loadUserData, navigate, dispatch]); // Trop de dépendances
```

## 3. Optimisation des Requêtes Backend

### Utilisation Systématique de expand

Évite les requêtes N+1 en chargeant les relations en une seule requête :

```typescript
// ❌ Mauvais : N+1 queries
const employees = await employeService.getAll();
// Pour chaque employé, requête séparée pour le poste
employees.forEach(emp => {
  const poste = await posteService.getById(emp.poste_id);
});

// ✅ Bon : Single query avec expand
const employees = await employeService.getAll({ expand: 'poste,poste.service,responsable' });
// Toutes les relations chargées en une requête
```

### Pagination Backend

Toutes les pages RBAC utilisent la pagination backend :

```typescript
const { groups, totalCount, isFetching } = useGroups({
  skip: (page - 1) * limit,
  limit: 10,
  search: searchTerm,
  ordering: sortField,
  expand: 'users',
});
```

### Filtrage Backend

Filtres appliqués côté serveur pour réduire la charge réseau :

```typescript
// Filtres passés au backend
const { employees } = useEmployes({
  service_id: selectedService,
  poste_id: selectedPoste,
  is_active: true,
  search: searchTerm,
});
```

## 4. Lazy Loading et Code Splitting

### Routes Lazy Loaded

Toutes les routes utilisent React.lazy :

```typescript
const EmployeesPage = lazy(() => import("@/pages/admin/hr/employees/EmployeesPage"));
const ContractsPage = lazy(() => import("@/pages/admin/hr/contracts/ContractsPage"));
```

### Composants Lourds Lazy Loaded

```typescript
// Dialogs chargés à la demande
const HeavyDialog = lazy(() => import("@/components/HeavyDialog"));

// Utilisation avec Suspense
<Suspense fallback={<Loading />}>
  {showDialog && <HeavyDialog />}
</Suspense>
```

## 5. Mesure des Performances

### React DevTools Profiler

1. Ouvrir React DevTools
2. Onglet "Profiler"
3. Cliquer sur "Record"
4. Effectuer les actions à mesurer
5. Analyser les composants qui re-render

### Métriques Cibles

- **Temps de chargement initial** : < 2s
- **Temps de chargement des listes** : < 1s
- **Temps de réponse des mutations** : < 500ms
- **Re-renders inutiles** : 0

### Outils de Monitoring

```typescript
// Log des re-renders en développement
useEffect(() => {
  if (process.env.NODE_ENV === 'development') {
    console.log('Component rendered:', componentName);
  }
});

// Mesure du temps de rendu
const startTime = performance.now();
// ... rendering logic
const endTime = performance.now();
console.log(`Render time: ${endTime - startTime}ms`);
```

## 6. Best Practices Appliquées

### 1. Éviter les Inline Functions dans JSX

```typescript
// ❌ Mauvais : Nouvelle fonction à chaque render
<Button onClick={() => handleClick(id)} />

// ✅ Bon : Fonction mémorisée
const handleClickMemo = useCallback(() => handleClick(id), [id]);
<Button onClick={handleClickMemo} />
```

### 2. Éviter les Objets Inline dans Props

```typescript
// ❌ Mauvais : Nouvel objet à chaque render
<Component style={{ margin: 10 }} />

// ✅ Bon : Objet constant
const style = { margin: 10 };
<Component style={style} />
```

### 3. Virtualisation pour Longues Listes

Pour les listes > 100 items, utiliser react-window ou react-virtualized :

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={employees.length}
  itemSize={50}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <EmployeeRow employee={employees[index]} />
    </div>
  )}
</FixedSizeList>
```

### 4. Debouncing pour Recherche

```typescript
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebouncedValue(searchTerm, 300);

// Utiliser debouncedSearch pour les requêtes
const { employees } = useEmployes({ search: debouncedSearch });
```

## 7. Checklist d'Optimisation

- [x] StaleTime configuré selon la fréquence de changement
- [x] KeepPreviousData pour pagination
- [x] Invalidation ciblée après mutations
- [x] Expand utilisé pour éviter N+1
- [x] Pagination backend pour toutes les listes RBAC
- [x] Routes lazy loaded
- [x] Composants lourds mémorisés
- [x] Calculs coûteux dans useMemo
- [x] Handlers dans useCallback
- [x] Dépendances useEffect minimales
- [ ] Prefetching implémenté (à faire)
- [ ] Virtualisation pour longues listes (à faire si nécessaire)
- [ ] Tests de performance automatisés (à faire)

## 8. Monitoring Continu

### Métriques à Surveiller

1. **Bundle Size** : Vérifier avec `npm run build --report`
2. **Lighthouse Score** : > 90 pour Performance
3. **Core Web Vitals** :
   - LCP (Largest Contentful Paint) : < 2.5s
   - FID (First Input Delay) : < 100ms
   - CLS (Cumulative Layout Shift) : < 0.1

### Outils Recommandés

- React DevTools Profiler
- Chrome DevTools Performance
- Lighthouse
- Bundle Analyzer
- React Query DevTools
