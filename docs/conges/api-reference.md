# API Reference - Système de Gestion des Congés

## Base URL

```
https://api.example.com/api/conge
```

## Authentication

Toutes les requêtes nécessitent un token JWT dans le header:

```
Authorization: Bearer <token>
```

## Endpoints

### Types de Congés

#### GET /types/

Liste tous les types de congés.

**Query Parameters:**
- `search` (string): Recherche textuelle
- `report_autorise` (boolean): Filtre par report autorisé
- `ordering` (string): Tri (ex: "-nom")
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page
- `no_pagination` (boolean): Désactive la pagination

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "nom": "Congé Payé",
      "code": "CP",
      "nb_jours_max_par_an": 25,
      "couleur": "#4CAF50",
      "report_autorise": true,
      "niveaux_validation": 2,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 1
}
```

#### GET /types/{id}/

Récupère un type de congé par ID.

**Response:**
```json
{
  "id": 1,
  "nom": "Congé Payé",
  "code": "CP",
  "nb_jours_max_par_an": 25,
  "couleur": "#4CAF50",
  "report_autorise": true,
  "niveaux_validation": 2
}
```

#### POST /types/

Crée un nouveau type de congé.

**Request Body:**
```json
{
  "nom": "Congé Maladie",
  "code": "CM",
  "nb_jours_max_par_an": 30,
  "couleur": "#FF5722",
  "report_autorise": false,
  "niveaux_validation": 1
}
```

**Permissions:** `conge:manage_types`

#### PUT /types/{id}/

Met à jour un type de congé.

**Permissions:** `conge:manage_types`

#### DELETE /types/{id}/

Supprime un type de congé.

**Permissions:** `conge:manage_types`


### Demandes de Congés

#### GET /demandes/

Liste toutes les demandes de congés (filtrées selon les permissions).

**Query Parameters:**
- `search` (string): Recherche textuelle
- `employe_id` (number): Filtre par employé
- `type_conge_id` (number): Filtre par type de congé
- `statut` (string): PENDING, APPROVED, REJECTED, CANCELLED
- `date_debut_min` (string): Date minimum (YYYY-MM-DD)
- `date_debut_max` (string): Date maximum (YYYY-MM-DD)
- `date_fin_min` (string): Date minimum (YYYY-MM-DD)
- `date_fin_max` (string): Date maximum (YYYY-MM-DD)
- `niveau_validation` (number): Niveau de validation actuel
- `ordering` (string): Tri (ex: "-date_debut")
- `expand` (string): Relations à inclure (ex: "employe,type_conge")
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page
- `no_pagination` (boolean): Désactive la pagination

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "employe_id": 123,
      "employe": {
        "id": 123,
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "type_conge_id": 1,
      "type_conge": {
        "id": 1,
        "nom": "Congé Payé",
        "code": "CP"
      },
      "date_debut": "2024-07-01",
      "date_fin": "2024-07-15",
      "nb_jours_ouvrables": 10,
      "demi_journee": false,
      "periode_demi_journee": null,
      "motif": "Vacances d'été",
      "statut": "PENDING",
      "niveau_validation_actuel": 1,
      "date_soumission": "2024-06-01T10:00:00Z",
      "date_validation_finale": null
    }
  ],
  "total": 1
}
```

#### GET /demandes/{id}/

Récupère une demande par ID.

**Permissions:** `conge:view`

#### POST /demandes/

Crée une nouvelle demande de congé.

**Request Body:**
```json
{
  "employe_id": 123,
  "type_conge_id": 1,
  "date_debut": "2024-07-01",
  "date_fin": "2024-07-15",
  "demi_journee": false,
  "periode_demi_journee": null,
  "motif": "Vacances d'été"
}
```

**Response:**
```json
{
  "id": 1,
  "employe_id": 123,
  "type_conge_id": 1,
  "date_debut": "2024-07-01",
  "date_fin": "2024-07-15",
  "nb_jours_ouvrables": 10,
  "statut": "PENDING",
  "niveau_validation_actuel": 1,
  "date_soumission": "2024-06-01T10:00:00Z"
}
```

**Permissions:** `conge:create`

