# Pattern: Dialog CRUD

## Vue d'ensemble

Le pattern Dialog CRUD est utilisé pour créer, modifier et afficher des entités dans une boîte de dialogue modale. Ce pattern est cohérent dans toute l'application et facilite la maintenance.

## Structure

```
src/
├── components/
│   └── [module]/
│       └── [Entity]Dialog.tsx
└── pages/
    └── [module]/
        └── [Entity]Page.tsx
```

## Exemple Complet : ServiceDialog

### 1. Composant Dialog

```typescript
import React, { useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Service } from '@/types/user_app';

interface ServiceDialogProps {
  visible: boolean;
  onHide: () => void;
  service?: Service | null;
  onSave: (data: Partial<Service>) => void;
  isSaving?: boolean;
}

const ServiceDialog: React.FC<ServiceDialogProps> = ({
  visible,
  onHide,
  service,
  onSave,
  isSaving = false,
}) => {
  // Formik pour la gestion du formulaire
  const formik = useFormik({
    initialValues: {
      code: '',
      titre: '',
      description: '',
    },
    validationSchema: Yup.object({
      code: Yup.string()
        .required('Le code est requis')
        .max(20, 'Maximum 20 caractères'),
      titre: Yup.string()
        .required('Le titre est requis')
        .max(100, 'Maximum 100 caractères'),
      description: Yup.string()
        .max(500, 'Maximum 500 caractères'),
    }),
    onSubmit: (values) => {
      onSave(values);
    },
  });

  // Réinitialiser le formulaire quand le dialog s'ouvre/ferme
  useEffect(() => {
    if (visible) {
      if (service) {
        formik.setValues({
          code: service.code,
          titre: service.titre,
          description: service.description || '',
        });
      } else {
        formik.resetForm();
      }
    }
  }, [visible, service]);

  const handleHide = () => {
    formik.resetForm();
    onHide();
  };

  const dialogFooter = (
    <div className="flex justify-end gap-2">
      <Button
        label="Annuler"
        icon="pi pi-times"
        severity="secondary"
        onClick={handleHide}
        disabled={isSaving}
      />
      <Button
        label="Enregistrer"
        icon="pi pi-check"
        onClick={() => formik.handleSubmit()}
        loading={isSaving}
      />
    </div>
  );

  return (
    <Dialog
      header={service ? 'Modifier le service' : 'Nouveau service'}
      visible={visible}
      onHide={handleHide}
      style={{ width: '500px' }}
      footer={dialogFooter}
      modal
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        {/* Code */}
        <div>
          <label htmlFor="code" className="block text-sm font-medium mb-2">
            Code *
          </label>
          <InputText
            id="code"
            name="code"
            value={formik.values.code}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full ${formik.touched.code && formik.errors.code ? 'p-invalid' : ''}`}
            placeholder="Ex: SRV001"
          />
          {formik.touched.code && formik.errors.code && (
            <small className="text-red-600">{formik.errors.code}</small>
          )}
        </div>

        {/* Titre */}
        <div>
          <label htmlFor="titre" className="block text-sm font-medium mb-2">
            Titre *
          </label>
          <InputText
            id="titre"
            name="titre"
            value={formik.values.titre}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full ${formik.touched.titre && formik.errors.titre ? 'p-invalid' : ''}`}
            placeholder="Ex: Service Informatique"
          />
          {formik.touched.titre && formik.errors.titre && (
            <small className="text-red-600">{formik.errors.titre}</small>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-2">
            Description
          </label>
          <InputTextarea
            id="description"
            name="description"
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            rows={4}
            className="w-full"
            placeholder="Description du service..."
          />
          {formik.touched.description && formik.errors.description && (
            <small className="text-red-600">{formik.errors.description}</small>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default ServiceDialog;
```

### 2. Utilisation dans la Page

