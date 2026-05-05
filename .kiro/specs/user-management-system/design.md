# Document de Conception - Système de Gestion des Utilisateurs RH

## Vue d'Ensemble

Le système de gestion des utilisateurs RH est une application web moderne construite avec React/TypeScript en frontend et une API REST en backend. L'architecture suit les principes de séparation des responsabilités avec une interface utilisateur réactive, une couche de services API structurée, et un système de gestion d'état centralisé.

L'application utilise PrimeReact pour les composants UI, React Query pour la gestion des données asynchrones, et Redux pour l'état global. Le système implémente un contrôle d'accès basé sur les rôles (RBAC) complet avec audit et traçabilité.

## Architecture

### Architecture Globale

```mermaid
graph TB
    subgraph "Frontend (React/TypeScript)"
        UI[Interface Utilisateur]
        State[Gestion d'État Redux]
        Query[React Query Cache]
        Services[Services API]
    end
    
    subgraph "Backend API"
        Auth[Authentification JWT]
        RBAC[Système RBAC]
        Business[Logique Métier]
        Audit[Système d'Audit]
    end
    
    subgraph "Base de Données"
        Users[Utilisateurs]
        Employees[Employés]
        Contracts[Contrats]
        Documents[Documents]
        Permissions[Permissions]
        Logs[Logs d'Audit]
    end
    
    UI --> State
    UI --> Query
    Query --> Services
    Services --> Auth
    Auth --> RBAC
    RBAC --> Business
    Business --> Audit
    Audit --> Logs
    Business --> Users
    Business --> Employees
    Business --> Contracts
    Business --> Documents
    Business --> Permissions
```

### Patterns de Développement

#### Pattern Dialog vs Page

**Règle de décision basée sur la complexité** :

```typescript
// Critère de décision
const shouldUseDialog = (entityColumns: number) => entityColumns <= 4;
const shouldUsePage = (entityColumns: number) => entityColumns > 4;

// Exemples d'implémentation
interface UIPatternDecision {
  entity: string;
  columns: number;
  pattern: 'Dialog' | 'Page';
  reasoning: string;
}

const uiDecisions: UIPatternDecision[] = [
  {
    entity: 'Service',
    columns: 3, // code, titre, description
    pattern: 'Dialog',
    reasoning: 'Entité simple, formulaire compact'
  },
  {
    entity: 'Employe',
    columns: 8, // matricule, nom, email, téléphone, poste, date_embauche, statut, actions
    pattern: 'Page',
    reasoning: 'Entité complexe, formulaire multi-sections'
  }
];
```

#### Structure des Dialogs

```typescript
// Template pour entités simples (≤ 4 colonnes)
const EntityDialog: React.FC<EntityDialogProps> = ({
  visible,
  onHide,
  entity,
  onSave
}) => {
  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={entity ? `Modifier ${entityName}` : `Nouveau ${entityName}`}
      style={{ width: '450px' }}
      modal
    >
      <Formik
        initialValues={getInitialValues(entity)}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        <Form className="space-y-4">
          {/* 3-4 champs maximum */}
          <FormField name="field1" />
          <FormField name="field2" />
          <FormField name="field3" />
          <FormField name="field4" />
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" label="Annuler" severity="secondary" onClick={onHide} />
            <Button type="submit" label={entity ? 'Modifier' : 'Créer'} />
          </div>
        </Form>
      </Formik>
    </Dialog>
  );
};
```

#### Structure des Pages

```typescript
// Template pour entités complexes (> 4 colonnes)
const EntityFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  return (
    <div className="p-4 space-y-4">
      {/* Header avec navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h1>{isEdit ? `Modifier ${entityName}` : `Nouveau ${entityName}`}</h1>
          <p>Description de l'action</p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate(backPath)}
        />
      </div>

      {/* Formulaire complexe avec sections */}
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        <Form>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Section 1">
              {/* Groupe de champs logiques */}
            </Card>
            <Card title="Section 2">
              {/* Groupe de champs logiques */}
            </Card>
          </div>
          
          {/* Section pleine largeur si nécessaire */}
          <Card title="Section 3" className="lg:col-span-2">
            {/* Champs complexes */}
          </Card>

          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
            <Button type="button" label="Annuler" severity="secondary" onClick={() => navigate(backPath)} />
            <Button type="submit" label={isEdit ? 'Modifier' : 'Créer'} />
          </div>
        </Form>
      </Formik>
    </div>
  );
};
```

### Architecture Frontend

Le frontend suit une architecture en couches avec séparation claire des responsabilités :

- **Couche Présentation** : Composants React avec PrimeReact
- **Couche État** : Redux pour l'état global, React Query pour le cache des données
- **Couche Services** : Services API typés avec gestion d'erreurs
- **Couche Utilitaires** : Hooks personnalisés, helpers, validations

### Patterns Architecturaux

- **Container/Presentational Pattern** : Séparation logique métier / présentation
- **Custom Hooks Pattern** : Encapsulation de la logique réutilisable
- **Service Layer Pattern** : Abstraction des appels API
- **Observer Pattern** : React Query pour la synchronisation des données

## Règles d'Interface Utilisateur

### Règle d'Emplacement des Pages

**Règle fondamentale pour l'organisation des pages** :

Toute création de nouvelles pages pour la gestion HR doit être ajoutée dans `src/pages/admin/` en suivant la structure hiérarchique existante et en utilisant la même logique et structure que les pages existantes.

#### Structure d'Organisation Obligatoire

```
src/pages/admin/
├── page.tsx                          # Page d'accueil admin avec modules
├── profil/
│   └── page.tsx                      # Profil utilisateur
├── hr/                               # Module Ressources Humaines
│   ├── layout.tsx                    # Layout avec sidebar HR
│   ├── dashboard/
│   │   └── HRDashboard.tsx
│   ├── employees/
│   │   ├── EmployeesPage.tsx         # Liste (> 4 colonnes)
│   │   ├── EmployeeFormPage.tsx      # Formulaire (Page)
│   │   └── EmployeeDetailPage.tsx    # Détail (Page)
│   ├── contracts/
│   │   ├── ContractsPage.tsx         # Liste (> 4 colonnes)
│   │   ├── ContractFormPage.tsx      # Formulaire (Page)
│   │   └── ContractDetailPage.tsx    # Détail (Page)
│   ├── documents/
│   │   ├── DocumentsPage.tsx         # Liste (> 4 colonnes)
│   │   ├── DocumentUploadPage.tsx    # Upload (Page)
│   │   └── DocumentDetailPage.tsx    # Détail (Page)
│   └── reports/
│       ├── ReportsPage.tsx           # Liste des rapports
│       ├── ReportBuilderPage.tsx     # Constructeur (Page)
│       └── SalaryReportsPage.tsx     # Rapports salaires
└── administration/                   # Module Administration
    ├── layout.tsx                    # Layout avec sidebar Admin
    ├── config/
    │   ├── ServicesPage.tsx          # Liste (≤ 4 colonnes)
    │   └── PostesPage.tsx            # Liste (≤ 4 colonnes)
    ├── users/
    │   ├── UsersPage.tsx             # Liste (> 4 colonnes)
    │   └── UserFormPage.tsx          # Formulaire (Page)
    ├── rbac/
    │   ├── GroupsPage.tsx            # Liste (≤ 4 colonnes)
    │   ├── PermissionsPage.tsx       # Liste (≤ 4 colonnes)
    │   └── UserGroupAssignmentPage.tsx # Attribution (Page)
    └── audit/
        ├── AuditLogsPage.tsx         # Liste (> 4 colonnes)
        └── AuditExportPage.tsx       # Export (Page)
```

#### Patterns de Structure Obligatoires

**1. Layouts avec Sidebar** :
Chaque module principal doit avoir un `layout.tsx` avec sidebar contextuel :