#### PUT /demandes/{id}/

Met à jour une demande de congé.

**Permissions:** `conge:update`

#### DELETE /demandes/{id}/

Supprime une demande de congé.

**Permissions:** `conge:delete`

#### POST /demandes/{id}/approve/

Approuve une demande de congé.

**Request Body:**
```json
{
  "commentaire": "Approuvé pour cette période"
}
```

**Response:**
```json
{
  "id": 1,
  "statut": "APPROVED",
  "niveau_validation_actuel": 2,
  "date_validation_finale": "2024-06-02T14:30:00Z"
}
```

**Permissions:** `conge:approve`

#### POST /demandes/{id}/reject/

Rejette une demande de congé.

**Request Body:**
```json
{
  "commentaire": "Période déjà occupée par un autre employé"
}
```

**Response:**
```json
{
  "id": 1,
  "statut": "REJECTED"
}
```

**Permissions:** `conge:approve`

#### POST /demandes/{id}/cancel/

Annule une demande de congé.

**Response:**
```json
{
  "id": 1,
  "statut": "CANCELLED"
}
```

**Permissions:** `conge:update` (propre demande) ou `conge:approve`

#### POST /demandes/calculate-jours-ouvrables/

Calcule le nombre de jours ouvrables entre deux dates.

**Request Body:**
```json
{
  "date_debut": "2024-07-01",
  "date_fin": "2024-07-15",
  "demi_journee": false,
  "pays": "FR"
}
```

**Response:**
```json
{
  "nb_jours_ouvrables": 10,
  "jours_feries_exclus": [
    "2024-07-14"
  ]
}
```

#### GET /demandes/export/

Exporte les demandes de congés.

**Query Parameters:**
- Tous les paramètres de filtrage de GET /demandes/
- `format` (string): json, csv, excel, pdf
- `expand` (string): Relations à inclure

**Response:** Fichier binaire (CSV, Excel, PDF) ou JSON

**Permissions:** `conge:export`


### Soldes de Congés

#### GET /soldes/

Liste tous les soldes de congés.

**Query Parameters:**
- `employe_id` (number): Filtre par employé
- `type_conge_id` (number): Filtre par type de congé
- `annee` (number): Filtre par année
- `jours_disponibles_min` (number): Solde minimum
- `ordering` (string): Tri (ex: "-jours_disponibles")
- `expand` (string): Relations à inclure (ex: "employe,type_conge")
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page
- `no_pagination` (boolean): Désactive la pagination

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "employe_id": 123,
      "employe": {
        "id": 123,
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "type_conge_id": 1,
      "type_conge": {
        "id": 1,
        "nom": "Congé Payé",
        "code": "CP"
      },
      "annee": 2024,
      "jours_acquis": 25,
      "jours_reportes": 5,
      "jours_utilises": 10,
      "jours_disponibles": 20
    }
  ],
  "total": 1
}
```

#### GET /soldes/{id}/

Récupère un solde par ID.

**Permissions:** `conge:view`

#### POST /soldes/

Crée un nouveau solde.

**Request Body:**
```json
{
  "employe_id": 123,
  "type_conge_id": 1,
  "annee": 2024,
  "jours_acquis": 25,
  "jours_reportes": 5
}
```

**Permissions:** `conge:manage_soldes`

#### PUT /soldes/{id}/

Met à jour un solde.

**Permissions:** `conge:manage_soldes`

#### DELETE /soldes/{id}/

Supprime un solde.

**Permissions:** `conge:manage_soldes`

#### POST /soldes/bulk-create/

Crée des soldes en masse pour tous les employés.

**Request Body:**
```json
{
  "type_conge_id": 1,
  "annee": 2024,
  "jours_acquis": 25,
  "jours_reportes": 0
}
```

**Response:**
```json
{
  "created": 150,
  "errors": []
}
```

**Permissions:** `conge:manage_soldes`

#### GET /soldes/export/

Exporte les soldes de congés.

**Query Parameters:**
- Tous les paramètres de filtrage de GET /soldes/
- `format` (string): json, csv, excel, pdf
- `expand` (string): Relations à inclure
- `annee` (number): Année (requis)

**Response:** Fichier binaire (CSV, Excel, PDF) ou JSON

**Permissions:** `conge:export`

### Historique de Validation

#### GET /historique/

Liste l'historique des validations.

**Query Parameters:**
- `demande_conge_id` (number): Filtre par demande
- `validateur_id` (number): Filtre par validateur
- `action` (string): SUBMITTED, APPROVED, REJECTED, CANCELLED
- `niveau_validation` (number): Niveau de validation
- `date_action_min` (string): Date minimum (YYYY-MM-DD)
- `date_action_max` (string): Date maximum (YYYY-MM-DD)
- `ordering` (string): Tri (ex: "date_action")
- `expand` (string): Relations à inclure
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "demande_conge_id": 1,
      "validateur_id": 456,
      "validateur": {
        "id": 456,
        "email": "manager@example.com",
        "nom": "Martin",
        "prenom": "Sophie"
      },
      "action": "APPROVED",
      "niveau_validation": 1,
      "commentaire": "Approuvé",
      "date_action": "2024-06-02T14:30:00Z"
    }
  ],
  "total": 1
}
```

