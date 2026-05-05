# Documentation Technique - Système de Gestion des Congés

## Table des Matières

1. [Architecture du Module](#architecture-du-module)
2. [Services API](#services-api)
3. [Composants React](#composants-react)
4. [Pages](#pages)
5. [Hooks Personnalisés](#hooks-personnalisés)
6. [Types TypeScript](#types-typescript)
7. [Audit et Traçabilité](#audit-et-traçabilité)
8. [Intégration RBAC](#intégration-rbac)

## Architecture du Module

### Structure des Dossiers

```
src/
├── components/conges/          # Composants réutilisables
├── pages/admin/hr/conges/      # Pages du module
├── services/                   # Services API
│   ├── congeAppService.ts     # Service principal
│   └── auditedCongeService.ts # Service avec audit
├── types/conge_app.ts         # Types TypeScript
├── utils/                      # Utilitaires
│   ├── congeExportUtils.ts    # Export de données
│   └── joursFeriesUtils.ts    # Calculs jours fériés
└── hooks/                      # Hooks personnalisés
```

### Flux de Données

```
User Interface (Pages/Components)
    ↓
React Query (Cache & State Management)
    ↓
Audited Services (auditedCongeService.ts)
    ↓
Base Services (congeAppService.ts)
    ↓
Axios Instance (HTTP Client)
    ↓
Backend API (rhBackFast)
```


## Services API

### Service Principal: congeAppService.ts

Le service principal fournit toutes les opérations CRUD et métier pour le module congés.

#### Type Congé Service

```typescript
// Opérations CRUD de base
typeCongeService.getAll(params)           // Liste tous les types
typeCongeService.getById(id)              // Récupère un type par ID
typeCongeService.create(data)             // Crée un nouveau type
typeCongeService.update(id, data)         // Met à jour un type
typeCongeService.delete(id)               // Supprime un type

// Opérations avancées
typeCongeService.getWithFilters(filters)  // Filtrage et pagination
```

**Paramètres de filtrage:**
- `search`: Recherche textuelle
- `report_autorise`: Filtre par report autorisé (boolean)
- `ordering`: Tri (ex: "-nom" pour descendant)
- `page`, `limit`: Pagination
- `no_pagination`: Désactive la pagination

#### Demande Congé Service

```typescript
// Opérations CRUD
demandeCongeService.getAll(params)
demandeCongeService.getById(id)
demandeCongeService.create(data)
demandeCongeService.update(id, data)
demandeCongeService.delete(id)

// Opérations métier
demandeCongeService.approve(demandeId, commentaire)
demandeCongeService.reject(demandeId, commentaire)
demandeCongeService.cancel(demandeId)
demandeCongeService.calculateJoursOuvrables(data)
demandeCongeService.exportDemandes(params)
```

**Paramètres de filtrage:**
- `employe_id`: Filtre par employé
- `type_conge_id`: Filtre par type de congé
- `statut`: Filtre par statut (PENDING, APPROVED, REJECTED, CANCELLED)
- `date_debut_min/max`: Filtre par période
- `expand`: Expansion des relations (ex: "employe,type_conge")

#### Solde Congé Service

```typescript
// Opérations CRUD
soldeCongeService.getAll(params)
soldeCongeService.getById(id)
soldeCongeService.create(data)
soldeCongeService.update(id, data)
soldeCongeService.delete(id)

// Opérations métier
soldeCongeService.bulkCreate(data)        // Création en masse
soldeCongeService.getByEmploye(employeId, annee)
soldeCongeService.exportSoldes(params)
```

#### Jour Férié Service

```typescript
// Opérations CRUD
jourFerieService.getAll(params)
jourFerieService.getById(id)
jourFerieService.create(data)
jourFerieService.update(id, data)
jourFerieService.delete(id)

// Opérations métier
jourFerieService.bulkImport(data)         // Import en masse
jourFerieService.getByPaysAndYear(pays, annee)
```

#### Statistiques Service

```typescript
congeStatisticsService.getGlobalStats(filters)
congeStatisticsService.getEmployeStats(employeId, annee)
congeStatisticsService.getServiceStats(serviceId, filters)
congeStatisticsService.exportReport(params)
```

### Service Audité: auditedCongeService.ts

Wrapper autour du service principal qui ajoute l'audit automatique.

```typescript
import { 
  auditedTypeCongeService,
  auditedDemandeCongeService,
  auditedSoldeCongeService,
  auditedJourFerieService
} from '@/services/auditedCongeService';

// Utilisation identique au service de base
// L'audit est enregistré automatiquement
await auditedDemandeCongeService.create(data);
await auditedDemandeCongeService.approve(id, commentaire);
```

**Événements audités:**
- CREATE: Création d'entité
- UPDATE: Modification d'entité
- DELETE: Suppression d'entité
- APPROVE: Validation de demande
- REJECT: Rejet de demande
- CANCEL: Annulation de demande
- BULK_OPERATION: Opération en masse
- EXPORT: Export de données


## Composants React

### Composants Dialog

#### TypeCongeDialog

Formulaire de création/modification de type de congé.

```typescript
interface TypeCongeDialogProps {
  visible: boolean;
  onHide: () => void;
  typeConge?: TypeConge;
  onSave: () => void;
}
```

**Champs:**
- nom: string (requis)
- code: string (requis, unique)
- nb_jours_max_par_an: number
- couleur: string (color picker)
- report_autorise: boolean
- niveaux_validation: number

#### JourFerieDialog

Formulaire de création/modification de jour férié.

```typescript
interface JourFerieDialogProps {
  visible: boolean;
  onHide: () => void;
  jourFerie?: JourFerie;
  onSave: () => void;
}
```

**Champs:**
- date: Date (requis)
- nom: string (requis)
- pays: string (requis)
- recurrent: boolean

#### BulkCreateSoldeDialog

Dialog pour création en masse des soldes.

```typescript
interface BulkCreateSoldeDialogProps {
  visible: boolean;
  onHide: () => void;
  onSuccess: () => void;
}
```

#### ImportJoursFeriesDialog

Dialog pour import en masse des jours fériés.

```typescript
interface ImportJoursFeriesDialogProps {
  visible: boolean;
  onHide: () => void;
  onSuccess: () => void;
}
```

### Composants d'Affichage

#### StatutBadge

Badge coloré pour afficher le statut d'une demande.

```typescript
interface StatutBadgeProps {
  statut: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
}
```

**Couleurs:**
- PENDING: warning (orange)
- APPROVED: success (vert)
- REJECTED: danger (rouge)
- CANCELLED: secondary (gris)

#### DemandeCongeCard

Carte d'affichage d'une demande de congé.

```typescript
interface DemandeCongeCardProps {
  demande: DemandeConge;
  onView?: (demande: DemandeConge) => void;
  onApprove?: (demande: DemandeConge) => void;
  onReject?: (demande: DemandeConge) => void;
}
```

#### ValidationWorkflow

Composant affichant le workflow de validation.

```typescript
interface ValidationWorkflowProps {
  demande: DemandeConge;
  historique: HistoriqueConge[];
}
```

#### WorkflowTimeline

Timeline visuelle du workflow de validation.

```typescript
interface WorkflowTimelineProps {
  historique: HistoriqueConge[];
  niveauxTotal: number;
}
```

### Composants Statistiques

#### CongeStatsCard

Carte affichant les statistiques globales.

```typescript
interface CongeStatsCardProps {
  stats: CongeStats;
  loading?: boolean;
}
```

#### EmployeStatsCard

Carte affichant les statistiques d'un employé.

```typescript
interface EmployeStatsCardProps {
  stats: EmployeStats;
  loading?: boolean;
}
```

#### ServiceStatsCard

Carte affichant les statistiques d'un service.

```typescript
interface ServiceStatsCardProps {
  stats: ServiceStats;
  loading?: boolean;
}
```

#### TrendChart

Graphique de tendances (Chart.js).

```typescript
interface TrendChartProps {
  data: ChartData;
  type: 'line' | 'bar' | 'pie';
  title?: string;
}
```

#### CalendarLegend

Légende pour le calendrier des congés.

```typescript
interface CalendarLegendProps {
  typesConges: TypeConge[];
}
```


## Pages

### CongesPage.tsx

Page principale listant toutes les demandes de congés.

**Route:** `/admin/hr/conges`

**Fonctionnalités:**
- Liste paginée des demandes
- Filtres: employé, type, statut, période
- Actions: Créer, Voir détails, Approuver, Rejeter
- Export: CSV, Excel, PDF
- Permissions: `conge:view`

**Hooks utilisés:**
- `useQuery` pour charger les demandes
- `useMutation` pour les actions (approve, reject)
- `useRBAC` pour les permissions

### DemandeFormPage.tsx

Page de création/modification d'une demande de congé.

**Route:** `/admin/hr/conges/demande/new` ou `/admin/hr/conges/demande/:id/edit`

**Fonctionnalités:**
- Formulaire avec validation Formik/Yup
- Calcul automatique des jours ouvrables
- Vérification du solde disponible
- Sélection de demi-journée
- Permissions: `conge:create`, `conge:update`

### DemandeDetailPage.tsx

Page de détail d'une demande avec historique de validation.

**Route:** `/admin/hr/conges/demande/:id`

**Fonctionnalités:**
- Affichage complet de la demande
- Historique de validation (timeline)
- Actions: Approuver, Rejeter, Annuler
- Commentaires de validation
- Permissions: `conge:view`, `conge:approve`

### SoldesPage.tsx

Page listant tous les soldes de congés.

**Route:** `/admin/hr/conges/soldes`

**Fonctionnalités:**
- Liste paginée des soldes
- Filtres: employé, type, année
- Actions: Créer, Modifier, Création en masse
- Export: CSV, Excel
- Permissions: `conge:view`, `conge:manage_soldes`

### SoldeFormPage.tsx

Page de création/modification d'un solde.

**Route:** `/admin/hr/conges/solde/new` ou `/admin/hr/conges/solde/:id/edit`

**Fonctionnalités:**
- Formulaire de solde
- Calcul automatique du solde disponible
- Validation des données
- Permissions: `conge:manage_soldes`

### TypesCongesPage.tsx

Page de gestion des types de congés.

**Route:** `/admin/hr/conges/types`

**Fonctionnalités:**
- Liste des types avec dialog de création/modification
- Actions: Créer, Modifier, Supprimer
- Affichage de la couleur
- Permissions: `conge:manage_types`

### JoursFeriesPage.tsx

Page de gestion des jours fériés.

**Route:** `/admin/hr/conges/jours-feries`

**Fonctionnalités:**
- Liste des jours fériés
- Filtres: pays, année
- Actions: Créer, Modifier, Supprimer, Import en masse
- Permissions: `conge:manage_jours_feries`

### CalendrierPage.tsx

Vue calendrier des congés.

**Route:** `/admin/hr/conges/calendrier`

**Fonctionnalités:**
- Calendrier FullCalendar
- Affichage des congés par couleur de type
- Filtres: service, employé, type
- Vue: mois, semaine, jour
- Permissions: `conge:view`

### StatistiquesPage.tsx

Page de statistiques et rapports.

**Route:** `/admin/hr/conges/statistiques`

**Fonctionnalités:**
- Statistiques globales
- Statistiques par employé
- Statistiques par service
- Graphiques de tendances
- Export de rapports (PDF, Excel)
- Permissions: `conge:view_stats`


## Hooks Personnalisés

### useRBAC

Hook pour vérifier les permissions RBAC.

```typescript
import { useRBAC } from '@/hooks/useRBAC';

function MyComponent() {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRBAC();
  
  const canView = hasPermission('conge:view');
  const canApprove = hasPermission('conge:approve');
  
  return (
    <>
      {canView && <ViewButton />}
      {canApprove && <ApproveButton />}
    </>
  );
}
```

**Permissions du module congés:**
- `conge:view`: Voir les congés
- `conge:create`: Créer une demande
- `conge:update`: Modifier une demande
- `conge:delete`: Supprimer une demande
- `conge:approve`: Valider/rejeter une demande
- `conge:manage_soldes`: Gérer les soldes
- `conge:manage_types`: Gérer les types de congés
- `conge:manage_jours_feries`: Gérer les jours fériés
- `conge:view_stats`: Voir les statistiques
- `conge:export`: Exporter les données

### useCongeFilters

Hook personnalisé pour gérer les filtres de demandes.

```typescript
import { useCongeFilters } from '@/hooks/useCongeFilters';

function CongesPage() {
  const {
    filters,
    setFilter,
    clearFilters,
    applyFilters
  } = useCongeFilters();
  
  return (
    <FilterPanel
      filters={filters}
      onFilterChange={setFilter}
      onClear={clearFilters}
      onApply={applyFilters}
    />
  );
}
```

### useSoldeCalculation

Hook pour calculer les soldes disponibles.

```typescript
import { useSoldeCalculation } from '@/hooks/useSoldeCalculation';

function SoldeDisplay({ solde }: { solde: SoldeConge }) {
  const { joursDisponibles, pourcentageUtilise } = useSoldeCalculation(solde);
  
  return (
    <div>
      <p>Disponible: {joursDisponibles} jours</p>
      <ProgressBar value={pourcentageUtilise} />
    </div>
  );
}
```


## Types TypeScript

### Types Principaux

#### TypeConge

```typescript
interface TypeConge {
  id: number;
  nom: string;
  code: string;
  nb_jours_max_par_an: number;
  couleur: string;
  report_autorise: boolean;
  niveaux_validation: number;
  created_at: string;
  updated_at: string;
}
```

#### DemandeConge

```typescript
interface DemandeConge {
  id: number;
  employe_id: number;
  employe?: Employe;
  type_conge_id: number;
  type_conge?: TypeConge;
  date_debut: string;
  date_fin: string;
  nb_jours_ouvrables: number;
  demi_journee: boolean;
  periode_demi_journee?: 'AM' | 'PM';
  motif?: string;
  statut: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  niveau_validation_actuel: number;
  date_soumission: string;
  date_validation_finale?: string;
  created_at: string;
  updated_at: string;
}
```

#### SoldeConge

```typescript
interface SoldeConge {
  id: number;
  employe_id: number;
  employe?: Employe;
  type_conge_id: number;
  type_conge?: TypeConge;
  annee: number;
  jours_acquis: number;
  jours_reportes: number;
  jours_utilises: number;
  jours_disponibles: number;
  created_at: string;
  updated_at: string;
}
```

#### HistoriqueConge

```typescript
interface HistoriqueConge {
  id: number;
  demande_conge_id: number;
  demande_conge?: DemandeConge;
  validateur_id: number;
  validateur?: User;
  action: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  niveau_validation: number;
  commentaire?: string;
  date_action: string;
  created_at: string;
}
```

#### JourFerie

```typescript
interface JourFerie {
  id: number;
  date: string;
  nom: string;
  pays: string;
  recurrent: boolean;
  created_at: string;
  updated_at: string;
}
```

### Types de Filtres

```typescript
interface DemandeFilters {
  search?: string;
  employe_id?: number;
  type_conge_id?: number;
  statut?: string;
  date_debut_min?: string;
  date_debut_max?: string;
  date_fin_min?: string;
  date_fin_max?: string;
  niveau_validation?: number;
  ordering?: string;
  expand?: string;
  page?: number;
  limit?: number;
  no_pagination?: boolean;
}

interface SoldeFilters {
  employe_id?: number;
  type_conge_id?: number;
  annee?: number;
  jours_disponibles_min?: number;
  ordering?: string;
  expand?: string;
  page?: number;
  limit?: number;
  no_pagination?: boolean;
}
```

### Types de Statistiques

```typescript
interface CongeStats {
  total_demandes: number;
  demandes_approuvees: number;
  demandes_en_attente: number;
  demandes_rejetees: number;
  taux_approbation: number;
}

interface EmployeStats {
  employe_id: number;
  jours_pris: number;
  soldes: SoldeConge[];
  demandes_en_cours: number;
}

interface ServiceStats {
  service_id: number;
  taux_absence: number;
  jours_moyens_par_employe: number;
  employes_en_conge: number;
}
```


## Audit et Traçabilité

### Intégration de l'Audit

Le module congés utilise le système d'audit centralisé pour enregistrer toutes les opérations.

#### Événements Audités

**Opérations CRUD:**
- CREATE: Création d'entité (type, demande, solde, jour férié)
- UPDATE: Modification d'entité
- DELETE: Suppression d'entité
- VIEW: Consultation d'entité

**Opérations Métier:**
- APPROVE: Validation de demande
- REJECT: Rejet de demande
- CANCEL: Annulation de demande
- BULK_OPERATION: Opération en masse (création soldes, import jours fériés)
- EXPORT: Export de données

#### Structure d'un Log d'Audit

```typescript
interface AuditLog {
  id: number;
  user_id: number;
  action: AuditAction;
  resource_type: string;      // Ex: "DemandeConge", "SoldeConge"
  resource_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  timestamp: string;
}
```

#### Utilisation du Service Audité

```typescript
import { 
  auditedDemandeCongeService 
} from '@/services/auditedCongeService';

// Toutes les opérations sont automatiquement auditées
async function createDemande(data: CreateDemandeCongeRequest) {
  // L'audit est enregistré automatiquement
  const demande = await auditedDemandeCongeService.create(data);
  return demande;
}

async function approveDemande(id: number, commentaire?: string) {
  // L'audit enregistre l'action APPROVE avec anciennes/nouvelles valeurs
  const demande = await auditedDemandeCongeService.approve(id, commentaire);
  return demande;
}
```

#### Consultation des Logs d'Audit

Les logs d'audit sont consultables via:
- Page d'administration: `/admin/administration/audit`
- API: `/api/audit-logs`

**Filtres disponibles:**
- Par utilisateur
- Par type de ressource (DemandeConge, SoldeConge, etc.)
- Par action (CREATE, UPDATE, APPROVE, etc.)
- Par période
- Par ID de ressource

### Historique de Validation

En plus de l'audit système, le module maintient un historique spécifique des validations:

```typescript
// Récupérer l'historique d'une demande
const historique = await historiqueCongeService.getByDemande(demandeId);

// Afficher la timeline de validation
<WorkflowTimeline 
  historique={historique.results} 
  niveauxTotal={demande.type_conge.niveaux_validation}
/>
```


## Intégration RBAC

### Système de Permissions

Le module congés utilise le système RBAC (Role-Based Access Control) pour contrôler l'accès aux fonctionnalités.

#### Permissions Disponibles

```typescript
// Permissions de base
'conge:view'                  // Voir les congés
'conge:create'                // Créer une demande
'conge:update'                // Modifier une demande
'conge:delete'                // Supprimer une demande

// Permissions de validation
'conge:approve'               // Valider/rejeter une demande
'conge:approve_all'           // Valider toutes les demandes (RH)

// Permissions de gestion
'conge:manage_soldes'         // Gérer les soldes
'conge:manage_types'          // Gérer les types de congés
'conge:manage_jours_feries'   // Gérer les jours fériés

// Permissions de consultation
'conge:view_stats'            // Voir les statistiques
'conge:view_all'              // Voir tous les congés (RH)
'conge:view_team'             // Voir les congés de l'équipe (Manager)

// Permissions d'export
'conge:export'                // Exporter les données
```

#### Utilisation dans les Composants

```typescript
import { useRBAC } from '@/hooks/useRBAC';

function CongesPage() {
  const { hasPermission } = useRBAC();
  
  const canCreate = hasPermission('conge:create');
  const canApprove = hasPermission('conge:approve');
  const canManageSoldes = hasPermission('conge:manage_soldes');
  
  return (
    <div>
      {canCreate && (
        <Button 
          label="Nouvelle Demande" 
          onClick={handleCreate}
        />
      )}
      
      {canApprove && (
        <Button 
          label="Approuver" 
          onClick={handleApprove}
        />
      )}
      
      {canManageSoldes && (
        <Button 
          label="Gérer Soldes" 
          onClick={handleManageSoldes}
        />
      )}
    </div>
  );
}
```

#### Vérification Côté Backend

Le backend vérifie également les permissions avant chaque opération:

```python
# Backend (rhBackFast)
@require_permission('conge:approve')
def approve_demande(request, demande_id):
    # Logique de validation
    pass

@require_permission('conge:manage_soldes')
def bulk_create_soldes(request):
    # Logique de création en masse
    pass
```

### Règles Métier RBAC

#### Employé Standard
- Peut créer ses propres demandes
- Peut voir uniquement ses propres demandes
- Peut annuler ses demandes en attente
- Peut consulter ses soldes

#### Responsable (Manager)
- Toutes les permissions d'un employé
- Peut voir les demandes de son équipe
- Peut valider/rejeter les demandes de son équipe
- Peut consulter les statistiques de son équipe
- Peut déléguer ses validations

#### RH (Human Resources)
- Toutes les permissions d'un responsable
- Peut voir toutes les demandes
- Peut gérer les types de congés
- Peut gérer les soldes de tous les employés
- Peut gérer les jours fériés
- Peut créer des soldes en masse
- Peut consulter toutes les statistiques
- Peut exporter toutes les données

#### Administrateur
- Toutes les permissions
- Peut gérer les rôles et permissions
- Peut consulter les logs d'audit

### Filtrage Automatique par Rôle

Le système applique automatiquement des filtres selon le rôle:

```typescript
// Pour un employé: filtre automatique sur employe_id
const demandes = await demandeCongeService.getWithFilters({
  // employe_id est ajouté automatiquement par le backend
});

// Pour un responsable: filtre automatique sur son équipe
const demandes = await demandeCongeService.getWithFilters({
  // service_id est ajouté automatiquement par le backend
});

// Pour RH: aucun filtre automatique, accès à tout
const demandes = await demandeCongeService.getWithFilters({
  // Peut filtrer manuellement selon les besoins
});
```


## Utilitaires

### congeExportUtils.ts

Utilitaires pour l'export de données en différents formats.

```typescript
import { 
  exportDemandes, 
  exportSoldes 
} from '@/utils/congeExportUtils';

// Export des demandes
exportDemandes(
  demandes,
  'csv',  // 'csv' | 'excel' | 'pdf'
  { includeHeaders: true, title: 'Rapport des congés' }
);

// Export des soldes
exportSoldes(
  soldes,
  'excel',
  { includeHeaders: true, title: 'Soldes de congés 2024' }
);
```

**Formats supportés:**
- CSV: Format texte pour Excel/Google Sheets
- Excel: Fichier .xlsx avec formatage
- PDF: Document imprimable avec jsPDF

### joursFeriesUtils.ts

Utilitaires pour les calculs de jours fériés et jours ouvrables.

```typescript
import { 
  calculateJoursOuvrables,
  isJourFerie,
  getJoursFeriesBetween
} from '@/utils/joursFeriesUtils';

// Calculer les jours ouvrables entre deux dates
const nbJours = calculateJoursOuvrables(
  new Date('2024-01-01'),
  new Date('2024-01-15'),
  joursFeries,
  false  // demi_journee
);

// Vérifier si une date est un jour férié
const isFerie = isJourFerie(
  new Date('2024-12-25'),
  joursFeries
);

// Obtenir tous les jours fériés dans une période
const feries = getJoursFeriesBetween(
  new Date('2024-01-01'),
  new Date('2024-12-31'),
  joursFeries
);
```

### formatters.ts

Utilitaires de formatage.

```typescript
import { 
  formatDate,
  formatDateTime,
  formatNumber
} from '@/utils/formatters';

// Formater une date
const dateStr = formatDate(new Date());  // "01/01/2024"

// Formater une date avec heure
const dateTimeStr = formatDateTime(new Date());  // "01/01/2024 14:30"

// Formater un nombre
const numStr = formatNumber(1234.56);  // "1 234,56"
```

## Patterns de Développement

### Pattern Dialog vs Page

**Règle:** Utiliser Dialog pour ≤4 colonnes, Page pour >4 colonnes

```typescript
// Dialog (≤4 colonnes)
// TypeConge: nom, code, nb_jours_max, couleur
<TypeCongeDialog 
  visible={visible}
  onHide={onHide}
  typeConge={typeConge}
  onSave={onSave}
/>

// Page (>4 colonnes)
// DemandeConge: employe, type, dates, motif, statut, etc.
<DemandeFormPage />
```

### Pattern de Pagination

```typescript
// Utiliser TablePagination pour les listes
<DataTable
  value={demandes}
  paginator
  rows={10}
  totalRecords={total}
  lazy
  onPage={handlePageChange}
/>

// Utiliser no_pagination pour les dropdowns
const { data: typesConges } = useQuery({
  queryKey: ['types-conges'],
  queryFn: () => typeCongeService.getWithFilters({ no_pagination: true })
});
```

### Pattern de Filtrage

```typescript
// Filtres avec expansion des relations
const filters: DemandeFilters = {
  employe_id: 123,
  statut: 'PENDING',
  expand: 'employe,type_conge',  // Évite les requêtes N+1
  ordering: '-date_debut',
  page: 1,
  limit: 10
};

const { data } = useQuery({
  queryKey: ['demandes', filters],
  queryFn: () => demandeCongeService.getWithFilters(filters)
});
```

### Pattern de Mutation avec Invalidation

```typescript
const mutation = useMutation({
  mutationFn: (data: CreateDemandeCongeRequest) => 
    auditedDemandeCongeService.create(data),
  onSuccess: () => {
    // Invalider les queries pour rafraîchir les données
    queryClient.invalidateQueries({ queryKey: ['demandes'] });
    queryClient.invalidateQueries({ queryKey: ['soldes'] });
    toast.success('Demande créée avec succès');
  },
  onError: (error) => {
    toast.error('Erreur lors de la création');
  }
});
```

## Tests

### Tests Unitaires

```typescript
// tests/services/congeAppService.test.ts
describe('demandeCongeService', () => {
  it('should create a demande', async () => {
    const data = {
      employe_id: 1,
      type_conge_id: 1,
      date_debut: '2024-01-01',
      date_fin: '2024-01-05'
    };
    
    const demande = await demandeCongeService.create(data);
    expect(demande.id).toBeDefined();
    expect(demande.statut).toBe('PENDING');
  });
});
```

### Tests d'Intégration

```typescript
// tests/integration/conge-workflow.test.ts
describe('Conge Workflow', () => {
  it('should complete full approval workflow', async () => {
    // 1. Create demande
    const demande = await createDemande();
    
    // 2. Approve level 1
    await approveDemande(demande.id);
    
    // 3. Approve level 2
    await approveDemande(demande.id);
    
    // 4. Verify final status
    const updated = await getDemande(demande.id);
    expect(updated.statut).toBe('APPROVED');
  });
});
```

## Déploiement

### Variables d'Environnement

```bash
# Backend API URL
VITE_API_BASE_URL=https://api.example.com

# Feature flags
VITE_ENABLE_CONGE_MODULE=true
VITE_ENABLE_CONGE_EXPORT=true
VITE_ENABLE_CONGE_STATS=true
```

### Build de Production

```bash
# Build frontend
npm run build

# Les fichiers sont générés dans dist/
# Déployer sur serveur web (Nginx, Apache, etc.)
```

### Configuration Nginx

```nginx
location /admin/hr/conges {
  try_files $uri $uri/ /index.html;
}

location /api/conge {
  proxy_pass http://backend:8000;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
}
```

## Maintenance

### Logs et Monitoring

- Logs d'audit: Consultables via `/admin/administration/audit`
- Logs d'erreurs: Console navigateur et logs serveur
- Métriques: Nombre de demandes, taux d'approbation, temps de validation

### Sauvegarde

- Base de données: Sauvegarde quotidienne automatique
- Logs d'audit: Rétention de 1 an minimum
- Documents exportés: Archivage selon politique de l'entreprise

### Mises à Jour

1. Tester en environnement de développement
2. Déployer en environnement de staging
3. Valider avec les utilisateurs
4. Déployer en production
5. Surveiller les logs et métriques

## Support et Contact

Pour toute question technique:
- Documentation: `/docs/conges/`
- Issues GitHub: https://github.com/votre-org/hr-management/issues
- Email: dev-team@votre-entreprise.com
