# Pattern: Expansion de Relations (expand)

## Vue d'ensemble

Le paramètre `expand` permet de charger les relations d'une entité en une seule requête, évitant ainsi le problème des requêtes N+1. Ce pattern est essentiel pour les performances de l'application.

## Problème : Requêtes N+1

### ❌ Mauvais : Sans expand

```typescript
// 1 requête pour charger les employés
const employees = await employeService.getAll(); // 100 employés

// N requêtes supplémentaires pour charger les postes
employees.forEach(async (emp) => {
  const poste = await posteService.getById(emp.poste_id); // 100 requêtes !
  emp.poste = poste;
});

// Total : 101 requêtes !
```

### ✅ Bon : Avec expand

```typescript
// 1 seule requête qui charge tout
const employees = await employeService.getAll({ 
  expand: 'poste,poste.service' 
});

// Les relations sont déjà chargées
employees.forEach((emp) => {
  console.log(emp.poste.titre); // Pas de requête supplémentaire
  console.log(emp.poste.service.titre); // Pas de requête supplémentaire
});

// Total : 1 requête !
```

## Syntaxe du Paramètre expand

### Relations Simples

```typescript
// Charger une relation
{ expand: 'poste' }

// Charger plusieurs relations
{ expand: 'poste,responsable,service' }
```

### Relations Imbriquées

```typescript
// Charger une relation et ses sous-relations
{ expand: 'poste,poste.service' }

// Plusieurs niveaux
{ expand: 'employe,employe.poste,employe.poste.service' }
```

### Relations Multiples Imbriquées

```typescript
// Charger plusieurs branches de relations
{ 
  expand: 'employe,employe.poste,employe.responsable,contrat,contrat.type' 
}
```

## Implémentation dans les Hooks

### Hook avec expand par Défaut

```typescript
export const useEmployes = (filters?: EmployeeFilters) => {
  const apiFilters = useMemo(() => ({
    ...filters,
    // expand par défaut pour éviter N+1
    expand: filters?.expand || 'poste,poste.service,responsable',
  }), [filters]);

  const employesQuery = useQuery({
    queryKey: [...QUERY_KEYS.EMPLOYEES, apiFilters],
    queryFn: () => employeService.getWithFilters(apiFilters),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000,
  });

  return {
    employes: employesQuery.data?.results || [],
    totalCount: employesQuery.data?.count || 0,
    isLoading: employesQuery.isLoading,
    isFetching: employesQuery.isFetching,
  };
};
```

### Hook avec expand Personnalisable

```typescript
export const useContrats = (filters?: ContractFilters) => {
  const apiFilters = useMemo(() => ({
    ...filters,
    // Permettre de surcharger l'expand
    expand: filters?.expand || 'employe,employe.poste',
  }), [filters]);

  // ...
};

// Utilisation avec expand personnalisé
const { contrats } = useContrats({
  expand: 'employe,employe.poste,employe.poste.service,type_contrat',
});
```

## Exemples par Module

### Module Employés

```typescript
// EmployeesPage
const { employes } = useEmployes({
  expand: 'poste,poste.service,responsable',
});

// Affichage sans requête supplémentaire
employes.map(emp => (
  <div>
    <p>{emp.nom} {emp.prenom}</p>
    <p>Poste: {emp.poste?.titre}</p>
    <p>Service: {emp.poste?.service?.titre}</p>
    <p>Responsable: {emp.responsable?.nom}</p>
  </div>
));
```

### Module Contrats

```typescript
// ContractsPage
const { contrats } = useContrats({
  expand: 'employe,employe.poste',
});

// Affichage
contrats.map(contrat => (
  <div>
    <p>Employé: {contrat.employe?.nom} {contrat.employe?.prenom}</p>
    <p>Poste: {contrat.employe?.poste?.titre}</p>
    <p>Salaire: {contrat.salaire_base}</p>
  </div>
));
```

### Module Documents

```typescript
// DocumentsPage
const { documents } = useDocumentsAdvanced({
  expand: 'employe',
});

// Affichage
documents.map(doc => (
  <div>
    <p>Document: {doc.titre}</p>
    <p>Employé: {doc.employe?.nom} {doc.employe?.prenom}</p>
  </div>
));
```

