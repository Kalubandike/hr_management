# Document de Conception - Système de Gestion des Congés

## Vue d'Ensemble

Le système de gestion des congés est un module intégré à l'application HR Management qui suit les mêmes patterns architecturaux et de conception que le module user-management-system. Il utilise React/TypeScript, PrimeReact, React Query, et s'intègre avec le backend rhBackFast via des services API typés.

## Architecture

### Architecture Globale

```mermaid
graph TB
    subgraph "Frontend (React/TypeScript)"
        UI[Interface Congés]
        State[État Global Redux]
        Query[React Query Cache]
        Services[Services API Congés]
    end
    
    subgraph "Backend API (rhBackFast)"
        Auth[Authentification JWT]
        RBAC[Permissions Congés]
        Business[Logique Métier Congés]
        Workflow[Workflow Validation]
        Audit[Audit Congés]
    end
    
    subgraph "Base de Données"
        TypeConge[Types Congés]
        Demandes[Demandes Congés]
        Soldes[Soldes Congés]
        Historique[Historique Validations]
        JoursFeries[Jours Fériés]
    end
    
    UI --> State
    UI --> Query
    Query --> Services
    Services --> Auth
    Auth --> RBAC
    RBAC --> Business
    Business --> Workflow
    Workflow --> Audit
    Business --> TypeConge
    Business --> Demandes
    Business --> Soldes
    Business --> Historique
    Business --> JoursFeries
```

### Patterns de Développement

Le module congés suit strictement les patterns établis dans user-management-system:

#### Pattern Dialog vs Page

**Règle de décision basée sur la complexité**:
- **TypeConge**: 4 colonnes (nom, code, nb_jours_max, couleur) → **Dialog**
- **DemandeConge**: 8+ colonnes → **Page**
- **SoldeConge**: 6 colonnes → **Page**
- **JourFerie**: 3 colonnes (date, nom, pays) → **Dialog**



## Règles d'Interface Utilisateur

### Règle d'Emplacement des Pages

**OBLIGATOIRE**: Toutes les pages du module congés doivent être créées dans `src/pages/admin/hr/conges/` en suivant la structure:

```
src/pages/admin/hr/conges/
├── CongesPage.tsx                    # Liste des demandes (> 4 colonnes)
├── DemandeFormPage.tsx               # Formulaire demande (Page)
├── DemandeDetailPage.tsx             # Détail demande (Page)
├── SoldesPage.tsx                    # Liste des soldes (> 4 colonnes)
├── SoldeFormPage.tsx                 # Formulaire solde (Page)
├── TypesCongesPage.tsx               # Liste types (≤ 4 colonnes)
├── JoursFeriesPage.tsx               # Liste jours fériés (≤ 4 colonnes)
├── StatistiquesPage.tsx              # Statistiques et rapports
└── CalendrierPage.tsx                # Vue calendrier
```

### Structure des Composants

#### Composants Dialog (≤ 4 colonnes)

```typescript
// src/components/conges/TypeCongeDialog.tsx
const TypeCongeDialog: React.FC<TypeCongeDialogProps> = ({
  visible,
  onHide,
  typeConge,
  onSave
}) => {
  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={typeConge ? 'Modifier Type de Congé' : 'Nouveau Type de Congé'}
      style={{ width: '450px' }}
      modal
    >
      <Formik
        initialValues={getInitialValues(typeConge)}
        validationSchema={typeCongeValidationSchema}
        onSubmit={handleSubmit}
      >
        <Form className="space-y-4">
          <FormField name="nom" label="Nom" />
          <FormField name="code" label="Code" />
          <FormField name="nb_jours_max_par_an" label="Jours Max/An" type="number" />
          <FormField name="couleur" label="Couleur" type="color" />
          <FormField name="report_autorise" label="Report Autorisé" type="checkbox" />
          <FormField name="niveaux_validation" label="Niveaux Validation" type="number" />
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" label="Annuler" severity="secondary" onClick={onHide} />
            <Button type="submit" label={typeConge ? 'Modifier' : 'Créer'} />
          </div>
        </Form>
      </Formik>
    </Dialog>
  );
};
```