**Permissions:** `conge:view`


### Jours Fériés

#### GET /jours-feries/

Liste tous les jours fériés.

**Query Parameters:**
- `pays` (string): Filtre par pays (ex: "FR", "BE")
- `annee` (number): Filtre par année
- `recurrent` (boolean): Filtre par récurrence
- `date_min` (string): Date minimum (YYYY-MM-DD)
- `date_max` (string): Date maximum (YYYY-MM-DD)
- `ordering` (string): Tri (ex: "date")
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page
- `no_pagination` (boolean): Désactive la pagination

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "date": "2024-12-25",
      "nom": "Noël",
      "pays": "FR",
      "recurrent": true
    }
  ],
  "total": 1
}
```

#### GET /jours-feries/{id}/

Récupère un jour férié par ID.

**Permissions:** `conge:view`

#### POST /jours-feries/

Crée un nouveau jour férié.

**Request Body:**
```json
{
  "date": "2024-12-25",
  "nom": "Noël",
  "pays": "FR",
  "recurrent": true
}
```

**Permissions:** `conge:manage_jours_feries`

#### PUT /jours-feries/{id}/

Met à jour un jour férié.

**Permissions:** `conge:manage_jours_feries`

#### DELETE /jours-feries/{id}/

Supprime un jour férié.

**Permissions:** `conge:manage_jours_feries`

#### POST /jours-feries/bulk-import/

Importe des jours fériés en masse.

**Request Body:**
```json
{
  "pays": "FR",
  "annee": 2024,
  "jours_feries": [
    {
      "date": "2024-01-01",
      "nom": "Jour de l'An",
      "recurrent": true
    },
    {
      "date": "2024-12-25",
      "nom": "Noël",
      "recurrent": true
    }
  ]
}
```

**Response:**
```json
{
  "created": 2,
  "errors": []
}
```

**Permissions:** `conge:manage_jours_feries`

### Statistiques

#### GET /statistics/global/

Récupère les statistiques globales.

**Query Parameters:**
- `date_debut` (string): Date de début (YYYY-MM-DD)
- `date_fin` (string): Date de fin (YYYY-MM-DD)
- `service_id` (number): Filtre par service

**Response:**
```json
{
  "total_demandes": 150,
  "demandes_approuvees": 120,
  "demandes_en_attente": 20,
  "demandes_rejetees": 10,
  "taux_approbation": 80.0
}
```

**Permissions:** `conge:view_stats`

#### GET /statistics/employe/{employe_id}/

Récupère les statistiques d'un employé.

**Query Parameters:**
- `annee` (number): Année

**Response:**
```json
{
  "employe_id": 123,
  "jours_pris": 15,
  "soldes": [
    {
      "type_conge": "Congé Payé",
      "jours_disponibles": 10
    }
  ],
  "demandes_en_cours": 2
}
```

**Permissions:** `conge:view_stats`

#### GET /statistics/service/{service_id}/

Récupère les statistiques d'un service.

**Query Parameters:**
- `date_debut` (string): Date de début (YYYY-MM-DD)
- `date_fin` (string): Date de fin (YYYY-MM-DD)

**Response:**
```json
{
  "service_id": 10,
  "taux_absence": 5.2,
  "jours_moyens_par_employe": 12.5,
  "employes_en_conge": 3
}
```

**Permissions:** `conge:view_stats`

#### GET /statistics/export/

Exporte un rapport statistique.

**Query Parameters:**
- `format` (string): pdf, excel
- `type` (string): global, employe, service
- `filters` (object): Filtres selon le type

**Response:** Fichier binaire (PDF, Excel)

**Permissions:** `conge:export`

### Délégations

#### GET /delegations/

Liste toutes les délégations.

**Query Parameters:**
- `validateur_id` (number): Filtre par validateur
- `delegue_id` (number): Filtre par délégué
- `is_active` (boolean): Filtre par statut actif
- `skip` (number): Offset pour pagination
- `limit` (number): Nombre d'éléments par page

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "validateur_id": 456,
      "delegue_id": 789,
      "date_debut": "2024-07-01",
      "date_fin": "2024-07-15",
      "is_active": true
    }
  ],
  "total": 1
}
```

