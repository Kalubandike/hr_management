# Pattern: Page CRUD

## Vue d'ensemble

Le pattern Page CRUD définit la structure standard pour les pages de gestion d'entités avec liste, recherche, filtrage, et actions CRUD. Ce pattern assure une expérience utilisateur cohérente.

## Structure de Base

```typescript
import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import TablePagination from '@/components/TablePagination';
import EntityDialog from '@/components/[module]/EntityDialog';
import { useEntities } from '@/hooks/useUserApp';

const EntitiesPage: React.FC = () => {
  // États locaux
  const [showDialog, setShowDialog] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  // Hook de données
  const {
    entities,
    isLoading,
    createEntity,
    updateEntity,
    deleteEntity,
    isCreating,
    isUpdating,
    isDeleting,
  } = useEntities();

  // Handlers
  const handleCreate = () => {
    setSelectedEntity(null);
    setShowDialog(true);
  };

  const handleEdit = (entity: Entity) => {
    setSelectedEntity(entity);
    setShowDialog(true);
  };

  const handleSave = (data: Partial<Entity>) => {
    if (selectedEntity) {
      updateEntity({ id: selectedEntity.id, data });
    } else {
      createEntity(data);
    }
    setShowDialog(false);
  };

  const handleDelete = (entity: Entity) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer "${entity.name}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteEntity(entity.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedFilter(null);
  };

  // Filtrage local
  const filteredEntities = entities.filter(entity => {
    const matchesSearch = entity.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !selectedFilter || entity.category === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  // Colonnes du tableau
  const columns = [
    {
      field: 'name',
      header: 'Nom',
      sortable: true,
    },
    {
      field: 'category',
      header: 'Catégorie',
      sortable: true,
    },
    {
      header: 'Actions',
      body: (rowData: Entity) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            tooltip="Modifier"
            onClick={() => handleEdit(rowData)}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            tooltip="Supprimer"
            onClick={() => handleDelete(rowData)}
            loading={isDeleting}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="pt-2 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Entités</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos entités
          </p>
        </div>
        <Button
          label="Nouvelle entité"
          icon="pi pi-plus"
          onClick={handleCreate}
        />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{entities.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-database text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        {/* Plus de cartes statistiques... */}
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <InputText
              placeholder="Rechercher"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div>
            <Dropdown
              value={selectedFilter}
              options={filterOptions}
              onChange={(e) => setSelectedFilter(e.value)}
              placeholder="Filtrer par catégorie"
              className="w-full"
              showClear
            />
          </div>
          
          <div>
            <Button
              outlined
              label="Effacer"
              icon="pi pi-times"
              severity="secondary"
              onClick={clearFilters}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={filteredEntities}
          columns={columns}
          loading={isLoading}
          rows={10}
          first={0}
          totalRecords={filteredEntities.length}
          onPageChange={() => {}}
        />
      </div>

      {/* Dialog */}
      <EntityDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        entity={selectedEntity}
        onSave={handleSave}
        isSaving={isCreating || isUpdating}
      />
    </div>
  );
};

export default EntitiesPage;
```

## Sections de la Page

### 1. Header

```typescript
<div className="flex justify-between items-center">
  <div>
    <h1 className="text-2xl font-bold text-foreground">Titre</h1>
    <p className="text-muted-foreground mt-1">Description</p>
  </div>
  <Button
    label="Nouveau"
    icon="pi pi-plus"
    onClick={handleCreate}
  />
</div>
```

### 2. Statistics Cards

```typescript
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
  <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">Label</p>
        <p className="text-2xl font-bold">{count}</p>
      </div>
      <div className="p-3 bg-blue-100 rounded-full">
        <i className="pi pi-icon text-blue-600 text-xl"></i>
      </div>
    </div>
  </div>
</div>
```

### 3. Filters

```typescript
<div className="bg-background rounded-lg shadow-xs p-4 border border-border">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {/* Search */}
    <IconField iconPosition="left">
      <InputIcon className="pi pi-search" />
      <InputText
        placeholder="Rechercher"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full"
      />
    </IconField>
    
    {/* Dropdown Filter */}
    <Dropdown
      value={selectedFilter}
      options={filterOptions}
      onChange={(e) => setSelectedFilter(e.value)}
      placeholder="Filtrer"
      className="w-full"
      showClear
    />
    
    {/* Clear Button */}
    <Button
      outlined
      label="Effacer"
      icon="pi pi-times"
      severity="secondary"
      onClick={clearFilters}
      className="w-full"
    />
  </div>
</div>
```

### 4. Table avec Actions

```typescript
const columns = [
  {
    field: 'name',
    header: 'Nom',
    sortable: true,
    body: (rowData: Entity) => (
      <div>
        <div className="font-medium">{rowData.name}</div>
        <small className="text-muted-foreground">{rowData.code}</small>
      </div>
    ),
  },
  {
    header: 'Actions',
    body: (rowData: Entity) => (
      <div className="flex gap-2">
        <Button
          icon="pi pi-eye"
          size="small"
          severity="info"
          tooltip="Voir"
          onClick={() => navigate(`/entities/${rowData.id}`)}
        />
        <Button
          icon="pi pi-pencil"
          size="small"
          severity="warning"
          tooltip="Modifier"
          onClick={() => handleEdit(rowData)}
        />
        <Button
          icon="pi pi-trash"
          size="small"
          severity="danger"
          tooltip="Supprimer"
          onClick={() => handleDelete(rowData)}
        />
      </div>
    ),
  },
];
```