### Module RBAC

```typescript
// UserGroupsPage
const { userGroups } = useUserGroups(undefined, undefined, {
  expand: 'user,group',
});

// Affichage
userGroups.map(ug => (
  <div>
    <p>Utilisateur: {ug.user?.email}</p>
    <p>Groupe: {ug.group?.name}</p>
  </div>
));

// GroupPermissionsPage
const { groupPermissions } = useGroupPermissions(undefined, {
  expand: 'group,permission',
});

// Affichage
groupPermissions.map(gp => (
  <div>
    <p>Groupe: {gp.group?.name}</p>
    <p>Permission: {gp.permission?.name}</p>
  </div>
));
```

### Module Postes

```typescript
// PostesPage
const { postes } = usePostes({
  expand: 'service',
});

// Affichage
postes.map(poste => (
  <div>
    <p>Poste: {poste.titre}</p>
    <p>Service: {poste.service?.titre}</p>
  </div>
));
```

## Implémentation Backend

### Service avec expand

```typescript
async getAll(params?: {
  expand?: string;
  // ... autres paramètres
}): Promise<PaginatedResponse<Entity>> {
  const queryParams = new URLSearchParams();
  
  if (params?.expand) {
    queryParams.append('expand', params.expand);
  }

  const response = await axiosInstance.get(
    `${API_ENDPOINTS.ENTITIES}?${queryParams.toString()}`
  );
  
  return response.data;
}
```

### Backend FastAPI (Exemple)

```python
@router.get("/employees/")
async def get_employees(
    expand: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Employee)
    
    # Parser le paramètre expand
    if expand:
        relations = expand.split(',')
        for relation in relations:
            # Charger les relations avec joinedload
            if relation == 'poste':
                query = query.options(joinedload(Employee.poste))
            elif relation == 'poste.service':
                query = query.options(
                    joinedload(Employee.poste).joinedload(Poste.service)
                )
            elif relation == 'responsable':
                query = query.options(joinedload(Employee.responsable))
    
    employees = query.all()
    return employees
```

## Optimisations

### Documenter les expand dans les Commentaires

```typescript
export const useEmployes = (filters?: EmployeeFilters) => {
  // Expand relations to avoid N+1 queries:
  // - poste: Load employee's position
  // - poste.service: Load position's service
  // - responsable: Load employee's manager
  const apiFilters = useMemo(() => ({
    ...filters,
    expand: filters?.expand || 'poste,poste.service,responsable',
  }), [filters]);

  // ...
};
```

### Expand Conditionnel

```typescript
// Charger les relations seulement si nécessaire
const { employes } = useEmployes({
  expand: showDetails ? 'poste,poste.service,responsable' : 'poste',
});
```

### Expand pour les Dropdowns

```typescript
// Pour les dropdowns, pas besoin d'expand
const { services } = useServices({ no_pagination: true });

// Pour les listes détaillées, utiliser expand
const { services } = useServices({ 
  expand: 'postes,postes.employes',
});
```

## Vérification des Requêtes N+1

### Avec React Query DevTools

1. Ouvrir React Query DevTools
2. Observer les requêtes lors du chargement d'une page
3. Si vous voyez plusieurs requêtes pour la même ressource → N+1 !

### Avec Network Tab

1. Ouvrir Chrome DevTools → Network
2. Charger une page avec une liste
3. Compter les requêtes API
4. Si nombre de requêtes = 1 + nombre d'items → N+1 !

### Exemple de Détection

```typescript
// ❌ Mauvais : 101 requêtes
// Network tab montre :
// GET /api/employees/ → 100 items
// GET /api/postes/1/
// GET /api/postes/2/
// ... (100 requêtes)

// ✅ Bon : 1 requête
// Network tab montre :
// GET /api/employees/?expand=poste → 100 items avec postes inclus
```

## Bonnes Pratiques

### 1. Toujours Utiliser expand pour les Listes