**Permissions:** `conge:approve`

#### POST /delegations/

Crée une nouvelle délégation.

**Request Body:**
```json
{
  "validateur_id": 456,
  "delegue_id": 789,
  "date_debut": "2024-07-01",
  "date_fin": "2024-07-15"
}
```

**Permissions:** `conge:approve`

#### PUT /delegations/{id}/

Met à jour une délégation.

**Permissions:** `conge:approve`

#### DELETE /delegations/{id}/

Supprime une délégation.

**Permissions:** `conge:approve`

## Codes d'Erreur

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": {
    "date_debut": ["Ce champ est requis"],
    "date_fin": ["La date de fin doit être après la date de début"]
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required",
  "message": "Token invalide ou expiré"
}
```

### 403 Forbidden
```json
{
  "error": "Permission denied",
  "message": "Vous n'avez pas la permission conge:approve"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found",
  "message": "Demande de congé avec ID 123 introuvable"
}
```

### 409 Conflict
```json
{
  "error": "Conflict",
  "message": "Solde insuffisant pour cette demande"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Une erreur inattendue s'est produite"
}
```

## Rate Limiting

- Limite: 1000 requêtes par heure par utilisateur
- Header de réponse: `X-RateLimit-Remaining`
- En cas de dépassement: HTTP 429 Too Many Requests

## Pagination

Toutes les listes utilisent la pagination côté serveur:

**Paramètres:**
- `skip`: Offset (défaut: 0)
- `limit`: Nombre d'éléments (défaut: 100, max: 1000)
- `no_pagination`: true pour désactiver (max 10000 éléments)

**Réponse:**
```json
{
  "results": [...],
  "total": 150,
  "next": "/api/conge/demandes/?skip=100&limit=100",
  "previous": null
}
```

## Expansion de Relations

Utilisez le paramètre `expand` pour inclure les relations:

```
GET /api/conge/demandes/?expand=employe,type_conge
```

**Relations disponibles:**
- Demandes: `employe`, `type_conge`
- Soldes: `employe`, `type_conge`
- Historique: `validateur`, `demande_conge`

## Tri (Ordering)

Utilisez le paramètre `ordering` pour trier:

```
GET /api/conge/demandes/?ordering=-date_debut
```

- Préfixe `-` pour tri descendant
- Pas de préfixe pour tri ascendant
- Champs multiples: `ordering=statut,-date_debut`

## Webhooks

Le système peut envoyer des webhooks pour certains événements:

**Événements:**
- `demande.created`: Nouvelle demande créée
- `demande.approved`: Demande approuvée
- `demande.rejected`: Demande rejetée
- `demande.cancelled`: Demande annulée
- `solde.updated`: Solde mis à jour

**Payload:**
```json
{
  "event": "demande.approved",
  "timestamp": "2024-06-02T14:30:00Z",
  "data": {
    "id": 1,
    "employe_id": 123,
    "statut": "APPROVED"
  }
}
```

Configuration des webhooks via l'interface d'administration.
