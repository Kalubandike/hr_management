import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { serviceSchema } from '@/schemas/userAppSchemas';
import { Service } from '@/types/user_app';
import { useServices } from '@/hooks/useUserApp';
import { useTranslation } from 'react-i18next';

interface ServiceDialogProps {
  visible: boolean;
  onHide: () => void;
  service?: Service | null;
  onSave?: () => void;
}

const ServiceDialog: React.FC<ServiceDialogProps> = ({ 
  visible, 
  onHide, 
  service, 
  onSave 
}) => {
  const { t } = useTranslation();
  const { createService, updateService, isCreating, isUpdating } = useServices();
  const isEdit = Boolean(service?.id);

  const handleSubmit = async (values: any) => {
    try {
      if (isEdit) {
        updateService({ id: service!.id, data: values });
      } else {
        createService(values);
      }
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? t('services.edit_service') : t('services.new_service')}
      visible={visible}
      onHide={onHide}
      style={{ width: '40rem' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          code: service?.code || '',
          titre: service?.titre || '',
          description: service?.description || '',
        }}
        validationSchema={serviceSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched }) => (
          <Form className="space-y-2">
            <div className="field">
              <label htmlFor="code" className="font-medium">
                {t('common.code')} <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="code"
                name="code"
                placeholder={t('services.form.code_placeholder')}
                className={errors.code && touched.code ? 'p-invalid' : ''}
              />
              <ErrorMessage name="code" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="titre" className="font-medium">
                {t('common.title')} <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="titre"
                name="titre"
                placeholder={t('services.form.title_placeholder')}
                className={errors.titre && touched.titre ? 'p-invalid' : ''}
              />
              <ErrorMessage name="titre" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="description" className="font-medium">
                {t('common.description')}
              </label>
              <Field
                as={InputTextarea}
                id="description"
                name="description"
                rows={3}
                placeholder={t('services.form.description_placeholder')}
                className={errors.description && touched.description ? 'p-invalid' : ''}
              />
              <ErrorMessage name="description" component="small" className="p-error" />
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                label={t('actions.cancel')}
                severity="secondary"
                onClick={onHide}
                disabled={isSubmitting || isCreating || isUpdating}
              />
              <Button
                type="submit"
                label={isEdit ? t('actions.edit') : t('actions.create')}
                loading={isSubmitting || isCreating || isUpdating}
              />
            </div>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default ServiceDialog;