```typescript
// ✅ Bon
const { employes } = useEmployes({ expand: 'poste,responsable' });

// ❌ Mauvais
const { employes } = useEmployes(); // Pas d'expand
```

### 2. Documenter les Relations Disponibles

```typescript
/**
 * Hook pour charger les employés
 * 
 * Relations disponibles via expand:
 * - poste: Position de l'employé
 * - poste.service: Service du poste
 * - responsable: Manager de l'employé
 * - contrats: Contrats de l'employé
 * - documents: Documents de l'employé
 */
export const useEmployes = (filters?: EmployeeFilters) => {
  // ...
};
```

### 3. Expand par Défaut Raisonnable

```typescript
// ✅ Bon : expand par défaut pour les relations fréquentes
expand: filters?.expand || 'poste,responsable'

// ❌ Mauvais : trop de relations par défaut
expand: filters?.expand || 'poste,responsable,contrats,documents,historique'
```

### 4. Permettre de Surcharger l'expand

```typescript
// Permettre à l'utilisateur du hook de personnaliser
const apiFilters = useMemo(() => ({
  ...filters,
  expand: filters?.expand || 'poste', // Valeur par défaut
}), [filters]);

// Utilisation
const { employes } = useEmployes({
  expand: 'poste,poste.service,responsable', // Surcharge
});
```

## Checklist

- [ ] Identifier les relations affichées dans la page
- [ ] Ajouter expand dans le hook avec ces relations
- [ ] Documenter les relations disponibles
- [ ] Vérifier qu'il n'y a qu'une seule requête (Network tab)
- [ ] Tester avec une grande liste (100+ items)
- [ ] Ajouter des commentaires expliquant l'expand
- [ ] Permettre de surcharger l'expand si nécessaire
- [ ] Utiliser no_pagination pour les dropdowns

## Métriques de Performance

### Avant expand (N+1)

```
Requêtes: 101
Temps total: 5000ms
Données transférées: 500KB
```

### Après expand

```
Requêtes: 1
Temps total: 200ms
Données transférées: 150KB
```

### Amélioration

```
Requêtes: -99% (101 → 1)
Temps: -96% (5000ms → 200ms)
Données: -70% (500KB → 150KB)
```

## Exemples Complets

### Exemple 1 : Page Employés

```typescript
const EmployeesPage: React.FC = () => {
  const { employes, isLoading } = useEmployes({
    expand: 'poste,poste.service,responsable',
  });

  if (isLoading) return <Loading />;

  return (
    <DataTable value={employes}>
      <Column 
        field="nom" 
        header="Nom"
        body={(emp) => `${emp.nom} ${emp.prenom}`}
      />
      <Column 
        field="poste.titre" 
        header="Poste"
        body={(emp) => emp.poste?.titre || '-'}
      />
      <Column 
        field="poste.service.titre" 
        header="Service"
        body={(emp) => emp.poste?.service?.titre || '-'}
      />
      <Column 
        field="responsable.nom" 
        header="Responsable"
        body={(emp) => emp.responsable ? 
          `${emp.responsable.nom} ${emp.responsable.prenom}` : '-'
        }
      />
    </DataTable>
  );
};
```

### Exemple 2 : Page Contrats

```typescript
const ContractsPage: React.FC = () => {
  const { contrats, isLoading } = useContrats({
    expand: 'employe,employe.poste,employe.poste.service',
  });

  if (isLoading) return <Loading />;

  return (
    <DataTable value={contrats}>
      <Column 
        header="Employé"
        body={(contrat) => (
          <div>
            <div className="font-medium">
              {contrat.employe?.nom} {contrat.employe?.prenom}
            </div>
            <small className="text-muted-foreground">
              {contrat.employe?.poste?.titre}
            </small>
          </div>
        )}
      />
      <Column 
        header="Service"
        body={(contrat) => contrat.employe?.poste?.service?.titre || '-'}
      />
      <Column 
        field="salaire_base" 
        header="Salaire"
        body={(contrat) => formatCurrency(contrat.salaire_base)}
      />
    </DataTable>
  );
};
```
