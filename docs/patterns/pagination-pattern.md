# Pattern: Pagination

## Vue d'ensemble

Ce document décrit les patterns de pagination utilisés dans l'application, incluant la pagination client-side et backend (server-side).

## Pagination Backend (Recommandée)

### Configuration du Hook

```typescript
const EntitiesPage: React.FC = () => {
  // États de pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Calcul du skip pour le backend
  const skip = (page - 1) * limit;

  // Hook avec paramètres backend
  const { entities, totalCount, isLoading, isFetching } = useEntities({
    skip,
    limit,
    search: searchTerm,
    ordering,
    expand: 'related_field', // Charger les relations
  });

  // Handler de changement de page
  const handlePageChange = (event: any) => {
    setPage(event.page + 1); // PrimeReact utilise un index 0-based
  };

  // Handler de tri
  const handleSort = (event: any) => {
    const field = event.sortField;
    const order = event.sortOrder === 1 ? '' : '-';
    setOrdering(`${order}${field}`);
    setPage(1); // Retour à la première page lors du tri
  };

  return (
    <TablePagination
      value={entities}
      columns={columns}
      loading={isFetching}
      rows={limit}
      first={(page - 1) * limit}
      totalRecords={totalCount}
      onPageChange={handlePageChange}
      onSort={handleSort}
      sortField={ordering.replace('-', '')}
      sortOrder={ordering.startsWith('-') ? -1 : 1}
    />
  );
};
```

### Implémentation du Hook

```typescript
export const useEntities = (params?: {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
}) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const entitiesQuery = useQuery({
    queryKey: ['entities', params],
    queryFn: () => entityService.getAll(params),
    staleTime: 5 * 60 * 1000,
    keepPreviousData: true, // Important pour éviter les flashs de chargement
  });

  return {
    entities: entitiesQuery.data?.results || [],
    totalCount: entitiesQuery.data?.count || 0,
    isLoading: entitiesQuery.isLoading,
    isFetching: entitiesQuery.isFetching,
    error: entitiesQuery.error,
    refetch: entitiesQuery.refetch,
  };
};
```

### Service Backend

```typescript
async getAll(params?: {
  skip?: number;
  limit?: number;
  search?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
}): Promise<PaginatedResponse<Entity>> {
  const queryParams = new URLSearchParams();
  
  if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
  if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.ordering) queryParams.append('ordering', params.ordering);
  if (params?.expand) queryParams.append('expand', params.expand);
  if (params?.no_pagination) queryParams.append('no_pagination', 'true');

  const response = await axiosInstance.get(
    `${API_ENDPOINTS.ENTITIES}?${queryParams.toString()}`
  );
  
  return response.data;
}
```

## Pagination Client-Side

Pour les petites listes (< 100 items) :

```typescript
const EntitiesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  // Charger toutes les données
  const { entities, isLoading } = useEntities({ no_pagination: true });

  // Filtrage client-side
  const filteredEntities = entities.filter(entity => {
    const matchesSearch = entity.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !selectedFilter || entity.category === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <TablePagination
      value={filteredEntities}
      columns={columns}
      loading={isLoading}
      rows={10}
      first={0}
      totalRecords={filteredEntities.length}
      onPageChange={() => {}} // Géré automatiquement par PrimeReact
    />
  );
};
```

## Conversion Page ↔ Skip/Limit

### Page vers Skip/Limit

```typescript
// Formule : skip = (page - 1) × limit
const page = 3;
const limit = 10;
const skip = (page - 1) * limit; // skip = 20
```

### Skip/Limit vers Page

```typescript
// Formule : page = (skip ÷ limit) + 1
const skip = 20;
const limit = 10;
const page = (skip / limit) + 1; // page = 3
```

## Gestion du Tri

### Tri Ascendant/Descendant

```typescript
// Backend attend : "field" (asc) ou "-field" (desc)
const handleSort = (event: any) => {
  const field = event.sortField;
  const order = event.sortOrder === 1 ? '' : '-';
  setOrdering(`${order}${field}`);
};

// Exemple : 
// Tri ascendant sur "name" → ordering = "name"
// Tri descendant sur "name" → ordering = "-name"
```

### Tri Multiple

```typescript
// Backend peut accepter plusieurs champs séparés par virgule
const ordering = '-created_at,name'; // Tri par date desc, puis nom asc
```

## Recherche avec Pagination

### Debouncing de la Recherche

```typescript
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebouncedValue(searchTerm, 300);

// Utiliser debouncedSearch pour éviter trop de requêtes
const { entities } = useEntities({
  skip,
  limit,
  search: debouncedSearch,
});

// Réinitialiser la page lors de la recherche
useEffect(() => {
  if (debouncedSearch !== searchTerm) {
    setPage(1);
  }
}, [debouncedSearch]);
```

### Hook useDebouncedValue

```typescript
import { useState, useEffect } from 'react';

export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

## Filtres avec Pagination

### Réinitialiser la Page lors du Filtrage

```typescript
const handleFilterChange = (newFilter: string) => {
  setSelectedFilter(newFilter);
  setPage(1); // Important : retour à la première page
};

