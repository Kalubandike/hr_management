import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Checkbox } from 'primereact/checkbox';
import { ColorPicker } from 'primereact/colorpicker';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { TypeConge } from '@/types/conge_app';
import { useTypesConges } from '@/hooks/useCongeApp';
import { typeCongeValidationSchema } from '@/schemas/congeValidation';

interface TypeCongeDialogProps {
  visible: boolean;
  onHide: () => void;
  typeConge?: TypeConge | null;
  onSave?: () => void;
}

const TypeCongeDialog: React.FC<TypeCongeDialogProps> = ({ 
  visible, 
  onHide, 
  typeConge, 
  onSave 
}) => {
  const { createTypeConge, updateTypeConge, isCreating, isUpdating } = useTypesConges();
  const isEdit = Boolean(typeConge?.id);

  const handleSubmit = async (values: any) => {
    try {
      // Ensure couleur is in hex format
      const formattedValues = {
        ...values,
        couleur: values.couleur.startsWith('#') ? values.couleur : `#${values.couleur}`,
      };

      if (isEdit) {
        updateTypeConge({ id: typeConge!.id, data: formattedValues });
      } else {
        createTypeConge(formattedValues);
      }
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? 'Modifier Type de Congé' : 'Nouveau Type de Congé'}
      visible={visible}
      onHide={onHide}
      style={{ width: '500px' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          nom: typeConge?.nom || '',
          code: typeConge?.code || '',
          description: typeConge?.description || '',
          nb_jours_max_par_an: typeConge?.nb_jours_max_par_an || 30,
          report_autorise: typeConge?.report_autorise ?? true,
          niveaux_validation: typeConge?.niveaux_validation || 1,
          couleur: typeConge?.couleur?.replace('#', '') || '3B82F6',
          is_active: typeConge?.is_active ?? true,
        }}
        validationSchema={typeCongeValidationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="field">
              <label htmlFor="nom" className="font-medium">
                Nom <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="nom"
                name="nom"
                placeholder="Ex: Congé Annuel"
                className={errors.nom && touched.nom ? 'p-invalid' : ''}
              />
              <ErrorMessage name="nom" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="code" className="font-medium">
                Code <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="code"
                name="code"
                placeholder="Ex: CA"
                className={errors.code && touched.code ? 'p-invalid' : ''}
              />
              <ErrorMessage name="code" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="description" className="font-medium">
                Description
              </label>
              <Field
                as={InputTextarea}
                id="description"
                name="description"
                rows={2}
                placeholder="Description du type de congé"
                className={errors.description && touched.description ? 'p-invalid' : ''}
              />
              <ErrorMessage name="description" component="small" className="p-error" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="field">
                <label htmlFor="nb_jours_max_par_an" className="font-medium">
                  Jours max/an <span className="text-red-500">*</span>
                </label>
                <InputNumber
                  id="nb_jours_max_par_an"
                  value={values.nb_jours_max_par_an}
                  onValueChange={(e) => setFieldValue('nb_jours_max_par_an', e.value)}
                  min={0}
                  max={365}
                  showButtons
                  className={errors.nb_jours_max_par_an && touched.nb_jours_max_par_an ? 'p-invalid' : ''}
                />
                <ErrorMessage name="nb_jours_max_par_an" component="small" className="p-error" />
              </div>

              <div className="field">
                <label htmlFor="niveaux_validation" className="font-medium">
                  Niveaux validation <span className="text-red-500">*</span>
                </label>
                <InputNumber
                  id="niveaux_validation"
                  value={values.niveaux_validation}
                  onValueChange={(e) => setFieldValue('niveaux_validation', e.value)}
                  min={1}
                  max={5}
                  showButtons
                  className={errors.niveaux_validation && touched.niveaux_validation ? 'p-invalid' : ''}
                />
                <ErrorMessage name="niveaux_validation" component="small" className="p-error" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="couleur" className="font-medium">
                Couleur <span className="text-red-500">*</span>
              </label>
              <div className="flex align-items-center gap-2">
                <ColorPicker
                  id="couleur"
                  value={values.couleur}
                  onChange={(e) => setFieldValue('couleur', e.value)}
                  format="hex"
                />
                <InputText
                  value={`#${values.couleur}`}
                  readOnly
                  className="flex-1"
                />
              </div>
              <ErrorMessage name="couleur" component="small" className="p-error" />
            </div>

            <div className="field-checkbox">
              <Checkbox
                inputId="report_autorise"
                checked={values.report_autorise}
                onChange={(e) => setFieldValue('report_autorise', e.checked)}
              />
              <label htmlFor="report_autorise" className="ml-2">
                Report autorisé sur l'année suivante
              </label>
            </div>

            <div className="field-checkbox">
              <Checkbox
                inputId="is_active"
                checked={values.is_active}
                onChange={(e) => setFieldValue('is_active', e.checked)}
              />
              <label htmlFor="is_active" className="ml-2">
                Type de congé actif
              </label>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                label="Annuler"
                severity="secondary"
                onClick={onHide}
                disabled={isSubmitting || isCreating || isUpdating}
              />
              <Button
                type="submit"
                label={isEdit ? 'Modifier' : 'Créer'}
                loading={isSubmitting || isCreating || isUpdating}
              />
            </div>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default TypeCongeDialog;