## Pattern avec Pagination Backend

Pour les grandes listes, utiliser la pagination backend :

```typescript
const EntitiesPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [ordering, setOrdering] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate skip for backend pagination
  const skip = (page - 1) * limit;

  // Use backend pagination
  const { entities, totalCount, isLoading, isFetching } = useEntities({
    skip,
    limit,
    search: searchTerm,
    ordering,
  });

  const handlePageChange = (event: any) => {
    setPage(event.page + 1); // PrimeReact uses 0-based page index
  };

  const handleSort = (event: any) => {
    const field = event.sortField;
    const order = event.sortOrder === 1 ? '' : '-';
    setOrdering(`${order}${field}`);
  };

  return (
    <div className="pt-2 space-y-4">
      {/* ... */}
      
      <TablePagination
        value={entities}
        columns={columns}
        loading={isFetching}
        rows={limit}
        first={(page - 1) * limit}
        totalRecords={totalCount}
        onPageChange={handlePageChange}
        onSort={handleSort}
      />
    </div>
  );
};
```

## Bonnes Pratiques

### 1. États de Chargement

```typescript
// Afficher un spinner pendant le chargement initial
{isLoading && <Loading />}

// Afficher un overlay pendant le rechargement
<TablePagination
  loading={isFetching}
  // ...
/>
```

### 2. Gestion des Erreurs

```typescript
const { entities, isLoading, error } = useEntities();

if (error) {
  return (
    <div className="p-4">
      <div className="text-center text-red-600">
        <i className="pi pi-exclamation-triangle text-4xl mb-4"></i>
        <p>Erreur lors du chargement des données</p>
        <Button label="Réessayer" onClick={() => refetch()} />
      </div>
    </div>
  );
}
```

### 3. Empty State

```typescript
{entities.length === 0 && !isLoading && (
  <div className="text-center py-8 text-muted-foreground">
    <i className="pi pi-inbox text-4xl mb-4 block"></i>
    <p>Aucune entité trouvée</p>
    <Button
      label="Créer la première"
      icon="pi pi-plus"
      className="mt-4"
      onClick={handleCreate}
    />
  </div>
)}
```

### 4. Filtres Persistants

```typescript
// Sauvegarder les filtres dans localStorage
useEffect(() => {
  localStorage.setItem('entities-filters', JSON.stringify({
    searchTerm,
    selectedFilter,
  }));
}, [searchTerm, selectedFilter]);

// Restaurer les filtres au chargement
useEffect(() => {
  const saved = localStorage.getItem('entities-filters');
  if (saved) {
    const filters = JSON.parse(saved);
    setSearchTerm(filters.searchTerm || '');
    setSelectedFilter(filters.selectedFilter || null);
  }
}, []);
```

### 5. Export de Données

```typescript
const handleExport = async () => {
  try {
    const blob = await entityService.export({ format: 'excel' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `entities_${new Date().toISOString()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    showToast('error', 'Erreur lors de l\'export');
  }
};

// Bouton d'export
<Button
  label="Exporter"
  icon="pi pi-download"
  severity="secondary"
  onClick={handleExport}
/>
```

## Checklist

- [ ] Header avec titre, description et bouton Create
- [ ] Statistics cards avec icônes et couleurs
- [ ] Filtres (recherche, dropdowns, date range)
- [ ] Bouton "Effacer les filtres"
- [ ] Table avec colonnes configurables
- [ ] Actions par ligne (View, Edit, Delete)
- [ ] Pagination (client-side ou backend)
- [ ] États de chargement (loading, isFetching)
- [ ] Gestion des erreurs
- [ ] Empty state
- [ ] Confirmation avant suppression
- [ ] Dialog pour Create/Edit
- [ ] Export de données (optionnel)
- [ ] Filtres persistants (optionnel)

## Variantes

### Page avec Tabs

```typescript
<TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
  <TabPanel header="Actifs" leftIcon="pi pi-check-circle mr-2">
    <EntitiesList filter={{ is_active: true }} />
  </TabPanel>
  <TabPanel header="Inactifs" leftIcon="pi pi-times-circle mr-2">
    <EntitiesList filter={{ is_active: false }} />
  </TabPanel>
</TabView>
```

### Page avec Sidebar

```typescript
<div className="grid grid-cols-12 gap-4">
  {/* Sidebar */}
  <div className="col-span-3">
    <Card title="Filtres">
      {/* Filtres avancés */}
    </Card>
  </div>
  
  {/* Main Content */}
  <div className="col-span-9">
    <TablePagination {...props} />
  </div>
</div>
```

### Page avec Actions en Masse

```typescript
const [selectedEntities, setSelectedEntities] = useState<Entity[]>([]);

const handleBulkDelete = () => {
  confirmDialog({
    message: `Supprimer ${selectedEntities.length} entités ?`,
    accept: () => {
      selectedEntities.forEach(entity => deleteEntity(entity.id));
      setSelectedEntities([]);
    },
  });
};

// Dans le header
{selectedEntities.length > 0 && (
  <div className="flex gap-2">
    <Button
      label={`${selectedEntities.length} sélectionnés`}
      severity="info"
      outlined
    />
    <Button
      label="Supprimer"
      icon="pi pi-trash"
      severity="danger"
      onClick={handleBulkDelete}
    />
  </div>
)}
```