```typescript
import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import ServiceDialog from '@/components/config/ServiceDialog';
import { useServices } from '@/hooks/useUserApp';
import { Service } from '@/types/user_app';

const ServicesPage: React.FC = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const {
    services,
    isLoading,
    createService,
    updateService,
    deleteService,
    isCreating,
    isUpdating,
    isDeleting,
  } = useServices();

  const handleCreate = () => {
    setSelectedService(null);
    setShowDialog(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setShowDialog(true);
  };

  const handleSave = (data: Partial<Service>) => {
    if (selectedService) {
      updateService({ id: selectedService.id, data });
    } else {
      createService(data);
    }
    setShowDialog(false);
  };

  const handleDelete = (service: Service) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer le service "${service.titre}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteService(service.id),
    });
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header avec bouton Create */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Services</h1>
        <Button
          label="Nouveau service"
          icon="pi pi-plus"
          onClick={handleCreate}
        />
      </div>

      {/* Table avec actions Edit/Delete */}
      {/* ... */}

      {/* Dialog */}
      <ServiceDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        service={selectedService}
        onSave={handleSave}
        isSaving={isCreating || isUpdating}
      />
    </div>
  );
};
```

## Bonnes Pratiques

### 1. Validation avec Yup

```typescript
const validationSchema = Yup.object({
  code: Yup.string()
    .required('Le code est requis')
    .matches(/^[A-Z0-9]+$/, 'Seulement lettres majuscules et chiffres')
    .max(20, 'Maximum 20 caractères'),
  email: Yup.string()
    .email('Email invalide')
    .required('L\'email est requis'),
  age: Yup.number()
    .min(18, 'Minimum 18 ans')
    .max(65, 'Maximum 65 ans'),
});
```

### 2. Gestion des États de Chargement

```typescript
// Dans le Dialog
<Button
  label="Enregistrer"
  loading={isSaving}
  disabled={!formik.isValid || isSaving}
/>

// Dans la Page
const isSaving = isCreating || isUpdating;
```

### 3. Réinitialisation du Formulaire

```typescript
useEffect(() => {
  if (visible) {
    if (entity) {
      // Mode édition : charger les données
      formik.setValues(entity);
    } else {
      // Mode création : réinitialiser
      formik.resetForm();
    }
  }
}, [visible, entity]);
```

### 4. Gestion des Erreurs

```typescript
// Dans le hook
const createMutation = useMutation({
  mutationFn: serviceService.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['services'] });
    dispatch(setToastAction({
      severity: 'success',
      summary: 'Succès',
      detail: 'Service créé avec succès',
    }));
  },
  onError: (error: any) => {
    dispatch(setToastAction({
      severity: 'error',
      summary: 'Erreur',
      detail: error.message || 'Erreur lors de la création',
    }));
  },
});
```

### 5. Confirmation de Suppression

```typescript
const handleDelete = (entity: Entity) => {
  confirmDialog({
    message: `Êtes-vous sûr de vouloir supprimer "${entity.name}" ?`,
    header: 'Confirmation de suppression',
    icon: 'pi pi-exclamation-triangle',
    acceptClassName: 'p-button-danger',
    acceptLabel: 'Supprimer',
    rejectLabel: 'Annuler',
    accept: () => deleteEntity(entity.id),
  });
};
```

## Checklist

- [ ] Dialog avec header dynamique (Nouveau/Modifier)
- [ ] Formik pour la gestion du formulaire
- [ ] Validation Yup avec messages d'erreur
- [ ] Réinitialisation du formulaire à l'ouverture/fermeture
- [ ] États de chargement (loading, disabled)
- [ ] Footer avec boutons Annuler/Enregistrer
- [ ] Gestion des erreurs avec Toast
- [ ] Confirmation avant suppression
- [ ] Invalidation du cache après mutation
- [ ] Types TypeScript stricts

## Variantes

### Dialog avec Relations

Pour les entités avec relations (ex: Poste avec Service) :

```typescript
// Ajouter un Dropdown pour la relation
<div>
  <label>Service *</label>
  <Dropdown
    value={formik.values.service_id}
    options={services.map(s => ({ label: s.titre, value: s.id }))}
    onChange={(e) => formik.setFieldValue('service_id', e.value)}
    placeholder="Sélectionner un service"
    className="w-full"
    filter
  />
</div>
```

### Dialog Multi-Step

Pour les formulaires complexes, utiliser TabView :

```typescript
<TabView activeIndex={activeStep} onTabChange={(e) => setActiveStep(e.index)}>
  <TabPanel header="Informations de base">
    {/* Step 1 fields */}
  </TabPanel>
  <TabPanel header="Détails">
    {/* Step 2 fields */}
  </TabPanel>
</TabView>
```
