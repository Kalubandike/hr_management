# Documentation Technique - Module de Gestion de la Paie

## Table des Matières

1. [Architecture](#architecture)
2. [Modèles de Données](#modèles-de-données)
3. [API Endpoints](#api-endpoints)
4. [Formules de Calcul](#formules-de-calcul)
5. [Services et Hooks](#services-et-hooks)
6. [Composants UI](#composants-ui)
7. [Workflow et États](#workflow-et-états)
8. [Sécurité et Permissions](#sécurité-et-permissions)
9. [Tests](#tests)
10. [Déploiement](#déploiement)

---

## Architecture

### Vue d'Ensemble

Le module de paie suit une architecture en couches :

```
┌─────────────────────────────────────────┐
│         Composants UI (React)           │
│  Pages, Dialogs, Forms, Tables, Charts  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      Hooks React Query (usePaieApp)     │
│   Gestion d'état, Cache, Invalidation   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│     Services API (PaieAppService)       │
│   HTTP Requests, Error Handling, DTOs   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Backend API (rhBackFast)        │
│    FastAPI, SQLAlchemy, PostgreSQL      │
└─────────────────────────────────────────┘
```

### Structure des Dossiers

```
src/
├── pages/admin/paie/           # Pages du module
│   ├── dashboard/              # Tableau de bord
│   ├── periodes/               # Gestion des périodes
│   ├── entrees/                # Entrées de paie
│   ├── retenues/               # Retenues employés
│   ├── alertes/                # Alertes
│   ├── exports/                # Exports et bulletins
│   ├── statistiques/           # Statistiques
│   └── layout.tsx              # Layout du module
├── components/paie/            # Composants réutilisables
│   ├── AlertDialog.tsx
│   ├── AlertDetailDialog.tsx
│   ├── PeriodeDialog.tsx
│   ├── PeriodeActions.tsx
│   └── PayslipPreview.tsx
├── services/
│   └── paieAppService.ts       # Service API
├── hooks/
│   └── usePaieApp.ts           # Hooks React Query
├── types/
│   └── paie_app.ts             # Interfaces TypeScript
├── schemas/
│   └── paieValidation.ts       # Schémas Yup
└── routes/admin/paie/
    └── paie_routes.tsx         # Configuration des routes
```


## Modèles de Données

### Alert (Alerte)

```typescript
interface Alert {
  id: number;
  alert_type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  status: AlertStatus;
  employe_id?: number;
  periode_paie_id?: number;
  details?: Record<string, any>;
  email_sent: boolean;
  email_sent_at?: string;
  created_by: number;
  read_by?: number;
  read_at?: string;
  resolved_by?: number;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
  
  // Relations (avec expand)
  employe?: Employe;
  periode_paie?: PeriodePaie;
  creator?: User;
}

// Types
type AlertType = 'MISSING_DATA' | 'CALCULATION_ERROR' | 'VALIDATION_ERROR' 
               | 'THRESHOLD_EXCEEDED' | 'APPROVAL_REQUIRED' | 'PAYMENT_DUE';

type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
```

### RetenueEmploye (Retenue Employé)

```typescript
interface RetenueEmploye {
  id: number;
  employe_id: number;
  type_retenue: DeductionType;
  description: string;
  montant_mensuel: number;
  montant_total: number;
  montant_deja_deduit: number;
  date_debut: string;
  date_fin: string;
  est_recurrente: boolean;
  est_active: boolean;
  informations_bancaires?: string;
  created_at: string;
  updated_at: string;
  
  // Relations (avec expand)
  employe?: Employe;
}

// Types
type DeductionType = 'AVANCE_SALAIRE' | 'PRET' | 'ASSURANCE' 
                   | 'SYNDICAT' | 'AUTRE';
```

### PeriodePaie (Période de Paie)

```typescript
interface PeriodePaie {
  id: number;
  mois: number;
  annee: number;
  date_debut: string;
  date_fin: string;
  statut: PeriodStatus;
  nombre_employes: number;
  montant_total_brut: number;
  montant_total_net: number;
  total_inss_employe: number;
  total_inss_employeur: number;
  total_ire: number;
  total_retenues: number;
  created_by: number;
  processed_by?: number;
  processed_at?: string;
  finalized_by?: number;
  finalized_at?: string;
  approved_by?: number;
  approved_at?: string;
  paid_by?: number;
  paid_at?: string;
  created_at: string;
  updated_at: string;
  
  // Relations (avec expand)
  creator?: User;
  processor?: User;
  finalizer?: User;
  approver?: User;
  payer?: User;
  entrees?: EntreePaie[];
  alerts?: Alert[];
}

// Types
type PeriodStatus = 'DRAFT' | 'PROCESSING' | 'COMPLETED' | 'FINALIZED' 
                  | 'APPROVED' | 'PAID' | 'ARCHIVED';
```

### EntreePaie (Entrée de Paie)

```typescript
interface EntreePaie {
  id: number;
  periode_paie_id: number;
  employe_id: number;
  salaire_base: number;
  primes: number;
  heures_supplementaires: number;
  allocations_familiales: number;
  salaire_brut: number;
  inss_employe: number;
  inss_employeur_pension: number;
  inss_employeur_risque: number;
  ire: number;
  retenues: number;
  salaire_net: number;
  cout_total_employeur: number;
  details_calcul: Record<string, any>;
  est_validee: boolean;
  validated_by?: number;
  validated_at?: string;
  created_at: string;
  updated_at: string;
  
  // Relations (avec expand)
  periode_paie?: PeriodePaie;
  employe?: Employe;
  validator?: User;
}
```

### Filtres

```typescript
interface AlertFilters {
  alert_type?: AlertType;
  severity?: AlertSeverity;
  status?: AlertStatus;
  employe_id?: number;
  periode_paie_id?: number;
  search?: string;
}

interface RetenueFilters {
  employe_id?: number;
  type_retenue?: DeductionType;
  est_active?: boolean;
  date_debut?: string;
  date_fin?: string;
  search?: string;
}

interface PeriodeFilters {
  annee?: number;
  mois?: number;
  statut?: PeriodStatus;
}

interface EntreeFilters {
  periode_paie_id?: number;
  employe_id?: number;
  service_id?: number;
  est_validee?: boolean;
}
```


## API Endpoints

### Base URL

```
Backend: http://localhost:8000/api/v1
```

### Alertes

#### GET /paie-app/alerts
Récupérer la liste des alertes avec filtres et pagination.

**Query Parameters:**
- `skip` (int): Nombre d'éléments à sauter (pagination)
- `limit` (int): Nombre d'éléments à retourner
- `no_pagination` (bool): Désactiver la pagination
- `alert_type` (AlertType): Filtrer par type
- `severity` (AlertSeverity): Filtrer par sévérité
- `status` (AlertStatus): Filtrer par statut
- `employe_id` (int): Filtrer par employé
- `periode_paie_id` (int): Filtrer par période
- `expand` (str): Relations à inclure (ex: "employe,periode_paie")

**Response:**
```json
{
  "items": [Alert],
  "total": 100,
  "skip": 0,
  "limit": 50
}
```

#### POST /paie-app/alerts
Créer une nouvelle alerte.

**Body:**
```json
{
  "alert_type": "MISSING_DATA",
  "severity": "HIGH",
  "title": "Données manquantes",
  "message": "L'employé n'a pas de nombre d'enfants",
  "employe_id": 123,
  "periode_paie_id": 45,
  "details": {}
}
```

#### GET /paie-app/alerts/{id}
Récupérer une alerte par ID.

**Query Parameters:**
- `expand` (str): Relations à inclure

#### PUT /paie-app/alerts/{id}
Mettre à jour une alerte.

#### DELETE /paie-app/alerts/{id}
Supprimer une alerte.

#### POST /paie-app/alerts/{id}/mark-read
Marquer une alerte comme lue.

#### POST /paie-app/alerts/{id}/resolve
Résoudre une alerte.

#### POST /paie-app/alerts/{id}/send-notification
Envoyer une notification email pour l'alerte.

### Retenues Employés

#### GET /paie-app/retenues
Récupérer la liste des retenues avec filtres et pagination.

**Query Parameters:**
- `skip`, `limit`, `no_pagination`
- `employe_id` (int): Filtrer par employé
- `type_retenue` (DeductionType): Filtrer par type
- `est_active` (bool): Filtrer par statut actif
- `expand` (str): Relations à inclure

#### POST /paie-app/retenues
Créer une nouvelle retenue.

**Body:**
```json
{
  "employe_id": 123,
  "type_retenue": "AVANCE_SALAIRE",
  "description": "Avance du 15/01/2024",
  "montant_mensuel": 50000,
  "montant_total": 200000,
  "date_debut": "2024-01-01",
  "date_fin": "2024-04-30",
  "est_recurrente": false,
  "est_active": true
}
```

**Validation:**
- Le montant mensuel ne peut pas dépasser 40% du salaire net de l'employé
- La date de fin doit être après la date de début

#### GET /paie-app/retenues/{id}
Récupérer une retenue par ID.

#### PUT /paie-app/retenues/{id}
Mettre à jour une retenue.

#### DELETE /paie-app/retenues/{id}
Supprimer une retenue.

#### POST /paie-app/retenues/{id}/activate
Activer une retenue.

#### POST /paie-app/retenues/{id}/deactivate
Désactiver une retenue.

### Périodes de Paie

#### GET /paie-app/periodes
Récupérer la liste des périodes avec filtres.

**Query Parameters:**
- `skip`, `limit`, `no_pagination`
- `annee` (int): Filtrer par année
- `mois` (int): Filtrer par mois
- `statut` (PeriodStatus): Filtrer par statut
- `expand` (str): Relations à inclure
- `ordering` (str): Tri (ex: "-created_at")

#### POST /paie-app/periodes
Créer une nouvelle période.

**Body:**
```json
{
  "mois": 1,
  "annee": 2024,
  "date_debut": "2024-01-01",
  "date_fin": "2024-01-31"
}
```

**Validation:**
- Vérifie qu'aucune période active n'existe pour ce mois

#### GET /paie-app/periodes/{id}
Récupérer une période par ID.

#### PUT /paie-app/periodes/{id}
Mettre à jour une période.

#### DELETE /paie-app/periodes/{id}
Supprimer une période (uniquement si statut = DRAFT).

#### POST /paie-app/periodes/{id}/process
Traiter une période (DRAFT → PROCESSING → COMPLETED).

**Processus:**
1. Récupère tous les employés actifs
2. Pour chaque employé :
   - Calcule le salaire brut
   - Calcule les allocations familiales
   - Calcule les cotisations INSS
   - Calcule l'IRE
   - Applique les retenues actives
   - Calcule le salaire net
   - Crée une EntreePaie
3. Génère les alertes si nécessaire
4. Met à jour les statistiques de la période
5. Change le statut à COMPLETED

#### POST /paie-app/periodes/{id}/finalize
Finaliser une période (COMPLETED → FINALIZED).

**Validation:**
- Vérifie qu'il n'y a pas d'alertes critiques non résolues

#### POST /paie-app/periodes/{id}/approve
Approuver une période (FINALIZED → APPROVED).

**Permission requise:** Responsable RH

#### POST /paie-app/periodes/{id}/mark-paid
Marquer comme payée (APPROVED → PAID).

**Permission requise:** Directeur Financier

#### POST /paie-app/periodes/{id}/archive
Archiver une période (PAID → ARCHIVED).

#### GET /paie-app/periodes/{id}/summary
Récupérer le récapitulatif d'une période.

**Response:**
```json
{
  "periode": PeriodePaie,
  "nombre_employes": 150,
  "montant_total_brut": 75000000,
  "montant_total_net": 60000000,
  "total_inss": 8000000,
  "total_ire": 5000000,
  "total_retenues": 2000000,
  "repartition_par_service": [
    {"service": "IT", "nombre": 30, "montant": 15000000},
    ...
  ]
}
```

### Entrées de Paie

#### GET /paie-app/entrees
Récupérer la liste des entrées avec filtres.

**Query Parameters:**
- `skip`, `limit`, `no_pagination`
- `periode_paie_id` (int): Filtrer par période
- `employe_id` (int): Filtrer par employé
- `service_id` (int): Filtrer par service
- `est_validee` (bool): Filtrer par validation
- `expand` (str): Relations à inclure

#### GET /paie-app/entrees/{id}
Récupérer une entrée par ID.

#### PUT /paie-app/entrees/{id}
Mettre à jour une entrée.

**Body:**
```json
{
  "salaire_base": 500000,
  "primes": 100000,
  "heures_supplementaires": 50000
}
```

**Note:** Le système recalcule automatiquement tous les montants.

#### POST /paie-app/entrees/{id}/recalculate
Recalculer une entrée avec les données actuelles.

#### POST /paie-app/entrees/{id}/validate
Valider une entrée.

#### POST /paie-app/entrees/{id}/invalidate
Invalider une entrée.

#### GET /paie-app/entrees/{id}/payslip
Générer le bulletin de paie PDF.

**Response:** Fichier PDF

### Exports

#### POST /paie-app/exports/excel
Exporter une période en Excel.

**Body:**
```json
{
  "periode_paie_id": 45
}
```

**Response:** Fichier Excel (.xlsx)

#### POST /paie-app/exports/csv
Exporter une période en CSV.

**Body:**
```json
{
  "periode_paie_id": 45
}
```

**Response:** Fichier CSV

#### POST /paie-app/exports/payslips
Générer tous les bulletins d'une période.

**Body:**
```json
{
  "periode_paie_id": 45
}
```

**Response:** Fichier ZIP contenant tous les PDF

### Statistiques

#### GET /paie-app/statistics/period-summary
Récupérer le récapitulatif d'une période.

**Query Parameters:**
- `periode_paie_id` (int): ID de la période

#### GET /paie-app/statistics/employee-history
Récupérer l'historique de paie d'un employé.

**Query Parameters:**
- `employe_id` (int): ID de l'employé
- `months` (int): Nombre de mois (défaut: 12)

#### GET /paie-app/statistics/comparative-analysis
Comparer deux périodes.

**Query Parameters:**
- `periode_1_id` (int): ID de la première période
- `periode_2_id` (int): ID de la deuxième période

#### GET /paie-app/statistics/top-salaries
Récupérer les plus hauts salaires.

**Query Parameters:**
- `periode_paie_id` (int): ID de la période
- `limit` (int): Nombre de résultats (défaut: 10)
- `service_id` (int): Filtrer par service (optionnel)

#### GET /paie-app/statistics/annual-summary
Récupérer le récapitulatif annuel.

**Query Parameters:**
- `annee` (int): Année


## Formules de Calcul

### 1. Salaire Brut

```typescript
salaire_brut = salaire_base + primes + heures_supplementaires + allocations_familiales
```

### 2. Allocations Familiales

Barème congolais :

```typescript
function calculateAllocationsFamiliales(nombreEnfants: number): number {
  if (nombreEnfants === 0) return 0;
  if (nombreEnfants === 1) return 3000;
  if (nombreEnfants === 2) return 6000;
  if (nombreEnfants === 3) return 9000;
  
  // Au-delà de 3 enfants : 9000 + 3000 par enfant supplémentaire
  return 9000 + (nombreEnfants - 3) * 3000;
}
```

### 3. Cotisations INSS Employeur

#### Pension (6% plafonné à 27,000 FC)

```typescript
function calculateINSSEmployeurPension(salaireBrut: number): number {
  const taux = 0.06;
  const plafond = 27000;
  return Math.min(salaireBrut * taux, plafond);
}
```

#### Risque Professionnel (6% plafonné à 2,400 FC)

```typescript
function calculateINSSEmployeurRisque(salaireBrut: number): number {
  const taux = 0.06;
  const plafond = 2400;
  return Math.min(salaireBrut * taux, plafond);
}
```

### 4. Cotisations INSS Employé (4% plafonné à 18,000 FC)

```typescript
function calculateINSSEmploye(salaireBrut: number): number {
  const taux = 0.04;
  const plafond = 18000;
  return Math.min(salaireBrut * taux, plafond);
}
```

### 5. IRE (Impôt sur le Revenu)

Barème progressif par tranches :

```typescript
function calculateIRE(salaireImposable: number): number {
  // Base imposable = Salaire Brut - INSS Employé - Allocations Familiales
  
  let ire = 0;
  
  // Tranche 1 : 0 à 150,000 FC → 0%
  if (salaireImposable <= 150000) {
    return 0;
  }
  
  // Tranche 2 : 150,001 à 300,000 FC → 20%
  if (salaireImposable <= 300000) {
    ire = (salaireImposable - 150000) * 0.20;
    return ire;
  }
  
  // Tranche 3 : > 300,000 FC → 30%
  ire = (150000 * 0) + (150000 * 0.20) + ((salaireImposable - 300000) * 0.30);
  return ire;
}

// Détail du calcul
function calculateIREDetailed(salaireImposable: number) {
  const tranche1 = Math.min(salaireImposable, 150000);
  const tranche2 = Math.min(Math.max(salaireImposable - 150000, 0), 150000);
  const tranche3 = Math.max(salaireImposable - 300000, 0);
  
  return {
    tranche1: { montant: tranche1, taux: 0, ire: 0 },
    tranche2: { montant: tranche2, taux: 0.20, ire: tranche2 * 0.20 },
    tranche3: { montant: tranche3, taux: 0.30, ire: tranche3 * 0.30 },
    total: (tranche2 * 0.20) + (tranche3 * 0.30)
  };
}
```

### 6. Retenues

```typescript
function calculateRetenues(
  employeId: number, 
  periodePaieId: number
): number {
  // Récupérer toutes les retenues actives de l'employé
  const retenues = getActiveRetenues(employeId);
  
  let totalRetenues = 0;
  
  for (const retenue of retenues) {
    // Vérifier que la retenue est dans la période
    if (isInPeriod(retenue, periodePaieId)) {
      totalRetenues += retenue.montant_mensuel;
      
      // Mettre à jour le montant déjà déduit
      retenue.montant_deja_deduit += retenue.montant_mensuel;
      
      // Désactiver si montant total atteint
      if (retenue.montant_deja_deduit >= retenue.montant_total) {
        retenue.est_active = false;
      }
    }
  }
  
  return totalRetenues;
}
```

### 7. Salaire Net

```typescript
function calculateSalaireNet(
  salaireBrut: number,
  inssEmploye: number,
  ire: number,
  retenues: number
): number {
  return salaireBrut - inssEmploye - ire - retenues;
}
```

### 8. Coût Total Employeur

```typescript
function calculateCoutTotalEmployeur(
  salaireBrut: number,
  inssEmployeurPension: number,
  inssEmployeurRisque: number
): number {
  return salaireBrut + inssEmployeurPension + inssEmployeurRisque;
}
```

### Exemple Complet

```typescript
// Données d'entrée
const salaire_base = 500000;
const primes = 100000;
const heures_supplementaires = 50000;
const nombre_enfants = 4;

// 1. Allocations familiales
const allocations_familiales = calculateAllocationsFamiliales(nombre_enfants);
// = 9000 + (4-3) * 3000 = 12000 FC

// 2. Salaire brut
const salaire_brut = salaire_base + primes + heures_supplementaires + allocations_familiales;
// = 500000 + 100000 + 50000 + 12000 = 662000 FC

// 3. INSS Employeur
const inss_employeur_pension = calculateINSSEmployeurPension(salaire_brut);
// = min(662000 * 0.06, 27000) = 27000 FC (plafonné)

const inss_employeur_risque = calculateINSSEmployeurRisque(salaire_brut);
// = min(662000 * 0.06, 2400) = 2400 FC (plafonné)

// 4. INSS Employé
const inss_employe = calculateINSSEmploye(salaire_brut);
// = min(662000 * 0.04, 18000) = 18000 FC (plafonné)

// 5. Base imposable IRE
const base_imposable = salaire_brut - inss_employe - allocations_familiales;
// = 662000 - 18000 - 12000 = 632000 FC

// 6. IRE
const ire = calculateIRE(base_imposable);
// Tranche 1: 150000 * 0% = 0
// Tranche 2: 150000 * 20% = 30000
// Tranche 3: 332000 * 30% = 99600
// Total IRE = 129600 FC

// 7. Retenues
const retenues = 50000; // Exemple: avance sur salaire

// 8. Salaire net
const salaire_net = calculateSalaireNet(salaire_brut, inss_employe, ire, retenues);
// = 662000 - 18000 - 129600 - 50000 = 464400 FC

// 9. Coût total employeur
const cout_total_employeur = calculateCoutTotalEmployeur(
  salaire_brut, 
  inss_employeur_pension, 
  inss_employeur_risque
);
// = 662000 + 27000 + 2400 = 691400 FC
```


## Services et Hooks

### PaieAppService

Service principal pour les appels API.

```typescript
class PaieAppService {
  private baseURL = '/api/v1/paie-app';

  // Alertes
  async getAlerts(filters?: AlertFilters, options?: QueryOptions): Promise<PaginatedResponse<Alert>>;
  async getAlert(id: number, expand?: string): Promise<Alert>;
  async createAlert(data: CreateAlertDTO): Promise<Alert>;
  async updateAlert(id: number, data: UpdateAlertDTO): Promise<Alert>;
  async deleteAlert(id: number): Promise<void>;
  async markAlertAsRead(id: number): Promise<Alert>;
  async resolveAlert(id: number): Promise<Alert>;
  async sendAlertNotification(id: number): Promise<void>;

  // Retenues
  async getRetenues(filters?: RetenueFilters, options?: QueryOptions): Promise<PaginatedResponse<RetenueEmploye>>;
  async getRetenue(id: number, expand?: string): Promise<RetenueEmploye>;
  async createRetenue(data: CreateRetenueDTO): Promise<RetenueEmploye>;
  async updateRetenue(id: number, data: UpdateRetenueDTO): Promise<RetenueEmploye>;
  async deleteRetenue(id: number): Promise<void>;
  async activateRetenue(id: number): Promise<RetenueEmploye>;
  async deactivateRetenue(id: number): Promise<RetenueEmploye>;

  // Périodes
  async getPeriodes(filters?: PeriodeFilters, options?: QueryOptions): Promise<PaginatedResponse<PeriodePaie>>;
  async getPeriode(id: number, expand?: string): Promise<PeriodePaie>;
  async createPeriode(data: CreatePeriodeDTO): Promise<PeriodePaie>;
  async updatePeriode(id: number, data: UpdatePeriodeDTO): Promise<PeriodePaie>;
  async deletePeriode(id: number): Promise<void>;
  async processPeriode(id: number): Promise<PeriodePaie>;
  async finalizePeriode(id: number): Promise<PeriodePaie>;
  async approvePeriode(id: number): Promise<PeriodePaie>;
  async markPeriodeAsPaid(id: number): Promise<PeriodePaie>;
  async archivePeriode(id: number): Promise<PeriodePaie>;
  async getPeriodeSummary(id: number): Promise<PeriodeSummary>;

  // Entrées
  async getEntrees(filters?: EntreeFilters, options?: QueryOptions): Promise<PaginatedResponse<EntreePaie>>;
  async getEntree(id: number, expand?: string): Promise<EntreePaie>;
  async updateEntree(id: number, data: UpdateEntreeDTO): Promise<EntreePaie>;
  async recalculateEntree(id: number): Promise<EntreePaie>;
  async validateEntree(id: number): Promise<EntreePaie>;
  async invalidateEntree(id: number): Promise<EntreePaie>;
  async getPayslip(id: number): Promise<Blob>;

  // Exports
  async exportExcel(periodePaieId: number): Promise<Blob>;
  async exportCSV(periodePaieId: number): Promise<Blob>;
  async generatePayslips(periodePaieId: number): Promise<Blob>;

  // Statistiques
  async getPeriodSummary(periodePaieId: number): Promise<PeriodSummary>;
  async getEmployeeHistory(employeId: number, months?: number): Promise<EmployeePayHistory>;
  async getComparativeAnalysis(periode1Id: number, periode2Id: number): Promise<ComparativeAnalysis>;
  async getTopSalaries(periodePaieId: number, limit?: number, serviceId?: number): Promise<TopSalary[]>;
  async getAnnualSummary(annee: number): Promise<AnnualSummary>;
}
```

### usePaieApp Hook

Hook React Query pour la gestion d'état.

```typescript
// Alertes
function useAlerts(filters?: AlertFilters) {
  const query = useQuery({
    queryKey: ['alerts', filters],
    queryFn: () => paieAppService.getAlerts(filters)
  });
  
  const createMutation = useMutation({
    mutationFn: paieAppService.createAlert,
    onSuccess: () => {
      queryClient.invalidateQueries(['alerts']);
      toast.success('Alerte créée avec succès');
    }
  });
  
  const markAsReadMutation = useMutation({
    mutationFn: paieAppService.markAlertAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['alerts']);
    }
  });
  
  const resolveMutation = useMutation({
    mutationFn: paieAppService.resolveAlert,
    onSuccess: () => {
      queryClient.invalidateQueries(['alerts']);
      toast.success('Alerte résolue');
    }
  });
  
  return {
    alerts: query.data?.items || [],
    total: query.data?.total || 0,
    isLoading: query.isLoading,
    error: query.error,
    createAlert: createMutation.mutate,
    markAsRead: markAsReadMutation.mutate,
    resolve: resolveMutation.mutate
  };
}

// Retenues
function useRetenues(filters?: RetenueFilters) {
  // Similar structure
}

// Périodes
function usePeriodes(filters?: PeriodeFilters) {
  const query = useQuery({
    queryKey: ['periodes', filters],
    queryFn: () => paieAppService.getPeriodes(filters)
  });
  
  const processMutation = useMutation({
    mutationFn: paieAppService.processPeriode,
    onSuccess: () => {
      queryClient.invalidateQueries(['periodes']);
      toast.success('Période traitée avec succès');
    }
  });
  
  const finalizeMutation = useMutation({
    mutationFn: paieAppService.finalizePeriode,
    onSuccess: () => {
      queryClient.invalidateQueries(['periodes']);
      toast.success('Période finalisée');
    }
  });
  
  const approveMutation = useMutation({
    mutationFn: paieAppService.approvePeriode,
    onSuccess: () => {
      queryClient.invalidateQueries(['periodes']);
      toast.success('Période approuvée');
    }
  });
  
  return {
    periodes: query.data?.items || [],
    total: query.data?.total || 0,
    isLoading: query.isLoading,
    process: processMutation.mutate,
    finalize: finalizeMutation.mutate,
    approve: approveMutation.mutate
  };
}

// Entrées
function useEntrees(filters?: EntreeFilters) {
  // Similar structure
}

// Statistiques
function usePaieStatistics() {
  const periodSummary = (periodePaieId: number) => 
    useQuery({
      queryKey: ['paie-stats', 'period', periodePaieId],
      queryFn: () => paieAppService.getPeriodSummary(periodePaieId)
    });
  
  const employeeHistory = (employeId: number, months?: number) =>
    useQuery({
      queryKey: ['paie-stats', 'employee', employeId, months],
      queryFn: () => paieAppService.getEmployeeHistory(employeId, months)
    });
  
  return {
    periodSummary,
    employeeHistory
  };
}
```


## Composants UI

### Pages Principales

#### PaieDashboard
- **Chemin**: `src/pages/admin/paie/dashboard/PaieDashboard.tsx`
- **Description**: Tableau de bord avec KPIs, graphiques et actions rapides
- **Composants**: Cards, Charts (Chart.js), QuickActions

#### PeriodesPage
- **Chemin**: `src/pages/admin/paie/periodes/PeriodesPage.tsx`
- **Description**: Liste des périodes avec filtres et actions
- **Composants**: DataTable, Filters, PeriodeActions

#### PeriodeDetailPage
- **Chemin**: `src/pages/admin/paie/periodes/PeriodeDetailPage.tsx`
- **Description**: Détails d'une période avec onglets
- **Composants**: TabView, Timeline, Statistics

#### RetenuesPage
- **Chemin**: `src/pages/admin/paie/retenues/RetenuesPage.tsx`
- **Description**: Liste des retenues avec progression
- **Composants**: DataTable, ProgressBar, Filters

#### RetenueFormPage
- **Chemin**: `src/pages/admin/paie/retenues/RetenueFormPage.tsx`
- **Description**: Formulaire de création/édition de retenue
- **Composants**: Form, Cards, Validation

#### AlertesPage
- **Chemin**: `src/pages/admin/paie/alertes/AlertesPage.tsx`
- **Description**: Liste des alertes avec badges de sévérité
- **Composants**: DataTable, Badges, Filters

#### EntreesPage
- **Chemin**: `src/pages/admin/paie/entrees/EntreesPage.tsx`
- **Description**: Liste des entrées de paie
- **Composants**: DataTable, Filters

#### EntreeDetailPage
- **Chemin**: `src/pages/admin/paie/entrees/EntreeDetailPage.tsx`
- **Description**: Détails d'une entrée avec calculs
- **Composants**: Cards, DetailView

#### ExportsPage
- **Chemin**: `src/pages/admin/paie/exports/ExportsPage.tsx`
- **Description**: Page d'export et génération de bulletins
- **Composants**: ExportOptions, History

#### StatistiquesPage
- **Chemin**: `src/pages/admin/paie/statistiques/StatistiquesPage.tsx`
- **Description**: Statistiques et rapports détaillés
- **Composants**: TabView, Charts, Filters

### Composants Réutilisables

#### AlertDialog
```typescript
interface AlertDialogProps {
  visible: boolean;
  onHide: () => void;
  alert?: Alert;
  onSubmit: (data: CreateAlertDTO) => void;
}
```

#### PeriodeActions
```typescript
interface PeriodeActionsProps {
  periode: PeriodePaie;
  onProcess: () => void;
  onFinalize: () => void;
  onApprove: () => void;
  onMarkPaid: () => void;
  onArchive: () => void;
}
```

#### PayslipPreview
```typescript
interface PayslipPreviewProps {
  entreeId: number;
  visible: boolean;
  onHide: () => void;
}
```

### Patterns de Composants

#### Pattern de Liste avec Filtres

```typescript
function ListPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { items, total, isLoading } = useItems(filters);
  
  return (
    <div>
      <Filters value={filters} onChange={setFilters} />
      <DataTable 
        value={items} 
        loading={isLoading}
        totalRecords={total}
      />
    </div>
  );
}
```

#### Pattern de Formulaire avec Validation

```typescript
function FormPage() {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(validationSchema)
  });
  
  const { mutate, isLoading } = useCreateMutation();
  
  const onSubmit = (data) => {
    mutate(data);
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="field"
        control={control}
        render={({ field }) => (
          <InputText {...field} />
        )}
      />
      {errors.field && <span>{errors.field.message}</span>}
      <Button type="submit" loading={isLoading} />
    </form>
  );
}
```


## Workflow et États

### Machine d'États des Périodes

```
DRAFT
  ↓ (process)
PROCESSING
  ↓ (auto)
COMPLETED
  ↓ (finalize)
FINALIZED
  ↓ (approve - RH)
APPROVED
  ↓ (mark_paid - Directeur)
PAID
  ↓ (archive)
ARCHIVED
```

### Transitions Autorisées

| État Actuel | Action | État Suivant | Permission Requise |
|-------------|--------|--------------|-------------------|
| DRAFT | process | PROCESSING | periode:update |
| PROCESSING | - | COMPLETED | Auto |
| COMPLETED | finalize | FINALIZED | periode:update |
| FINALIZED | approve | APPROVED | periode:update + RH |
| APPROVED | mark_paid | PAID | periode:update + Directeur |
| PAID | archive | ARCHIVED | periode:update |

### Règles de Validation

#### Avant Traitement (DRAFT → PROCESSING)
- Au moins un employé actif existe
- Aucune période en cours de traitement

#### Avant Finalisation (COMPLETED → FINALIZED)
- Toutes les entrées sont créées
- Aucune alerte critique non résolue
- Tous les calculs sont cohérents

#### Avant Approbation (FINALIZED → APPROVED)
- Utilisateur a le rôle "Responsable RH"
- Période finalisée depuis au moins 1 heure (délai de révision)

#### Avant Marquage Payé (APPROVED → PAID)
- Utilisateur a le rôle "Directeur Financier"
- Période approuvée

### États des Alertes

```
ACTIVE
  ↓ (mark_read)
ACKNOWLEDGED
  ↓ (resolve)
RESOLVED

ACTIVE
  ↓ (dismiss)
DISMISSED
```

### États des Retenues

- **Active** : Appliquée lors des calculs
- **Inactive** : Non appliquée

Une retenue devient automatiquement inactive quand :
- `montant_deja_deduit >= montant_total`
- Désactivation manuelle par l'utilisateur


## Sécurité et Permissions

### Permissions RBAC

#### Alertes
- `alert:view` : Voir les alertes
- `alert:create` : Créer des alertes
- `alert:update` : Modifier/résoudre des alertes

#### Retenues
- `retenue:view` : Voir les retenues
- `retenue:create` : Créer des retenues
- `retenue:update` : Modifier des retenues

#### Périodes
- `periode:view` : Voir les périodes
- `periode:create` : Créer des périodes
- `periode:update` : Traiter/finaliser/approuver des périodes

#### Entrées
- `entree:view` : Voir les entrées de paie
- `entree:update` : Modifier des entrées

#### Paie
- `payroll:view` : Voir les données de paie
- `payroll:export` : Exporter les données
- `payroll:generate` : Générer les bulletins

### Groupes Recommandés

#### Gestionnaire de Paie
```json
{
  "name": "Gestionnaire de Paie",
  "permissions": [
    "alert:view", "alert:create", "alert:update",
    "retenue:view", "retenue:create", "retenue:update",
    "periode:view", "periode:create", "periode:update",
    "entree:view", "entree:update",
    "payroll:view", "payroll:export", "payroll:generate"
  ]
}
```

#### Responsable RH
```json
{
  "name": "Responsable RH",
  "permissions": [
    "alert:view",
    "retenue:view",
    "periode:view", "periode:update",
    "entree:view",
    "payroll:view", "payroll:export"
  ]
}
```

#### Directeur Financier
```json
{
  "name": "Directeur Financier",
  "permissions": [
    "alert:view",
    "periode:view", "periode:update",
    "entree:view",
    "payroll:view", "payroll:export"
  ]
}
```

#### Employé
```json
{
  "name": "Employé",
  "permissions": [
    "payroll:view"  // Uniquement ses propres bulletins
  ]
}
```

### Vérification des Permissions

```typescript
import { useRBAC } from '@/hooks/useRBAC';

function Component() {
  const { can } = useRBAC();
  
  return (
    <>
      {can('periode:create') && (
        <Button onClick={createPeriode}>Nouvelle Période</Button>
      )}
      
      {can('periode:update') && periode.statut === 'FINALIZED' && (
        <Button onClick={approvePeriode}>Approuver</Button>
      )}
    </>
  );
}
```

### Audit et Traçabilité

Toutes les actions sont enregistrées dans les logs d'audit :

```typescript
interface AuditLog {
  user_id: number;
  action: string;  // 'CREATE', 'UPDATE', 'DELETE', 'PROCESS', etc.
  resource_type: string;  // 'PeriodePaie', 'Alert', etc.
  resource_id: number;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address: string;
  user_agent: string;
  created_at: string;
}
```

### Chiffrement des Données

Les données sensibles sont chiffrées :
- Salaires (base, brut, net)
- Informations bancaires des retenues
- Détails des calculs

```typescript
// Backend
from cryptography.fernet import Fernet

def encrypt_salary(amount: float) -> str:
    cipher = Fernet(settings.ENCRYPTION_KEY)
    return cipher.encrypt(str(amount).encode()).decode()

def decrypt_salary(encrypted: str) -> float:
    cipher = Fernet(settings.ENCRYPTION_KEY)
    return float(cipher.decrypt(encrypted.encode()).decode())
```


## Tests

### Tests Unitaires

#### Tests des Formules de Calcul

```typescript
// tests/utils/payrollCalculations.test.ts
describe('Payroll Calculations', () => {
  describe('calculateAllocationsFamiliales', () => {
    it('should return 0 for 0 children', () => {
      expect(calculateAllocationsFamiliales(0)).toBe(0);
    });
    
    it('should return 3000 for 1 child', () => {
      expect(calculateAllocationsFamiliales(1)).toBe(3000);
    });
    
    it('should return 12000 for 4 children', () => {
      expect(calculateAllocationsFamiliales(4)).toBe(12000);
    });
  });
  
  describe('calculateINSSEmploye', () => {
    it('should calculate 4% of gross salary', () => {
      expect(calculateINSSEmploye(100000)).toBe(4000);
    });
    
    it('should cap at 18000', () => {
      expect(calculateINSSEmploye(1000000)).toBe(18000);
    });
  });
  
  describe('calculateIRE', () => {
    it('should return 0 for salary <= 150000', () => {
      expect(calculateIRE(150000)).toBe(0);
    });
    
    it('should calculate correctly for tranche 2', () => {
      expect(calculateIRE(200000)).toBe(10000); // 50000 * 20%
    });
    
    it('should calculate correctly for tranche 3', () => {
      const ire = calculateIRE(400000);
      // Tranche 2: 150000 * 20% = 30000
      // Tranche 3: 100000 * 30% = 30000
      expect(ire).toBe(60000);
    });
  });
});
```

#### Tests des Services

```typescript
// tests/services/paieAppService.test.ts
describe('PaieAppService', () => {
  describe('getPeriodes', () => {
    it('should fetch periodes with filters', async () => {
      const filters = { annee: 2024, mois: 1 };
      const result = await paieAppService.getPeriodes(filters);
      
      expect(result.items).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
    });
  });
  
  describe('processPeriode', () => {
    it('should process a periode', async () => {
      const periode = await paieAppService.processPeriode(1);
      
      expect(periode.statut).toBe('COMPLETED');
      expect(periode.nombre_employes).toBeGreaterThan(0);
    });
  });
});
```

### Tests d'Intégration

```typescript
// tests/integration/payrollWorkflow.test.ts
describe('Payroll Workflow', () => {
  it('should complete full workflow', async () => {
    // 1. Créer une période
    const periode = await paieAppService.createPeriode({
      mois: 1,
      annee: 2024,
      date_debut: '2024-01-01',
      date_fin: '2024-01-31'
    });
    expect(periode.statut).toBe('DRAFT');
    
    // 2. Traiter la période
    const processed = await paieAppService.processPeriode(periode.id);
    expect(processed.statut).toBe('COMPLETED');
    
    // 3. Finaliser
    const finalized = await paieAppService.finalizePeriode(periode.id);
    expect(finalized.statut).toBe('FINALIZED');
    
    // 4. Approuver
    const approved = await paieAppService.approvePeriode(periode.id);
    expect(approved.statut).toBe('APPROVED');
    
    // 5. Marquer comme payé
    const paid = await paieAppService.markPeriodeAsPaid(periode.id);
    expect(paid.statut).toBe('PAID');
  });
});
```

### Tests de Validation

```typescript
// tests/validation/paieValidation.test.ts
describe('Paie Validation', () => {
  describe('retenueEmployeValidationSchema', () => {
    it('should validate correct data', async () => {
      const data = {
        employe_id: 1,
        type_retenue: 'AVANCE_SALAIRE',
        description: 'Avance',
        montant_mensuel: 50000,
        montant_total: 200000,
        date_debut: '2024-01-01',
        date_fin: '2024-04-30'
      };
      
      await expect(
        retenueEmployeValidationSchema.validate(data)
      ).resolves.toBeDefined();
    });
    
    it('should reject negative montant_mensuel', async () => {
      const data = {
        montant_mensuel: -1000
      };
      
      await expect(
        retenueEmployeValidationSchema.validate(data)
      ).rejects.toThrow();
    });
  });
});
```

### Tests de Performance

```typescript
// tests/performance/payrollProcessing.test.ts
describe('Payroll Processing Performance', () => {
  it('should process 1000 employees in < 2 minutes', async () => {
    const startTime = Date.now();
    
    await paieAppService.processPeriode(periodeId);
    
    const duration = Date.now() - startTime;
    expect(duration).toBeLessThan(120000); // 2 minutes
  });
});
```

