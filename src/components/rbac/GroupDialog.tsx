import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputSwitch } from 'primereact/inputswitch';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { groupSchema } from '@/schemas/userAppSchemas';
import { Group } from '@/types/user_app';
import { useGroups } from '@/hooks/useUserApp';
import { useTranslation } from 'react-i18next';

interface GroupDialogProps {
  visible: boolean;
  onHide: () => void;
  group?: Group | null;
  onSave?: () => void;
}

const GroupDialog: React.FC<GroupDialogProps> = ({ 
  visible, 
  onHide, 
  group, 
  onSave 
}) => {
  const { createGroup, updateGroup, isCreating, isUpdating } = useGroups();
  const isEdit = Boolean(group?.id);

  const { t } = useTranslation();

  const handleSubmit = async (values: any) => {
    try {
      if (isEdit) {
        updateGroup({ id: group!.id, data: values });
      } else {
        createGroup(values);
      }
      onSave?.();
      onHide();
    } catch (error) {
      console.error('Error saving group:', error);
    }
  };

  return (
    <Dialog
      header={isEdit ? t('rbac.edit_group') : t('rbac.new_group')}
      visible={visible}
      onHide={onHide}
      style={{ width: '40rem' }}
      modal
      className="p-fluid"
    >
      <Formik
        initialValues={{
          code: group?.code || '',
          name: group?.name || '',
          description: group?.description || '',
          is_active: group?.is_active ?? true,
        }}
        validationSchema={groupSchema}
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
                placeholder={t('rbac.group_dialog.code_placeholder')}
                className={errors.code && touched.code ? 'p-invalid' : ''}
              />
              <ErrorMessage name="code" component="small" className="p-error" />
            </div>

            <div className="field">
              <label htmlFor="name" className="font-medium">
                {t('common.name')} <span className="text-red-500">*</span>
              </label>
              <Field
                as={InputText}
                id="name"
                name="name"
                placeholder={t('rbac.group_dialog.name_placeholder')}
                className={errors.name && touched.name ? 'p-invalid' : ''}
              />
              <ErrorMessage name="name" component="small" className="p-error" />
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
                placeholder={t('rbac.group_dialog.description_placeholder')}
                className={errors.description && touched.description ? 'p-invalid' : ''}
              />
              <ErrorMessage name="description" component="small" className="p-error" />
            </div>

            <div className="field">
              <div className="flex align-items-center">
                <InputSwitch
                  id="is_active"
                  checked={values.is_active}
                  onChange={(e) => setFieldValue('is_active', e.value)}
                />
                <label htmlFor="is_active" className="ml-2 font-medium">
                  {t('pages.groups.active')}
                </label>
              </div>
              <small className="text-muted-foreground">
                {t('rbac.group_dialog.inactive_help')}
              </small>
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

export default GroupDialog;