import React from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Formik, Form } from 'formik';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useUsers, useGroups, useUserGroups } from '@/hooks/useUserApp';
import { UserGroup, User, Group } from '@/types/user_app';

interface UserGroupDialogProps {
  visible: boolean;
  onHide: () => void;
  userGroup?: UserGroup | null;
  onSave: () => void;
}

const UserGroupDialog: React.FC<UserGroupDialogProps> = ({
  visible,
  onHide,
  userGroup,
  onSave,
}) => {
  const { t } = useTranslation();
  const { users } = useUsers();
  const { groups } = useGroups();
  const { assignUserToGroup, updateUserGroup } = useUserGroups();

  const isEdit = Boolean(userGroup);

  const validationSchema = yup.object({
    user_id: yup.number().required(t('rbac.user_group.validation.user_required')),
    group_id: yup.number().required(t('rbac.user_group.validation.group_required')),
    is_active: yup.boolean(),
  });

  const initialValues = {
    user_id: userGroup?.user_id || '',
    group_id: userGroup?.group_id || '',
    is_active: userGroup?.is_active ?? true,
  };

  const userOptions = users.map((user: User) => ({
    label: user.email + (user.nom && user.prenom ? ` (${user.nom} ${user.prenom})` : ''),
    value: user.id,
  }));

  const groupOptions = groups.map((group: Group) => ({
    label: `${group.code} - ${group.name}`,
    value: group.id,
  }));

  const handleSubmit = (values: { user_id: number; group_id: number; is_active: boolean }) => {
    try {
      if (isEdit && userGroup) {
        updateUserGroup({
          id: userGroup.id,
          data: {
            user_id: values.user_id,
            group_id: values.group_id,
            is_active: values.is_active,
          }
        });
      } else {
        assignUserToGroup({
          user_id: values.user_id,
          group_id: values.group_id,
          is_active: values.is_active,
        });
      }
      onSave();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={isEdit ? 'Modifier l\'assignation' : 'Nouvelle assignation utilisateur-groupe'}
      style={{ width: '40rem' }}
      modal
    >
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, setFieldValue, isSubmitting }) => (
          <Form className="space-y-4">
            <div>
              <label htmlFor="user" className="block text-sm font-medium mb-2">
                Utilisateur *
              </label>
              <Dropdown
                id="user"
                value={values.user_id}
                options={userOptions}
                onChange={(e) => setFieldValue('user', e.value)}
                placeholder="Sélectionner un utilisateur"
                className={`w-full ${errors.user_id && touched.user_id ? 'p-invalid' : ''}`}
                filter
                disabled={isEdit} // Ne pas permettre de changer l'utilisateur en édition
              />
              {errors.user_id && touched.user_id && (
                <small className="text-red-500">{String(errors.user_id)}</small>
              )}
            </div>

            <div>
              <label htmlFor="group" className="block text-sm font-medium mb-2">
                Groupe *
              </label>
              <Dropdown
                id="group"
                value={values.group_id}
                options={groupOptions}
                onChange={(e) => setFieldValue('group', e.value)}
                placeholder="Sélectionner un groupe"
                className={`w-full ${errors.group_id && touched.group_id ? 'p-invalid' : ''}`}
                filter
                disabled={isEdit} // Ne pas permettre de changer le groupe en édition
              />
              {errors.group_id && touched.group_id && (
                <small className="text-red-500">{String(errors.group_id)}</small>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="is_active"
                checked={values.is_active}
                onChange={(e) => setFieldValue('is_active', e.checked)}
              />
              <label htmlFor="is_active" className="text-sm font-medium">
                Assignation active
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                label="Annuler"
                severity="secondary"
                onClick={onHide}
                disabled={isSubmitting}
              />
              <Button
                type="submit"
                label={isEdit ? 'Modifier' : 'Assigner'}
                loading={isSubmitting}
              />
            </div>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default UserGroupDialog;