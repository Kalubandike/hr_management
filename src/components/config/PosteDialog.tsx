import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { posteSchema } from '@/schemas/userAppSchemas';
import { Poste } from '@/types/user_app';
import { usePostes, useServices } from '@/hooks/useUserApp';
import { useTranslation } from 'react-i18next';

interface PosteDialogProps {
  visible: boolean;
  onHide: () => void;
  poste?: Poste | null;
  onSave?: () => void;
}

const PosteDialog: React.FC<PosteDialogProps> = ({ 
  visible, 
  onHide, 
  poste, 
  onSave 
}) => {
  const { t } = useTranslation();
  const { createPoste, updatePoste, isCreating, isUpdating } = usePostes();
  const { services } = useServices();
  const isEdit = Boolean(poste?.id);

  const handleSubmit = async (values: Partial<Poste>) => {
    try {
      if (isEdit) {
        updatePoste({ id: poste!.id, data: values });
      } else {
        createPoste(values);
      }
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? t('pages.postes.edit_poste') : t('pages.postes.new_poste')}
      visible={visible}
      onHide={onHide}
      style={{ width: '40rem' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          code: poste?.code || '',
          titre: poste?.titre || '',
          description: poste?.description || '',
          service_id: poste?.service_id || 0,
        }}
        validationSchema={posteSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form className="space-y-2">
            <div className="field">
              <label htmlFor="code" className="font-medium">
                {t('common.code')} <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="code"
                name="code"
                placeholder={t('pages.postes.code_placeholder')}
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
                placeholder={t('pages.postes.title_placeholder')}
                className={errors.titre && touched.titre ? 'p-invalid' : ''}
              />
              <ErrorMessage name="titre" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="service_id" className="font-medium">
                {t('common.service')} <span className="text-red-500">*</span>
              </label>
              <Dropdown
                id="service_id"
                name="service_id"
                value={values.service_id}
                options={services.map(s => ({ label: s.titre, value: s.id }))}
                onChange={(e) => setFieldValue('service_id', e.value)}
                placeholder={t('pages.postes.select_service')}
                className={errors.service_id && touched.service_id ? 'p-invalid' : ''}
              />
              <ErrorMessage name="service_id" component="small" className="p-error" />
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
                placeholder={t('pages.postes.description_placeholder')}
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

export default PosteDialog;