```typescript
// src/pages/admin/hr/layout.tsx
export default function HRLayout() {
  const { t } = useTranslation();
  const { collapsed } = useSidebar();

  const menu = {
    title: t('hr.human_resources'),
    iconName: 'BsPeople',
    items: [
      { label: t('hr.dashboard'), path: '/hr/dashboard/', iconName: 'BsSpeedometer2' },
      { label: t('hr.employees_list'), path: '/hr/employees/', iconName: 'BsPeople' },
      // ... autres items
    ],
  };

  return (
    <div className="flex overflow-hidden h-full">
      {collapsed && <SidebarItems menu={menu} />}
      <div className="relative flex flex-col flex-1 overflow-hidden">
        <SidebarItemsMob menu={menu} />
        <main className="overflow-y-auto overflow-x-hidden h-[calc(100vh-9rem)] lg:h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

**2. Pages de Liste** :
Structure standardisée pour toutes les pages de liste :

```typescript
// Template obligatoire pour les pages de liste
const EntityListPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // État des filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<any>(null);
  
  // Hooks de données
  const { entities, isLoading, deleteEntity, isDeleting } = useEntities();

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header obligatoire */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('entity.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('entity.description')}</p>
        </div>
        <Button
          label={t('entity.new_entity')}
          icon="pi pi-plus"
          onClick={() => navigate('create')}
        />
      </div>

      {/* Filtres obligatoires */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          <div>
            <IconField iconPosition="left" className="w-full md:w-auto">
              <InputIcon className="pi pi-search" />
              <InputText
                placeholder="Rechercher"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          {/* Autres filtres selon l'entité */}
          <div className="flex items-end gap-2">
            <Button
              outlined
              label={t('actions.clear')}
              icon="pi pi-times"
              severity="secondary"
              onClick={clearFilters}
            />
          </div>
        </div>
      </div>

      {/* Cartes de statistiques (optionnel) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Statistiques contextuelles */}
      </div>

      {/* Table obligatoire */}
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
    </div>
  );
};
```

**3. Pages de Formulaire** :
Structure standardisée pour les formulaires complexes :

```typescript
// Template obligatoire pour les pages de formulaire
const EntityFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEdit = Boolean(id);

  return (
    <div className="p-4 space-y-4">
      {/* Header obligatoire avec navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEdit ? t('entity.edit_title') : t('entity.create_title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEdit ? t('entity.edit_description') : t('entity.create_description')}
          </p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/module/entities')}
        />
      </div>

      {/* Formulaire avec sections */}
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title={t('entity.section1')} className="h-fit">
                {/* Champs de la section 1 */}
              </Card>
              <Card title={t('entity.section2')} className="h-fit">
                {/* Champs de la section 2 */}
              </Card>
            </div>

            {/* Actions obligatoires */}
            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
              <Button
                type="button"
                label={t('actions.cancel')}
                severity="secondary"
                onClick={() => navigate('/module/entities')}
                disabled={isSubmitting}
              />
              <Button
                type="submit"
                label={isEdit ? t('actions.update') : t('actions.create')}
                loading={isSubmitting}
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
```

#### Règles de Nommage Obligatoires

1. **Fichiers** : `PascalCase` avec suffixe descriptif
   - `EntityPage.tsx` pour les listes
   - `EntityFormPage.tsx` pour les formulaires
   - `EntityDetailPage.tsx` pour les détails

2. **Composants** : Même nom que le fichier
   - `const EntityPage: React.FC = () => {}`

3. **Exports** : Export par défaut
   - `export default EntityPage;`

4. **Imports** : Ordre standardisé
   ```typescript
   // 1. React et hooks
   import React, { useState } from 'react';
   
   // 2. Bibliothèques externes
   import { Button } from 'primereact/button';
   import { useNavigate } from 'react-router';
   import { useTranslation } from 'react-i18next';
   
   // 3. Composants internes
   import TablePagination from '@/components/TablePagination';
   
   // 4. Hooks personnalisés
   import { useEntities } from '@/hooks/useUserApp';
   
   // 5. Types et utilitaires
   import { Entity } from '@/types/user_app';
   import { formatDate } from '@/utils/formatters';
   ```

### Règle de Complexité des Formulaires

**Règle fondamentale pour la création des interfaces CRUD** :

- **Tables avec ≤ 4 colonnes** : Utiliser des **Dialogs** pour les opérations Create, Update, Delete (CUD)
  - Interface compacte dans une modal/dialog
  - Formulaire simple et rapide
  - Idéal pour les entités simples (Services, Postes, Groupes RBAC, etc.)

- **Tables avec > 4 colonnes** : Utiliser des **Pages dédiées** pour les opérations CRUD
  - Pages complètes avec navigation
  - Formulaires complexes avec sections multiples
  - Idéal pour les entités complexes (Employés, Contrats, Documents, etc.)

### Exemples d'Application

#### Entités Simples (Dialog) :
- **Services** : code, titre, description → 3 colonnes → Dialog
- **Postes** : code, titre, service, description → 4 colonnes → Dialog
- **Groupes RBAC** : code, nom, description, statut → 4 colonnes → Dialog
- **Permissions** : nom, ressource, action, description → 4 colonnes → Dialog

#### Entités Complexes (Pages) :
- **Employés** : matricule, nom, email, téléphone, poste, date_embauche, statut, actions → 8 colonnes → Pages
- **Contrats** : employé, type, salaire, devise, date_début, date_fin, statut, actions → 8 colonnes → Pages
- **Documents** : titre, employé, type, uploadé_par, date_upload, expiration, actions → 7 colonnes → Pages
- **Utilisateurs** : email, nom, téléphone, employé_lié, statut, rôles, dernière_connexion, actions → 8 colonnes → Pages

### Structure des Dialogs (≤ 4 colonnes)

```typescript
// Exemple : ServiceDialog.tsx
const ServiceDialog: React.FC<{
  visible: boolean;
  onHide: () => void;
  service?: Service;
  onSave: () => void;
}> = ({ visible, onHide, service, onSave }) => {
  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={service ? 'Modifier Service' : 'Nouveau Service'}
      style={{ width: '450px' }}
    >
      <Formik>
        {/* Formulaire simple avec 3-4 champs */}
      </Formik>
    </Dialog>
  );
};
```

### Structure des Pages (> 4 colonnes)

```typescript
// Exemple : EmployeeFormPage.tsx
const EmployeeFormPage: React.FC = () => {
  return (
    <div className="p-4 space-y-4">
      {/* Header avec navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h1>Nouvel Employé</h1>
          <p>Description</p>
        </div>
        <Button onClick={() => navigate('/hr/employees')} />
      </div>

      {/* Formulaire complexe avec sections */}
      <Formik>
        <Form>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Informations Personnelles">
              {/* Champs personnels */}
            </Card>
            <Card title="Informations Professionnelles">
              {/* Champs professionnels */}
            </Card>
          </div>
        </Form>
      </Formik>
    </div>
  );
};
```

## Composants et Interfaces

### Composants Principaux

#### 1. Gestion des Employés

```typescript
interface Employe extends BaseModel {
  prenom: string;
  nom: string;
  postnom?: string;
  date_naissance: string;
  sexe: 'M' | 'F' | 'O';
  statut_matrimonial: 'S' | 'M' | 'D' | 'W';
  nationalite: string;
  banque: string;
  numero_compte: string;
  niveau_etude: string;
  numero_inss: string;
  email_personnel: string;
  email_professionnel?: string;
  telephone_personnel: string;
  telephone_professionnel?: string;
  adresse_ligne1: string;
  adresse_ligne2?: string;
  ville?: string;
  province?: string;
  code_postal?: string;
  pays?: string;
  matricule?: string;
  poste_id?: number;
  responsable_id?: number;
  date_embauche: string;
  statut_emploi: 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
  nombre_enfants: number;
  nom_conjoint?: string;
  biographie?: string;
  nom_contact_urgence: string;
  lien_contact_urgence: string;
  telephone_contact_urgence: string;
  poste?: Poste;
  responsable?: Employe;
  full_name?: string;
}

interface BaseModel {
  id: number;
  created_at: string;
  updated_at: string;
}

interface Service {
  id: number;
  titre: string;
  code: string;
  description?: string;
}

