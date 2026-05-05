import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { JourFerie } from '@/types/conge_app';
import { useJoursFeries } from '@/hooks/useCongeApp';
import { jourFerieValidationSchema } from '@/schemas/congeValidation';

interface JourFerieDialogProps {
  visible: boolean;
  onHide: () => void;
  jourFerie?: JourFerie | null;
  onSave?: () => void;
}

const JourFerieDialog: React.FC<JourFerieDialogProps> = ({ 
  visible, 
  onHide, 
  jourFerie, 
  onSave 
}) => {
  const { createJourFerie, updateJourFerie, isCreating, isUpdating } = useJoursFeries();
  const isEdit = Boolean(jourFerie?.id);

  const handleSubmit = async (values: any) => {
    try {
      // Format date to YYYY-MM-DD
      const formattedValues = {
        ...values,
        date: values.date instanceof Date 
          ? values.date.toISOString().split('T')[0]
          : values.date,
      };

      if (isEdit) {
        updateJourFerie({ id: jourFerie!.id, data: formattedValues });
      } else {
        createJourFerie(formattedValues);
      }
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? 'Modifier Jour Férié' : 'Nouveau Jour Férié'}
      visible={visible}
      onHide={onHide}
      style={{ width: '500px' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          date: jourFerie?.date ? new Date(jourFerie.date) : new Date(),
          nom: jourFerie?.nom || '',
          pays: jourFerie?.pays || '',
          recurrent: jourFerie?.recurrent ?? false,
          description: jourFerie?.description || '',
        }}
        validationSchema={jourFerieValidationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="field">
              <label htmlFor="date" className="font-medium">
                Date <span className="text-red-500">*</span>
              </label>
              <Calendar
                id="date"
                value={values.date}
                onChange={(e) => setFieldValue('date', e.value)}
                dateFormat="dd/mm/yy"
                showIcon
                className={errors.date && touched.date ? 'p-invalid' : ''}
              />
              <ErrorMessage name="date" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="nom" className="font-medium">
                Nom <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="nom"
                name="nom"
                placeholder="Ex: Jour de l'An"
                className={errors.nom && touched.nom ? 'p-invalid' : ''}
              />
              <ErrorMessage name="nom" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="pays" className="font-medium">
                Pays <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="pays"
                name="pays"
                placeholder="Ex: France"
                className={errors.pays && touched.pays ? 'p-invalid' : ''}
              />
              <ErrorMessage name="pays" component="small" className="p-error" />
            </div>

            <div className="field-checkbox">
              <Checkbox
                inputId="recurrent"
                checked={values.recurrent}
                onChange={(e) => setFieldValue('recurrent', e.checked)}
              />
              <label htmlFor="recurrent" className="ml-2">
                Jour férié récurrent (se répète chaque année)
              </label>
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
                placeholder="Description optionnelle du jour férié"
                className={errors.description && touched.description ? 'p-invalid' : ''}
              />
              <ErrorMessage name="description" component="small" className="p-error" />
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

export default JourFerieDialog;
