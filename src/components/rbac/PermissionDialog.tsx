import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Permission } from '@/types/user_app';

interface PermissionDialogProps {
  visible: boolean;
  onHide: () => void;
  permission?: Permission | null;
  onSave?: () => void;
}

const permissionSchema = Yup.object().shape({
  name: Yup.string().required('Nom requis').max(255, 'Maximum 255 caractères'),
  codename: Yup.string().required('Nom de code requis').max(100, 'Maximum 100 caractères'),
  resource: Yup.string().required('Ressource requise').max(100, 'Maximum 100 caractères'),
  action: Yup.string().required('Action requise').oneOf(['CREATE', 'READ', 'UPDATE', 'DELETE'], 'Action invalide'),
  description: Yup.string().max(2000, 'Maximum 2000 caractères'),
});

// Resource options - these would typically come from the backend
const resourceOptions = [
  { label: 'Employés', value: 'employe' },
  { label: 'Contrats', value: 'contrat' },
  { label: 'Documents', value: 'document' },
  { label: 'Services', value: 'service' },
  { label: 'Postes', value: 'poste' },
  { label: 'Utilisateurs', value: 'user' },
  { label: 'Groupes', value: 'group' },
  { label: 'Permissions', value: 'permission' },
  { label: 'Audit', value: 'audit' },
  { label: 'Rapports', value: 'report' },
];

// Action options
const actionOptions = [
  { label: 'Créer', value: 'CREATE' },
  { label: 'Lire', value: 'READ' },
  { label: 'Modifier', value: 'UPDATE' },
  { label: 'Supprimer', value: 'DELETE' },
];

const PermissionDialog: React.FC<PermissionDialogProps> = ({ 
  visible, 
  onHide, 
  permission, 
  onSave 
}) => {
  const isEdit = Boolean(permission?.id);

  const handleSubmit = async (values: any) => {
    try {
      // Note: Permissions are typically read-only in most systems
      // This dialog is mainly for viewing permission details
      // If creation/editing is needed, implement the API calls here
      console.log('Permission data:', values);
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? 'Détails de la Permission' : 'Nouvelle Permission'}
      visible={visible}
      onHide={onHide}
      style={{ width: '40rem' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          name: permission?.name || '',
          codename: permission?.codename || '',
          resource: permission?.resource || '',
          action: permission?.action || '',
          description: permission?.description || '',
        }}
        validationSchema={permissionSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="field">
              <label htmlFor="name" className="font-medium">
                Nom <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="name"
                name="name"
                placeholder="Ex: Peut créer des employés"
                className={errors.name && touched.name ? 'p-invalid' : ''}
                disabled={isEdit} // Permissions are typically read-only
              />
              <ErrorMessage name="name" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="codename" className="font-medium">
                Nom de code <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="codename"
                name="codename"
                placeholder="Ex: add_employe"
                className={errors.codename && touched.codename ? 'p-invalid' : ''}
                disabled={isEdit}
              />
              <ErrorMessage name="codename" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="resource" className="font-medium">
                Ressource <span className="text-red-500">*</span>
              </label>
              <Dropdown
                id="resource"
                name="resource"
                value={values.resource}
                options={resourceOptions}
                onChange={(e) => setFieldValue('resource', e.value)}
                placeholder="Sélectionner une ressource"
                className={errors.resource && touched.resource ? 'p-invalid' : ''}
                disabled={isEdit}
              />
              <ErrorMessage name="resource" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="action" className="font-medium">
                Action <span className="text-red-500">*</span>
              </label>
              <Dropdown
                id="action"
                name="action"
                value={values.action}
                options={actionOptions}
                onChange={(e) => setFieldValue('action', e.value)}
                placeholder="Sélectionner une action"
                className={errors.action && touched.action ? 'p-invalid' : ''}
                disabled={isEdit}
              />
              <ErrorMessage name="action" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="description" className="font-medium">
                Description
              </label>
              <Field
                as={InputTextarea}
                id="description"
                name="description"
                rows={3}
                placeholder="Description détaillée de la permission"
                className={errors.description && touched.description ? 'p-invalid' : ''}
                disabled={isEdit}
              />
              <ErrorMessage name="description" component="small" className="p-error" />
            </div>

            {isEdit && (
              <div className="bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400">
                <p className="text-sm text-blue-700">
                  <i className="pi pi-info-circle mr-2"></i>
                  Les permissions sont généralement gérées par le système et ne peuvent pas être modifiées directement.
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                label={isEdit ? 'Fermer' : 'Annuler'}
                severity="secondary"
                onClick={onHide}
                disabled={isSubmitting}
              />
              {!isEdit && (
                <Button
                  type="submit"
                  label="Créer"
                  loading={isSubmitting}
                />
              )}
            </div>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default PermissionDialog;