interface Poste {
  id: number;
  titre: string;
  code: string;
  description?: string;
  service_id: number;
  service?: Service;
}
```

**Composants UI** :
- `EmployeeListPage` : Liste paginée avec filtres et recherche
- `EmployeeFormPage` : Formulaire de création/édition
- `EmployeeDetailPage` : Vue détaillée avec onglets
- `EmployeeCard` : Carte résumé employé

#### 2. Gestion des Contrats

```typescript
interface Contrat {
  id: number;
  employe_id: number;
  type_contrat: 'PERMANENT' | 'TEMPORARY' | 'INTERNSHIP' | 'CONSULTANT';
  date_debut: string;
  date_fin?: string;
  type_salaire: 'H' | 'M';
  salaire_base: number;
  devise: string;
  indemnite_logement: number;
  indemnite_deplacement: number;
  prime_fonction: number;
  autre_avantage: number;
  assurance_patronale: number;
  assurance_salariale: number;
  fpc_patronale: number;
  fpc_salariale: number;
  statut: string;
  commentaire?: string;
  employe?: Employe;
}

interface SalaryCalculation {
  salaire_base: number;
  indemnite_logement: number;
  indemnite_deplacement: number;
  indemnite_fonction: number;
  allocation_familiale: number;
  autres_avantages: number;
  salaire_brut: number;
  mfp_patron: number;
  inss_pa_pension: number;
  inss_pa_risque: number;
  mfp_employe: number;
  inss_employe: number;
  base_fpc: number;
  fpc_patron: number;
  fpc_employe: number;
  total_charge_salariale: number;
  base_imposable: number;
  ire: number;
  autres_retenues: number;
  salaire_net: number;
}

interface HistoriqueContrat {
  id: number;
  contrat_id: number;
  date_modification: string;
  ancien_salaire: number;
  nouveau_salaire: number;
  prime_fonction: number;
  indemnites: Record<string, any>;
  cotisations: Record<string, any>;
  allocation_familiale: number;
  autres_avantages: number;
  commentaire?: string;
}
```

**Composants UI** :
- `ContractListPage` : Liste des contrats avec filtres
- `ContractFormPage` : Formulaire avec calculs automatiques
- `SalaryCalculator` : Composant de calcul en temps réel
- `ContractHistoryView` : Historique des versions

#### 3. Gestion des Documents

```typescript
interface Document extends BaseModel {
  employe_id: number;
  document_type: 'CONTRACT' | 'ID' | 'RESUME' | 'CERTIFICATE' | 'PERFORMANCE' | 'DISCIPLINARY' | 'MEDICAL' | 'TRAINING' | 'OTHER';
  titre: string;
  description?: string;
  file: string; // File path/URL
  uploaded_by: string;
  expiry_date?: string;
  employe?: Employe;
}
```

**Composants UI** :
- `DocumentManagerPage` : Interface de gestion des documents
- `DocumentUploader` : Composant d'upload avec drag & drop
- `DocumentViewer` : Prévisualisation des documents
- `ExpirationTracker` : Suivi des échéances

#### 4. Système RBAC

```typescript
interface Group {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user_count?: number;
  permission_count?: number;
}

interface Permission {
  id: number;
  codename: string;
  name: string;
  content_type: number;
  resource: string;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';
  description?: string;
}

interface User {
  id: number;
  email: string;
  phone?: string;
  nom?: string;
  prenom?: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  photo?: string;
  employe_id?: number;
  last_login?: string;
  date_joined: string;
  created_at: string;
  updated_at: string;
  employe?: Employe;
  groups?: Group[];
  permissions?: Permission[];
}

interface UserGroup {
  id: number;
  user: number;
  group: number;
  assigned_by?: number;
  assigned_at: string;
  is_active: boolean;
  group_details?: Group;
  user_details?: User;
}

interface GroupPermission {
  id: number;
  group: number;
  permission: number;
  granted: boolean;
  created_at: string;
  created_by?: number;
  group_details?: Group;
  permission_details?: Permission;
}

interface AuditLog {
  id: number;
  user_id?: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW' | 'EXPORT' | 'BULK_OPERATION';
  type_ressource: string;
  id_ressource?: string;
  anciennes_valeurs?: Record<string, any>;
  nouvelles_valeurs?: Record<string, any>;
  adresse_ip?: string;
  user_agent?: string;
  timestamp: string;
}
```

**Composants UI** :
- `RBACManagementPage` : Interface de gestion RBAC
- `GroupEditor` : Éditeur de groupes et permissions
- `UserGroupAssignment` : Attribution utilisateurs/groupes
- `PermissionMatrix` : Matrice des permissions

### Services API

#### Service Employé

```typescript
class EmployeeService {
  async getEmployees(filters: EmployeeFilters): Promise<ApiResponse<Employe>>;
  async getEmployee(id: number): Promise<Employe>;
  async createEmployee(data: CreateEmployeeRequest): Promise<Employe>;
  async updateEmployee(id: number, data: UpdateEmployeeRequest): Promise<Employe>;
  async deleteEmployee(id: number): Promise<void>;
  async searchEmployees(query: string): Promise<Employe[]>;
}

interface EmployeeFilters {
  search?: string;
  posteId?: number;
  serviceId?: number;
  statut_emploi?: string;
}

interface ApiResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
}
```

#### Service Contrat

```typescript
class ContractService {
  async getContracts(filters: ContractFilters): Promise<ApiResponse<Contrat>>;
  async createContract(data: CreateContractRequest): Promise<Contrat>;
  async updateContract(id: number, data: UpdateContractRequest): Promise<Contrat>;
  async calculateSalary(salaryData: SalaryCalculationRequest): Promise<SalaryCalculation>;
  async getContractHistory(contractId: number): Promise<HistoriqueContrat[]>;
}

interface ContractFilters {
  employeId?: number;
  type_contrat?: string;
  statut?: string;
}
```

#### Service Document

```typescript
class DocumentService {
  async uploadDocument(file: File, metadata: DocumentMetadata): Promise<Document>;
  async getDocuments(employeeId: number): Promise<Document[]>;
  async downloadDocument(documentId: number): Promise<Blob>;
  async deleteDocument(documentId: number): Promise<void>;
  async getExpiringDocuments(days: number): Promise<Document[]>;
}

interface DocumentFilters {
  employeId?: number;
  document_type?: string;
  expiring_soon?: boolean;
}
```

### Hooks Personnalisés

```typescript
// Hook pour la gestion des employés
function useEmployees(filters?: EmployeeFilters) {
  return useQuery(['employees', filters], () => employeeService.getEmployees(filters));
}

// Hook pour les calculs de salaire
function useSalaryCalculation() {
  return useMutation(contractService.calculateSalary);
}

// Hook pour la gestion RBAC
function useUserPermissions(userId: number) {
  return useQuery(['permissions', userId], () => rbacService.getUserPermissions(userId));
}

// Hook pour la gestion des groupes
function useGroups() {
  return useQuery(['groups'], () => rbacService.getGroups());
}