const clearFilters = () => {
  setSearchTerm('');
  setSelectedFilter(null);
  setOrdering('');
  setPage(1);
};
```

## Composant TablePagination

### Props

```typescript
interface TablePaginationProps {
  value: any[];
  columns: Column[];
  loading?: boolean;
  rows: number;
  first: number;
  totalRecords: number;
  onPageChange: (event: any) => void;
  onSort?: (event: any) => void;
  sortField?: string;
  sortOrder?: number;
}
```

### Utilisation

```typescript
<TablePagination
  value={entities}
  columns={columns}
  loading={isFetching}
  rows={limit}
  first={(page - 1) * limit}
  totalRecords={totalCount}
  onPageChange={handlePageChange}
  onSort={handleSort}
  sortField={ordering.replace('-', '')}
  sortOrder={ordering.startsWith('-') ? -1 : 1}
/>
```

## Optimisations

### keepPreviousData

Évite les états de chargement entre les pages :

```typescript
const entitiesQuery = useQuery({
  queryKey: ['entities', params],
  queryFn: () => entityService.getAll(params),
  keepPreviousData: true, // Garde les données précédentes pendant le chargement
});
```

### Prefetching

Précharger la page suivante :

```typescript
const prefetchNextPage = () => {
  const nextPage = page + 1;
  const nextSkip = (nextPage - 1) * limit;
  
  queryClient.prefetchQuery({
    queryKey: ['entities', { skip: nextSkip, limit, search, ordering }],
    queryFn: () => entityService.getAll({ skip: nextSkip, limit, search, ordering }),
  });
};

// Appeler lors du changement de page
useEffect(() => {
  if (page < Math.ceil(totalCount / limit)) {
    prefetchNextPage();
  }
}, [page]);
```

## Indicateurs de Pagination

### Affichage du Range

```typescript
const startIndex = (page - 1) * limit + 1;
const endIndex = Math.min(page * limit, totalCount);

<div className="text-sm text-muted-foreground">
  Affichage de {startIndex} à {endIndex} sur {totalCount} résultats
</div>
```

### Sélecteur de Taille de Page

```typescript
const [limit, setLimit] = useState(10);

const limitOptions = [
  { label: '10 par page', value: 10 },
  { label: '25 par page', value: 25 },
  { label: '50 par page', value: 50 },
  { label: '100 par page', value: 100 },
];

<Dropdown
  value={limit}
  options={limitOptions}
  onChange={(e) => {
    setLimit(e.value);
    setPage(1); // Retour à la première page
  }}
/>
```

## Gestion des Erreurs

### Retry sur Erreur

```typescript
const entitiesQuery = useQuery({
  queryKey: ['entities', params],
  queryFn: () => entityService.getAll(params),
  retry: 3, // Réessayer 3 fois
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});

if (entitiesQuery.error) {
  return (
    <div className="text-center py-8">
      <i className="pi pi-exclamation-triangle text-4xl text-red-500 mb-4"></i>
      <p className="text-red-600 mb-4">Erreur lors du chargement</p>
      <Button
        label="Réessayer"
        icon="pi pi-refresh"
        onClick={() => entitiesQuery.refetch()}
      />
    </div>
  );
}
```

## Checklist

- [ ] Utiliser pagination backend pour listes > 100 items
- [ ] Calculer skip = (page - 1) × limit
- [ ] Utiliser keepPreviousData pour éviter les flashs
- [ ] Réinitialiser page à 1 lors du filtrage/tri
- [ ] Debouncer la recherche (300ms)
- [ ] Afficher loading state (isFetching)
- [ ] Gérer les erreurs avec retry
- [ ] Afficher le range (X à Y sur Z)
- [ ] Permettre de changer la taille de page
- [ ] Précharger la page suivante (optionnel)

## Exemples Complets

### Exemple 1 : Page Simple avec Backend Pagination

```typescript
const GroupsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  const skip = (page - 1) * limit;

  const { groups, totalCount, isFetching } = useGroups({
    skip,
    limit,
    search: searchTerm,
    ordering,
    expand: 'users',
  });

  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
  };

  const columns = [
    { field: 'code', header: 'Code', sortable: true },
    { field: 'name', header: 'Nom', sortable: true },
  ];

  return (
    <div className="space-y-4">
      <InputText
        placeholder="Rechercher"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setPage(1);
        }}
      />

      <TablePagination
        value={groups}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={handlePageChange}
      />
    </div>
  );
};
```

### Exemple 2 : Page avec Filtres Multiples

```typescript
const EmployeesPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({
    search: '',
    service_id: null,
    is_active: null,
  });

  const skip = (page - 1) * limit;

  const { employees, totalCount, isFetching } = useEmployees({
    skip,
    limit,
    ...filters,
    expand: 'poste,poste.service',
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <InputText
          placeholder="Rechercher"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
        <Dropdown
          value={filters.service_id}
          options={serviceOptions}
          onChange={(e) => handleFilterChange('service_id', e.value)}
          placeholder="Service"
          showClear
        />
        <Dropdown
          value={filters.is_active}
          options={[
            { label: 'Tous', value: null },
            { label: 'Actifs', value: true },
            { label: 'Inactifs', value: false },
          ]}
          onChange={(e) => handleFilterChange('is_active', e.value)}
        />
      </div>

      <TablePagination
        value={employees}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={(e) => setPage(e.page + 1)}
      />
    </div>
  );
};
```