// Hook pour l'audit
function useAuditLogs(filters?: AuditLogFilters) {
  return useQuery(['audit-logs', filters], () => auditService.getAuditLogs(filters));
}
```

## Modèles de Données

### Modèle Hiérarchique Organisationnel

```mermaid
erDiagram
    Service ||--o{ Poste : contains
    Poste ||--o{ Employe : assigned_to
    Employe ||--o{ Contrat : has
    Employe ||--o{ Document : owns
    Employe ||--o| User : linked_to
    User ||--o{ UserGroup : member_of
    Group ||--o{ UserGroup : contains
    Group ||--o{ GroupPermission : has
    Permission ||--o{ GroupPermission : granted_to
    User ||--o{ AuditLog : performs
    Contrat ||--o{ HistoriqueContrat : versioned_by
```

### Modèles de Validation

```typescript
// Validation avec Yup
const employeeValidationSchema = yup.object({
  prenom: yup.string().required().min(2).max(255),
  nom: yup.string().required().min(2).max(255),
  postnom: yup.string().max(255),
  date_naissance: yup.date().required().max(new Date()),
  sexe: yup.string().oneOf(['M', 'F', 'O']).required(),
  statut_matrimonial: yup.string().oneOf(['S', 'M', 'D', 'W']).required(),
  nationalite: yup.string().required().max(100),
  email_personnel: yup.string().email().required(),
  email_professionnel: yup.string().email(),
  telephone_personnel: yup.string().required().matches(/^\+?1?\d{9,15}$/),
  date_embauche: yup.date().required(),
  poste_id: yup.number(),
  statut_emploi: yup.string().oneOf(['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED']).required(),
});

const contractValidationSchema = yup.object({
  type_contrat: yup.string().oneOf(['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT']).required(),
  date_debut: yup.date().required(),
  date_fin: yup.date().when('type_contrat', {
    is: 'TEMPORARY',
    then: yup.date().required().min(yup.ref('date_debut')),
  }),
  salaire_base: yup.number().required().positive(),
  devise: yup.string().required().length(3),
  type_salaire: yup.string().oneOf(['H', 'M']).required(),
});
```

### Calculs Automatiques

#### Calcul de Salaire

```typescript
interface SalaryCalculationEngine {
  calculateNetSalary(contrat: Contrat): SalaryCalculation;
  calculateSocialContributions(salaireBrut: number): Record<string, number>;
  calculateTaxDeductions(baseImposable: number): number;
  calculateAllocationFamiliale(nombreEnfants: number): number;
}

class SalaryCalculator implements SalaryCalculationEngine {
  calculateNetSalary(contrat: Contrat): SalaryCalculation {
    const salaireBase = contrat.salaire_base;
    
    // Calcul des indemnités
    const indemniteLogement = salaireBase * (contrat.indemnite_logement / 100);
    const indemniteDeplacement = salaireBase * (contrat.indemnite_deplacement / 100);
    const indemnitefonction = salaireBase * (contrat.prime_fonction / 100);
    const allocationFamiliale = this.calculateAllocationFamiliale(contrat.employe?.nombre_enfants || 0);
    const autresAvantages = contrat.autre_avantage;
    
    const salaireBrut = salaireBase + indemniteLogement + indemniteDeplacement + 
                       indemnitefonction + allocationFamiliale + autresAvantages;
    
    // Cotisations patronales
    const mfpPatron = (salaireBrut - indemniteLogement) * (contrat.assurance_patronale / 100);
    const inssPaPension = Math.min(salaireBrut * 0.06, 27000);
    const inssPaRisque = Math.min(salaireBrut * 0.06, 2400);
    const fpcPatron = salaireBrut * (contrat.fpc_patronale / 100);
    
    // Cotisations salariales
    const mfpEmploye = (salaireBrut - indemniteLogement) * (contrat.assurance_salariale / 100);
    const inssEmploye = Math.min(salaireBrut * 0.04, 18000);
    const fpcEmploye = salaireBrut * (contrat.fpc_salariale / 100);
    
    const totalChargeSalariale = salaireBrut + inssPaPension + inssPaRisque + mfpPatron + fpcPatron;
    
    const baseImposable = salaireBrut - indemniteLogement - indemniteDeplacement - 
                         indemnitefonction - mfpEmploye - inssEmploye;
    
    const ire = this.calculateTaxDeductions(baseImposable);
    
    const salaireNet = totalChargeSalariale - mfpPatron - inssPaPension - inssPaRisque - 
                      mfpEmploye - inssEmploye - ire - fpcPatron - fpcEmploye;
    
    return {
      salaire_base: salaireBase,
      indemnite_logement: indemniteLogement,
      indemnite_deplacement: indemniteDeplacement,
      indemnite_fonction: indemnitefonction,
      allocation_familiale: allocationFamiliale,
      autres_avantages: autresAvantages,
      salaire_brut: salaireBrut,
      mfp_patron: mfpPatron,
      inss_pa_pension: inssPaPension,
      inss_pa_risque: inssPaRisque,
      mfp_employe: mfpEmploye,
      inss_employe: inssEmploye,
      base_fpc: salaireBrut,
      fpc_patron: fpcPatron,
      fpc_employe: fpcEmploye,
      total_charge_salariale: totalChargeSalariale,
      base_imposable: baseImposable,
      ire: ire,
      autres_retenues: 0,
      salaire_net: salaireNet,
    };
  }
  
  calculateAllocationFamiliale(nombreEnfants: number): number {
    if (nombreEnfants === 0) return 0;
    if (nombreEnfants === 1) return 5000;
    if (nombreEnfants === 2) return 10000;
    if (nombreEnfants === 3) return 15000;
    return 15000 + ((nombreEnfants - 3) * 3000);
  }
  
  calculateTaxDeductions(baseImposable: number): number {
    if (baseImposable <= 150000) return 0;
    if (baseImposable <= 300000) return (baseImposable - 150000) * 0.2;
    return (baseImposable - 300000) * 0.3 + 30000;
  }
}
```

## Correctness Properties

*Une propriété est une caractéristique ou un comportement qui doit être vrai pour toutes les exécutions valides d'un système - essentiellement, une déclaration formelle sur ce que le système devrait faire. Les propriétés servent de pont entre les spécifications lisibles par l'homme et les garanties de correction vérifiables par machine.*

### Propriétés de Gestion des Données

**Propriété 1: Persistance complète des informations employés**
*Pour tout* employé créé avec des informations personnelles, professionnelles et de contact valides, toutes ces informations doivent être correctement stockées et récupérables
**Valide: Exigences 2.1, 2.2, 2.3**

**Propriété 2: Création automatique de compte utilisateur**
*Pour tout* employé créé, un compte utilisateur associé doit être automatiquement créé avec les bonnes informations de liaison
**Valide: Exigences 2.4**

**Propriété 3: Synchronisation employé-utilisateur**
*Pour tout* employé dont le statut est modifié (activé/désactivé), le statut de son compte utilisateur associé doit être synchronisé automatiquement
**Valide: Exigences 2.7**

### Propriétés d'Intégrité Référentielle

**Propriété 4: Contraintes d'intégrité hiérarchique**
*Pour toute* tentative de suppression d'un service ou poste, la suppression doit être empêchée s'il existe des entités dépendantes actives (postes pour un service, employés pour un poste)
**Valide: Exigences 1.3, 1.4**

**Propriété 5: Association correcte des entités**
*Pour tout* poste créé, il doit être correctement associé à un service existant, et pour tout document uploadé, il doit être correctement associé à un employé existant avec le bon type
**Valide: Exigences 1.2, 4.1**

### Propriétés de Calculs Automatiques

**Propriété 6: Calculs de salaire cohérents**
*Pour tout* contrat avec informations salariales, les composants de salaire, cotisations sociales et fiscales doivent être calculés automatiquement selon les règles définies, et recalculés lors de toute modification
**Valide: Exigences 3.2, 3.3, 3.4**

**Propriété 7: Statistiques exactes du tableau de bord**
*Pour toute* requête de statistiques (employés par service, répartition par type de contrat), les données retournées doivent correspondre exactement aux données réelles en base
**Valide: Exigences 6.1, 6.2**

### Propriétés de Recherche et Filtrage

**Propriété 8: Recherche précise**
*Pour toute* recherche ou filtrage (employés, logs d'audit, documents), les résultats retournés doivent correspondre exactement aux critères spécifiés
**Valide: Exigences 2.6, 7.3**

**Propriété 9: Documents à expiration**
*Pour toute* requête de documents arrivant à expiration dans une période donnée, seuls les documents dont la date d'expiration tombe dans cette période doivent être retournés
**Valide: Exigences 6.3**

### Propriétés d'Audit et Traçabilité

**Propriété 10: Audit complet des actions**
*Pour toute* action de création, modification ou suppression, un log d'audit complet doit être enregistré avec utilisateur, action, ressource, horodatage et détails
**Valide: Exigences 2.5, 5.6, 7.1, 7.2**

**Propriété 11: Conservation de l'historique**
*Pour toute* modification de contrat ou remplacement de document, l'historique des versions précédentes doit être conservé et accessible
**Valide: Exigences 3.5, 4.5**

**Propriété 12: Audit des accès aux documents**
*Pour tout* téléchargement de document, un log d'audit de l'accès doit être enregistré avec l'utilisateur et l'horodatage
**Valide: Exigences 4.6**

### Propriétés RBAC et Sécurité

**Propriété 13: Héritage des permissions**
*Pour tout* utilisateur assigné à un groupe RBAC, il doit automatiquement hériter de toutes les permissions du groupe
**Valide: Exigences 5.2**

**Propriété 14: Contrôle d'accès effectif**
*Pour toute* tentative d'accès à une ressource, l'autorisation doit être basée sur les permissions effectives de l'utilisateur
**Valide: Exigences 5.3**

**Propriété 15: Propagation immédiate des permissions**
*Pour toute* modification des permissions d'un groupe, les changements doivent être immédiatement appliqués à tous les utilisateurs du groupe
**Valide: Exigences 5.4**

**Propriété 16: Permissions effectives correctes**
*Pour tout* utilisateur, les permissions effectives calculées doivent correspondre exactement à l'union de toutes les permissions de ses groupes
**Valide: Exigences 5.5**

### Propriétés d'Authentification

**Propriété 17: Authentification JWT valide**
*Pour toute* connexion réussie, un token JWT valide et sécurisé doit être généré
**Valide: Exigences 9.1**

**Propriété 18: Gestion des sessions expirées**
*Pour toute* session expirée, l'utilisateur doit être automatiquement redirigé vers la page de connexion
**Valide: Exigences 9.2**

**Propriété 19: Chiffrement des données sensibles**
*Pour toute* donnée sensible stockée, elle doit être chiffrée selon les standards de sécurité
**Valide: Exigences 9.4**

**Propriété 20: Protection contre la force brute**
*Pour toute* série de tentatives de connexion échouées, une protection contre les attaques par force brute doit être activée
**Valide: Exigences 9.5**

**Propriété 21: Invalidation sécurisée des sessions**
*Pour toute* déconnexion, la session doit être complètement invalidée
**Valide: Exigences 9.6**

### Propriétés de Performance et Fonctionnalités

**Propriété 22: Pagination efficace**
*Pour toute* liste d'employés affichée, la pagination doit limiter le nombre d'éléments retournés selon les paramètres spécifiés
**Valide: Exigences 10.1**

**Propriété 23: Cohérence du cache**
*Pour toute* donnée mise en cache, elle doit rester cohérente avec les données source
**Valide: Exigences 10.3**

**Propriété 24: Support d'upload de fichiers**
*Pour tout* fichier uploadé de taille valide (≤ 10 MB), l'upload doit réussir et le fichier être correctement stocké
**Valide: Exigences 10.4**

### Propriétés de Reporting et Export

**Propriété 25: Génération de rapports précis**
*Pour tout* rapport généré avec des critères spécifiques (période, service), les données doivent correspondre exactement aux critères demandés
**Valide: Exigences 3.6, 6.4**

**Propriété 26: Export de données valides**
*Pour tout* export de rapport ou de logs d'audit, les fichiers générés doivent être dans le format demandé (PDF, Excel) et contenir toutes les données requises
**Valide: Exigences 6.6, 7.6**

### Propriétés d'Internationalisation et Personnalisation

**Propriété 27: Support multilingue**
*Pour toute* langue supportée sélectionnée, tous les textes de l'interface doivent être correctement traduits
**Valide: Exigences 8.3**

**Propriété 28: Persistance des préférences utilisateur**
*Pour toute* préférence utilisateur modifiée (thème, langue), elle doit être sauvegardée et appliquée lors des connexions suivantes
**Valide: Exigences 8.6**

### Propriétés de Notification et Suivi

**Propriété 29: Notifications d'expiration**
*Pour tout* document expiré, les administrateurs concernés doivent être notifiés
**Valide: Exigences 4.3**

**Propriété 30: Suivi des échéances**
*Pour tout* document avec date d'expiration, cette date doit être enregistrée et le suivi des échéances doit être fonctionnel
**Valide: Exigences 4.2**

<function_calls>
<invoke name="prework">
<parameter name="featureName">user-management-system

## Gestion des Erreurs

### Stratégie de Gestion d'Erreurs

L'application implémente une stratégie de gestion d'erreurs en couches :

#### 1. Validation Côté Client
- Validation des formulaires avec Yup
- Messages d'erreur contextuels en temps réel
- Prévention de la soumission de données invalides

#### 2. Gestion des Erreurs API
```typescript
class APIErrorHandler {
  static handleError(error: APIError): UserFriendlyError {
    switch (error.status) {
      case 400:
        return new ValidationError(error.details);
      case 401:
        return new AuthenticationError();
      case 403:
        return new AuthorizationError();
      case 404:
        return new NotFoundError(error.resource);
      case 409:
        return new ConflictError(error.message);
      case 500:
        return new ServerError();
      default:
        return new UnknownError();
    }
  }
}
```

#### 3. Gestion des Erreurs de Calcul
```typescript
class SalaryCalculationError extends Error {
  constructor(
    public readonly employeeId: string,
    public readonly calculationType: string,
    public readonly details: string
  ) {
    super(`Erreur de calcul de salaire pour l'employé ${employeeId}: ${details}`);
  }
}
```

#### 4. Gestion des Erreurs de Permissions
```typescript
class PermissionError extends Error {
  constructor(
    public readonly userId: string,
    public readonly resource: string,
    public readonly action: string
  ) {
    super(`Accès refusé: l'utilisateur ${userId} n'a pas la permission ${action} sur ${resource}`);
  }
}
```

### Patterns de Récupération d'Erreurs

#### Retry Pattern pour les Appels API
```typescript
const useRetryableQuery = <T>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  retryCount = 3
) => {
  return useQuery(queryKey, queryFn, {
    retry: (failureCount, error) => {
      if (error.status === 401 || error.status === 403) {
        return false; // Ne pas retry les erreurs d'auth
      }
      return failureCount < retryCount;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
```

#### Circuit Breaker pour les Services Critiques
```typescript
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime?: Date;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
}
```

## Stratégie de Test

### Approche de Test Dual

L'application utilise une approche de test combinant tests unitaires et tests basés sur les propriétés :

#### Tests Unitaires
- **Focus** : Exemples spécifiques, cas limites, conditions d'erreur
- **Outils** : Jest, React Testing Library
- **Couverture** : Composants UI, services API, utilitaires

#### Tests Basés sur les Propriétés
- **Focus** : Propriétés universelles sur tous les inputs
- **Outils** : fast-check (JavaScript/TypeScript)
- **Configuration** : Minimum 100 itérations par test de propriété
- **Couverture** : Logique métier, calculs, validations

### Configuration des Tests de Propriétés

```typescript
// Configuration fast-check
import fc from 'fast-check';

describe('Employee Management Properties', () => {
  it('should preserve all employee information after creation', () => {
    fc.assert(fc.property(
      employeeArbitrary,
      (employee) => {
        const created = employeeService.create(employee);
        expect(created.personalInfo).toEqual(employee.personalInfo);
        expect(created.professionalInfo).toEqual(employee.professionalInfo);
        expect(created.contactInfo).toEqual(employee.contactInfo);
      }
    ), { numRuns: 100 });
  });
  // Tag: Feature: user-management-system, Property 1: Persistance complète des informations employés
});
```

### Générateurs de Données de Test

```typescript
// Générateurs pour les tests de propriétés
const employeeArbitrary = fc.record({
  personalInfo: fc.record({
    firstName: fc.string({ minLength: 2, maxLength: 50 }),
    lastName: fc.string({ minLength: 2, maxLength: 50 }),
    birthDate: fc.date({ max: new Date() }),
    gender: fc.constantFrom('M', 'F', 'Other'),
  }),
  professionalInfo: fc.record({
    employeeNumber: fc.string().map(s => `EMP${s.padStart(6, '0')}`),
    hireDate: fc.date(),
    positionId: fc.uuid(),
  }),
  contactInfo: fc.record({
    email: fc.emailAddress(),
    phone: fc.string({ minLength: 10, maxLength: 15 }),
  }),
});

const contractArbitrary = fc.record({
  type: fc.constantFrom('PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT'),
  startDate: fc.date(),
  salary: fc.record({
    baseSalary: fc.float({ min: 1000, max: 100000 }),
    currency: fc.constant('EUR'),
  }),
});
```

### Tests d'Intégration

```typescript
describe('Integration Tests', () => {
  it('should create employee with user account', async () => {
    const employee = await employeeService.create(validEmployeeData);
    const user = await userService.getByEmployeeId(employee.id);
    
    expect(user).toBeDefined();
    expect(user.employee.id).toBe(employee.id);
    expect(user.email).toBe(employee.contactInfo.email);
  });
});
```

### Tests de Performance

```typescript
describe('Performance Tests', () => {
  it('should handle large employee lists with pagination', async () => {
    const startTime = performance.now();
    const result = await employeeService.getEmployees({ 
      page: 1, 
      limit: 50 
    });
    const endTime = performance.now();
    
    expect(endTime - startTime).toBeLessThan(2000); // < 2 secondes
    expect(result.data.length).toBeLessThanOrEqual(50);
  });
});
```

### Couverture de Test

- **Tests unitaires** : 80% minimum de couverture de code
- **Tests de propriétés** : Toutes les propriétés de correction implémentées
- **Tests d'intégration** : Points d'intégration critiques couverts
- **Tests E2E** : Parcours utilisateur principaux couverts

### Outils et Configuration

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:properties": "jest --testNamePattern='Property'",
    "test:e2e": "cypress run"
  },
  "jest": {
    "testEnvironment": "jsdom",
    "setupFilesAfterEnv": ["<rootDir>/src/setupTests.ts"],
    "collectCoverageFrom": [
      "src/**/*.{ts,tsx}",
      "!src/**/*.d.ts",
      "!src/index.tsx"
    ],
    "coverageThreshold": {
      "global": {
        "branches": 80,
        "functions": 80,
        "lines": 80,
        "statements": 80
      }
    }
  }
}
```

Cette stratégie de test assure une couverture complète avec :
- **Tests unitaires** pour les cas spécifiques et les cas limites
- **Tests de propriétés** pour la validation universelle des comportements
- **Tests d'intégration** pour les interactions entre composants
- **Tests de performance** pour les exigences non-fonctionnelles
- **Configuration robuste** avec seuils de couverture et outils appropriés

## Création d'Employé Multi-Étapes

### Vue d'Ensemble

La fonctionnalité de création d'employé multi-étapes permet de créer un employé complet avec son contrat et ses documents en suivant un processus guidé en 3 étapes. Toutes les données sont envoyées en un seul payload à la fin du processus.

### Architecture du Processus Multi-Étapes

```mermaid
graph TD
    A[Étape 1: Informations Employé] --> B[Étape 2: Informations Contrat]
    B --> C[Étape 3: Documents]
    C --> D[Récapitulatif]
    D --> E[Envoi Payload Unique]
    E --> F[Création Complète]
    
    subgraph "État Local"
        G[employeeData]
        H[contractData]
        I[documentsCart]
    end
    
    A --> G
    B --> H
    C --> I
    G --> D
    H --> D
    I --> D
```

### Composants et Interfaces

#### Interface de Données Complètes

```typescript
interface CompleteEmployeeCreationPayload {
  employee: {
    // Informations de base employé
    prenom: string;
    nom: string;
    postnom?: string;
    date_naissance: string;
    sexe: 'M' | 'F' | 'O';
    statut_matrimonial: 'S' | 'M' | 'D' | 'W';
    nationalite: string;
    email_personnel: string;
    email_professionnel?: string;
    telephone_personnel: string;
    telephone_professionnel?: string;
    adresse_ligne1: string;
    adresse_ligne2?: string;
    ville?: string;
    province?: string;
    code_postal?: string;
    pays?: string;
    poste_id?: number;
    responsable_id?: number;
    date_embauche: string;
    statut_emploi: 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
    nombre_enfants: number;
    nom_conjoint?: string;
    biographie?: string;
    nom_contact_urgence: string;
    lien_contact_urgence: string;
    telephone_contact_urgence: string;
  };
  contract: {
    // Informations contrat
    type_contrat: 'PERMANENT' | 'TEMPORARY' | 'INTERNSHIP' | 'CONSULTANT';
    date_debut: string;
    date_fin?: string;
    type_salaire: 'H' | 'M';
    salaire_base: number;
    devise: string;
    indemnite_logement: number;
    indemnite_deplacement: number;
    prime_fonction: number;
    autre_avantage: number;
    assurance_patronale: number;
    assurance_salariale: number;
    fpc_patronale: number;
    fpc_salariale: number;
    commentaire?: string;
  };
  documents: DocumentUploadItem[];
}

interface DocumentUploadItem {
  file: File;
  document_type: 'CONTRACT' | 'ID' | 'RESUME' | 'CERTIFICATE' | 'PERFORMANCE' | 'DISCIPLINARY' | 'MEDICAL' | 'TRAINING' | 'OTHER';
  titre: string;
  description?: string;
  expiry_date?: string;
}
```

#### Schémas de Validation Yup

```typescript
// Validation pour l'étape employé
const employeeStepValidationSchema = yup.object({
  prenom: yup.string().required('Prénom requis').min(2).max(255),
  nom: yup.string().required('Nom requis').min(2).max(255),
  postnom: yup.string().max(255),
  date_naissance: yup.date().required('Date de naissance requise').max(new Date()),
  sexe: yup.string().oneOf(['M', 'F', 'O']).required('Sexe requis'),
  statut_matrimonial: yup.string().oneOf(['S', 'M', 'D', 'W']).required(),
  nationalite: yup.string().required('Nationalité requise').max(100),
  email_personnel: yup.string().email('Email invalide').required('Email requis'),
  email_professionnel: yup.string().email('Email invalide'),
  telephone_personnel: yup.string().required('Téléphone requis').matches(/^\+?1?\d{9,15}$/),
  telephone_professionnel: yup.string().matches(/^\+?1?\d{9,15}$/),
  adresse_ligne1: yup.string().required('Adresse requise'),
  adresse_ligne2: yup.string(),
  ville: yup.string(),
  province: yup.string(),
  code_postal: yup.string(),
  pays: yup.string(),
  poste_id: yup.number(),
  responsable_id: yup.number(),
  date_embauche: yup.date().required('Date d\'embauche requise'),
  statut_emploi: yup.string().oneOf(['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED']).required(),
  nombre_enfants: yup.number().min(0).required('Nombre d\'enfants requis'),
  nom_conjoint: yup.string(),
  biographie: yup.string(),
  nom_contact_urgence: yup.string().required('Contact d\'urgence requis'),
  lien_contact_urgence: yup.string().required('Lien contact d\'urgence requis'),
  telephone_contact_urgence: yup.string().required('Téléphone contact d\'urgence requis').matches(/^\+?1?\d{9,15}$/),
});

// Validation pour l'étape contrat
const contractStepValidationSchema = yup.object({
  type_contrat: yup.string().oneOf(['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT']).required('Type de contrat requis'),
  date_debut: yup.date().required('Date de début requise'),
  date_fin: yup.date().when('type_contrat', {
    is: 'TEMPORARY',
    then: yup.date().required('Date de fin requise pour contrat temporaire').min(yup.ref('date_debut')),
  }),
  type_salaire: yup.string().oneOf(['H', 'M']).required('Type de salaire requis'),
  salaire_base: yup.number().required('Salaire de base requis').positive('Salaire doit être positif'),
  devise: yup.string().required('Devise requise').length(3),
  indemnite_logement: yup.number().min(0).required('Indemnité logement requise'),
  indemnite_deplacement: yup.number().min(0).required('Indemnité déplacement requise'),
  prime_fonction: yup.number().min(0).required('Prime fonction requise'),
  autre_avantage: yup.number().min(0).required('Autres avantages requis'),
  assurance_patronale: yup.number().min(0).required('Assurance patronale requise'),
  assurance_salariale: yup.number().min(0).required('Assurance salariale requise'),
  fpc_patronale: yup.number().min(0).required('FPC patronale requise'),
  fpc_salariale: yup.number().min(0).required('FPC salariale requise'),
  commentaire: yup.string(),
});

// Validation pour l'étape documents
const documentValidationSchema = yup.object({
  document_type: yup.string().oneOf(['CONTRACT', 'ID', 'RESUME', 'CERTIFICATE', 'PERFORMANCE', 'DISCIPLINARY', 'MEDICAL', 'TRAINING', 'OTHER']).required('Type de document requis'),
  titre: yup.string().required('Titre requis').min(2).max(255),
  description: yup.string().max(500),
  expiry_date: yup.date().min(new Date(), 'Date d\'expiration doit être future'),
  file: yup.mixed().required('Fichier requis'),
});
```

#### Composant Principal Multi-Étapes avec Formik

```typescript
const EmployeeMultiStepCreationPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Valeurs initiales pour toutes les étapes
  const initialValues = {
    employee: {
      prenom: '',
      nom: '',
      postnom: '',
      date_naissance: '',
      sexe: 'M' as const,
      statut_matrimonial: 'S' as const,
      nationalite: '',
      email_personnel: '',
      email_professionnel: '',
      telephone_personnel: '',
      telephone_professionnel: '',
      adresse_ligne1: '',
      adresse_ligne2: '',
      ville: '',
      province: '',
      code_postal: '',
      pays: '',
      poste_id: undefined,
      responsable_id: undefined,
      date_embauche: '',
      statut_emploi: 'ACTIVE' as const,
      nombre_enfants: 0,
      nom_conjoint: '',
      biographie: '',
      nom_contact_urgence: '',
      lien_contact_urgence: '',
      telephone_contact_urgence: '',
    },
    contract: {
      type_contrat: 'PERMANENT' as const,
      date_debut: '',
      date_fin: '',
      type_salaire: 'M' as const,
      salaire_base: 0,
      devise: 'USD',
      indemnite_logement: 0,
      indemnite_deplacement: 0,
      prime_fonction: 0,
      autre_avantage: 0,
      assurance_patronale: 0,
      assurance_salariale: 0,
      fpc_patronale: 0,
      fpc_salariale: 0,
      commentaire: '',
    },
    documents: [] as DocumentUploadItem[],
  };

  const steps = [
    { 
      number: 1, 
      title: t('employee.step1.title'), 
      description: t('employee.step1.description'),
      icon: 'pi pi-user'
    },
    { 
      number: 2, 
      title: t('employee.step2.title'), 
      description: t('employee.step2.description'),
      icon: 'pi pi-file-edit'
    },
    { 
      number: 3, 
      title: t('employee.step3.title'), 
      description: t('employee.step3.description'),
      icon: 'pi pi-upload'
    }
  ];

  const handleFinalSubmit = async (values: typeof initialValues) => {
    const payload: CompleteEmployeeCreationPayload = {
      employee: values.employee,
      contract: values.contract,
      documents: values.documents
    };

    try {
      await employeeService.createCompleteEmployee(payload);
      navigate('/hr/employees');
      // Success notification
    } catch (error) {
      // Error handling
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header avec navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('employee.create_complete_title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('employee.create_complete_description')}
          </p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/employees')}
        />
      </div>

      {/* Indicateur de progression */}
      <StepIndicator steps={steps} currentStep={currentStep} />

      {/* Formik wrapper pour toutes les étapes */}
      <Formik
        initialValues={initialValues}
        onSubmit={handleFinalSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, errors, touched }) => (
          <Form>
            <div className="bg-background rounded-lg shadow-xs p-6 border border-border">
              {currentStep === 1 && (
                <EmployeeInfoStep
                  values={values.employee}
                  setFieldValue={setFieldValue}
                  errors={errors.employee}
                  touched={touched.employee}
                  onNext={() => setCurrentStep(2)}
                  onBack={() => navigate('/hr/employees')}
                />
              )}
              {currentStep === 2 && (
                <ContractInfoStep
                  values={values.contract}
                  setFieldValue={setFieldValue}
                  errors={errors.contract}
                  touched={touched.contract}
                  onNext={() => setCurrentStep(3)}
                  onBack={() => setCurrentStep(1)}
                />
              )}
              {currentStep === 3 && (
                <DocumentsStep
                  values={values.documents}
                  setFieldValue={setFieldValue}
                  employeeData={values.employee}
                  contractData={values.contract}
                  onBack={() => setCurrentStep(2)}
                />
              )}
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
```

#### Composant Indicateur de Progression

```typescript
const StepIndicator: React.FC<{
  steps: StepInfo[];
  currentStep: number;
}> = ({ steps, currentStep }) => {
  return (
    <div className="flex items-center justify-center space-x-8">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`
                w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium
                ${step.number === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : step.number < currentStep
                  ? 'bg-green-500 text-white'
                  : 'bg-muted text-muted-foreground'
                }
              `}
            >
              {step.number < currentStep ? (
                <i className="pi pi-check" />
              ) : (
                <i className={step.icon} />
              )}
            </div>
            <div className="mt-2 text-center">
              <div className="text-sm font-medium">{step.title}</div>
              <div className="text-xs text-muted-foreground">{step.description}</div>
            </div>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`
                w-16 h-0.5 mx-4
                ${step.number < currentStep ? 'bg-green-500' : 'bg-muted'}
              `}
            />
          )}
        </div>
      ))}
    </div>
  );
};
```

#### Étapes avec Formik

```typescript
// Étape 1: Informations Employé
const EmployeeInfoStep: React.FC<{
  values: any;
  setFieldValue: (field: string, value: any) => void;
  errors: any;
  touched: any;
  onNext: () => void;
  onBack: () => void;
}> = ({ values, setFieldValue, errors, touched, onNext, onBack }) => {
  const { t } = useTranslation();
  const { postes, services } = useUserApp();

  const handleNext = async () => {
    try {
      await employeeStepValidationSchema.validate(values, { abortEarly: false });
      onNext();
    } catch (validationErrors) {
      // Afficher les erreurs
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{t('employee.step1.title')}</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('employee.personal_info')} className="h-fit">
          <div className="space-y-4">
            <Field name="employee.prenom">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.first_name')} *
                  </label>
                  <InputText
                    {...field}
                    value={values.prenom}
                    onChange={(e) => setFieldValue('employee.prenom', e.target.value)}
                    className={errors?.prenom && touched?.prenom ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.prenom" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="employee.nom">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.last_name')} *
                  </label>
                  <InputText
                    {...field}
                    value={values.nom}
                    onChange={(e) => setFieldValue('employee.nom', e.target.value)}
                    className={errors?.nom && touched?.nom ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.nom" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="employee.postnom">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.middle_name')}
                  </label>
                  <InputText
                    {...field}
                    value={values.postnom}
                    onChange={(e) => setFieldValue('employee.postnom', e.target.value)}
                  />
                </div>
              )}
            </Field>

            <Field name="employee.date_naissance">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.birth_date')} *
                  </label>
                  <Calendar
                    {...field}
                    value={values.date_naissance ? new Date(values.date_naissance) : null}
                    onChange={(e) => setFieldValue('employee.date_naissance', e.value)}
                    dateFormat="dd/mm/yy"
                    className={errors?.date_naissance && touched?.date_naissance ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.date_naissance" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="employee.sexe">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.gender')} *
                  </label>
                  <Dropdown
                    {...field}
                    value={values.sexe}
                    onChange={(e) => setFieldValue('employee.sexe', e.value)}
                    options={[
                      { label: t('employee.male'), value: 'M' },
                      { label: t('employee.female'), value: 'F' },
                      { label: t('employee.other'), value: 'O' }
                    ]}
                    className={errors?.sexe && touched?.sexe ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.sexe" component="small" className="p-error" />
                </div>
              )}
            </Field>
          </div>
        </Card>

        <Card title={t('employee.contact_info')} className="h-fit">
          <div className="space-y-4">
            <Field name="employee.email_personnel">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.personal_email')} *
                  </label>
                  <InputText
                    {...field}
                    type="email"
                    value={values.email_personnel}
                    onChange={(e) => setFieldValue('employee.email_personnel', e.target.value)}
                    className={errors?.email_personnel && touched?.email_personnel ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.email_personnel" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="employee.telephone_personnel">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.personal_phone')} *
                  </label>
                  <InputText
                    {...field}
                    value={values.telephone_personnel}
                    onChange={(e) => setFieldValue('employee.telephone_personnel', e.target.value)}
                    className={errors?.telephone_personnel && touched?.telephone_personnel ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.telephone_personnel" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="employee.adresse_ligne1">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('employee.address_line1')} *
                  </label>
                  <InputText
                    {...field}
                    value={values.adresse_ligne1}
                    onChange={(e) => setFieldValue('employee.adresse_ligne1', e.target.value)}
                    className={errors?.adresse_ligne1 && touched?.adresse_ligne1 ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="employee.adresse_ligne1" component="small" className="p-error" />
                </div>
              )}
            </Field>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          type="button"
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
        />
        <Button
          type="button"
          label={t('actions.next')}
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={handleNext}
        />
      </div>
    </div>
  );
};

// Étape 2: Informations Contrat
const ContractInfoStep: React.FC<{
  values: any;
  setFieldValue: (field: string, value: any) => void;
  errors: any;
  touched: any;
  onNext: () => void;
  onBack: () => void;
}> = ({ values, setFieldValue, errors, touched, onNext, onBack }) => {
  const { t } = useTranslation();

  const handleNext = async () => {
    try {
      await contractStepValidationSchema.validate(values, { abortEarly: false });
      onNext();
    } catch (validationErrors) {
      // Afficher les erreurs
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{t('employee.step2.title')}</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('contract.basic_info')} className="h-fit">
          <div className="space-y-4">
            <Field name="contract.type_contrat">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('contract.type')} *
                  </label>
                  <Dropdown
                    {...field}
                    value={values.type_contrat}
                    onChange={(e) => setFieldValue('contract.type_contrat', e.value)}
                    options={[
                      { label: t('contract.permanent'), value: 'PERMANENT' },
                      { label: t('contract.temporary'), value: 'TEMPORARY' },
                      { label: t('contract.internship'), value: 'INTERNSHIP' },
                      { label: t('contract.consultant'), value: 'CONSULTANT' }
                    ]}
                    className={errors?.type_contrat && touched?.type_contrat ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="contract.type_contrat" component="small" className="p-error" />
                </div>
              )}
            </Field>

            <Field name="contract.salaire_base">
              {({ field }: any) => (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('contract.base_salary')} *
                  </label>
                  <InputNumber
                    {...field}
                    value={values.salaire_base}
                    onValueChange={(e) => setFieldValue('contract.salaire_base', e.value)}
                    mode="currency"
                    currency="USD"
                    locale="en-US"
                    className={errors?.salaire_base && touched?.salaire_base ? 'p-invalid' : ''}
                  />
                  <ErrorMessage name="contract.salaire_base" component="small" className="p-error" />
                </div>
              )}
            </Field>
          </div>
        </Card>

        <Card title={t('contract.salary_calculation')} className="h-fit">
          <SalaryCalculationPreview contractData={values} />
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          type="button"
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
        />
        <Button
          type="button"
          label={t('actions.next')}
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={handleNext}
        />
      </div>
    </div>
  );
};

```typescript
const DocumentsStep: React.FC<{
  initialData: DocumentUploadItem[];
  employeeData: Partial<Employe>;
  contractData: Partial<Contrat>;
  onComplete: (data: DocumentUploadItem[]) => void;
  onBack: () => void;
}> = ({ initialData, employeeData, contractData, onComplete, onBack }) => {
  const [documentsCart, setDocumentsCart] = useState<DocumentUploadItem[]>(initialData);
  const [showUploader, setShowUploader] = useState(false);

  const addDocumentToCart = (document: DocumentUploadItem) => {
    setDocumentsCart(prev => [...prev, document]);
    setShowUploader(false);
  };

  const removeDocumentFromCart = (index: number) => {
    setDocumentsCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    onComplete(documentsCart);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">{t('employee.step3.title')}</h2>
        <Button
          label={t('employee.add_document')}
          icon="pi pi-plus"
          onClick={() => setShowUploader(true)}
        />
      </div>

      {/* Uploader de documents */}
      {showUploader && (
        <Card title={t('employee.upload_document')} className="mb-4">
          <DocumentUploader
            onUpload={addDocumentToCart}
            onCancel={() => setShowUploader(false)}
          />
        </Card>
      )}

      {/* Liste des documents (Panier) */}
      <Card title={t('employee.documents_cart')} className="min-h-[300px]">
        {documentsCart.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <i className="pi pi-inbox text-4xl mb-4 block" />
            <p>{t('employee.no_documents_added')}</p>
            <p className="text-sm">{t('employee.add_documents_hint')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documentsCart.map((doc, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border border-border rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <i className="pi pi-file text-2xl text-primary" />
                  <div>
                    <div className="font-medium">{doc.titre}</div>
                    <div className="text-sm text-muted-foreground">
                      {doc.document_type} • {doc.file.name}
                    </div>
                    {doc.expiry_date && (
                      <div className="text-xs text-orange-600">
                        {t('employee.expires_on')}: {formatDate(doc.expiry_date)}
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  onClick={() => removeDocumentFromCart(index)}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Récapitulatif */}
      <Card title={t('employee.summary')} className="bg-muted/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-medium mb-2">{t('employee.employee_info')}</h4>
            <p className="text-sm">{employeeData.prenom} {employeeData.nom}</p>
            <p className="text-sm text-muted-foreground">{employeeData.email_personnel}</p>
          </div>
          <div>
            <h4 className="font-medium mb-2">{t('employee.contract_info')}</h4>
            <p className="text-sm">{contractData.type_contrat}</p>
            <p className="text-sm text-muted-foreground">
              {contractData.salaire_base} {contractData.devise}
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">{t('employee.documents_info')}</h4>
            <p className="text-sm">{documentsCart.length} {t('employee.documents_count')}</p>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
        />
        <Button
          label={t('employee.create_complete')}
          icon="pi pi-check"
          onClick={handleSubmit}
          disabled={!employeeData.prenom || !contractData.type_contrat}
        />
      </div>
    </div>
  );
};
```

### Service API

```typescript
class EmployeeService {
  async createCompleteEmployee(payload: CompleteEmployeeCreationPayload): Promise<{
    employee: Employe;
    contract: Contrat;
    documents: Document[];
    user: User;
  }> {
    const formData = new FormData();
    
    // Ajouter les données employé
    formData.append('employee', JSON.stringify(payload.employee));
    
    // Ajouter les données contrat
    formData.append('contract', JSON.stringify(payload.contract));
    
    // Ajouter les fichiers documents
    payload.documents.forEach((doc, index) => {
      formData.append(`documents[${index}].file`, doc.file);
      formData.append(`documents[${index}].metadata`, JSON.stringify({
        document_type: doc.document_type,
        titre: doc.titre,
        description: doc.description,
        expiry_date: doc.expiry_date
      }));
    });

    const response = await this.apiClient.post('/employees/create-complete/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }
}
```

### Propriétés de Correction

**Propriété 31: Création complète multi-étapes**
*Pour toute* création d'employé via le processus multi-étapes, toutes les données (employé, contrat, documents) doivent être créées de manière atomique en un seul appel API
**Valide: Exigences 11.7, 11.8**

**Propriété 32: Persistance des données entre étapes**
*Pour toute* navigation entre les étapes du processus, les données saisies dans les étapes précédentes doivent être conservées
**Valide: Exigences 11.9**

**Propriété 33: Système de panier pour documents**
*Pour tout* document ajouté au panier, il doit être affiché dans la liste avec possibilité de suppression avant soumission finale
**Valide: Exigences 11.5**