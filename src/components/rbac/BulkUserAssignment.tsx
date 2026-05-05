import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { MultiSelect } from 'primereact/multiselect';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { Formik, Form } from 'formik';
import * as yup from 'yup';
import { useUsers, useGroups, useUserGroups } from '@/hooks/useUserApp';
import { User, Group } from '@/types/user_app';

interface BulkUserAssignmentProps {
  visible: boolean;
  onHide: () => void;
  onSave: () => void;
}

const validationSchema = yup.object({
  users: yup.array().min(1, 'Au moins un utilisateur doit être sélectionné'),
  groups: yup.array().min(1, 'Au moins un groupe doit être sélectionné'),
});

const BulkUserAssignment: React.FC<BulkUserAssignmentProps> = ({
  visible,
  onHide,
  onSave,
}) => {
  const { users } = useUsers();
  const { groups } = useGroups();
  const { userGroups, bulkAssignUsersToGroups } = useUserGroups();
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<Group[]>([]);
  const [previewMode, setPreviewMode] = useState(false);

  const initialValues = {
    users: [],
    groups: [],
    is_active: true,
    replace_existing: false,
  };

  const userOptions = users.map((user: User) => ({
    label: user.email + (user.nom && user.prenom ? ` (${user.nom} ${user.prenom})` : ''),
    value: user.id,
    user: user,
  }));

  const groupOptions = groups.map((group: Group) => ({
    label: `${group.code} - ${group.name}`,
    value: group.id,
    group: group,
  }));

  // Generate preview of assignments
  const generatePreview = (userIds: number[], groupIds: number[]) => {
    const preview = [];
    for (const userId of userIds) {
      for (const groupId of groupIds) {
        const user = users.find((u: User) => u.id === userId);
        const group = groups.find((g: Group) => g.id === groupId);
        const existingAssignment = userGroups.find(
          (ug) => (ug.user as any) === userId && (ug.group as any) === groupId
        );
        
        if (user && group) {
          preview.push({
            id: `${userId}-${groupId}`,
            user,
            group,
            status: existingAssignment 
              ? (existingAssignment.is_active ? 'Existe (Actif)' : 'Existe (Inactif)')
              : 'Nouveau',
            existing: Boolean(existingAssignment),
            active: existingAssignment?.is_active || false,
          });
        }
      }
    }
    return preview;
  };

  const handlePreview = (values: { users: number[]; groups: number[] }) => {
    setSelectedUsers(users.filter((u: User) => values.users.includes(u.id)));
    setSelectedGroups(groups.filter((g: Group) => values.groups.includes(g.id)));
    setPreviewMode(true);
  };

  const handleSubmit = (values: { users: number[]; groups: number[]; is_active: boolean; replace_existing: boolean }) => {
    try {
      bulkAssignUsersToGroups({
        user_ids: values.users,
        group_ids: values.groups,
        is_active: values.is_active,
        replace_existing: values.replace_existing,
      });
      onSave();
      setPreviewMode(false);
    } catch (error) {
      console.error('Erreur lors de l\'assignation en masse:', error);
    }
  };

  const previewData = generatePreview(
    selectedUsers.map(u => u.id),
    selectedGroups.map(g => g.id)
  );

  const statusBodyTemplate = (rowData: any) => {
    const severity = rowData.existing 
      ? (rowData.active ? 'success' : 'warning')
      : 'info';
    
    return <Tag value={rowData.status} severity={severity} />;
  };

  const userBodyTemplate = (rowData: any) => (
    <div>
      <div className="font-medium">{rowData.user.email}</div>
      {rowData.user.nom && rowData.user.prenom && (
        <small className="text-muted-foreground">
          {rowData.user.nom} {rowData.user.prenom}
        </small>
      )}
    </div>
  );

  const groupBodyTemplate = (rowData: any) => (
    <div>
      <div className="font-medium">{rowData.group.code}</div>
      <small className="text-muted-foreground">{rowData.group.name}</small>
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={() => {
        onHide();
        setPreviewMode(false);
      }}
      header="Assignation en Masse"
      style={{ width: previewMode ? '80vw' : '600px' }}
      modal
      maximizable={previewMode}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, setFieldValue, isSubmitting }) => (
          <Form className="space-y-4">
            {!previewMode ? (
              <>
                <div>
                  <label htmlFor="users" className="block text-sm font-medium mb-2">
                    Utilisateurs *
                  </label>
                  <MultiSelect
                    id="users"
                    value={values.users}
                    options={userOptions}
                    onChange={(e) => setFieldValue('users', e.value)}
                    placeholder="Sélectionner les utilisateurs"
                    className={`w-full ${errors.users && touched.users ? 'p-invalid' : ''}`}
                    filter
                    display="chip"
                    maxSelectedLabels={3}
                  />
                  {errors.users && touched.users && (
                    <small className="text-red-500">{String(errors.users)}</small>
                  )}
                </div>

                <div>
                  <label htmlFor="groups" className="block text-sm font-medium mb-2">
                    Groupes *
                  </label>
                  <MultiSelect
                    id="groups"
                    value={values.groups}
                    options={groupOptions}
                    onChange={(e) => setFieldValue('groups', e.value)}
                    placeholder="Sélectionner les groupes"
                    className={`w-full ${errors.groups && touched.groups ? 'p-invalid' : ''}`}
                    filter
                    display="chip"
                    maxSelectedLabels={3}
                  />
                  {errors.groups && touched.groups && (
                    <small className="text-red-500">{String(errors.groups)}</small>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="is_active"
                      checked={values.is_active}
                      onChange={(e) => setFieldValue('is_active', e.checked)}
                    />
                    <label htmlFor="is_active" className="text-sm font-medium">
                      Assignations actives
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="replace_existing"
                      checked={values.replace_existing}
                      onChange={(e) => setFieldValue('replace_existing', e.checked)}
                    />
                    <label htmlFor="replace_existing" className="text-sm font-medium">
                      Remplacer les assignations existantes
                    </label>
                  </div>
                </div>

                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Aperçu:</strong> {values.users.length} utilisateur(s) × {values.groups.length} groupe(s) = {values.users.length * values.groups.length} assignation(s)
                  </p>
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
                    type="button"
                    label="Aperçu"
                    severity="info"
                    onClick={() => handlePreview(values)}
                    disabled={!values.users.length || !values.groups.length}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">
                    Aperçu des Assignations ({previewData.length})
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Vérifiez les assignations avant de confirmer l'opération.
                  </p>
                </div>

                <div className="max-h-96 overflow-auto">
                  <DataTable
                    value={previewData}
                    size="small"
                    stripedRows
                  >
                    <Column
                      field="user"
                      header="Utilisateur"
                      body={userBodyTemplate}
                    />
                    <Column
                      field="group"
                      header="Groupe"
                      body={groupBodyTemplate}
                    />
                    <Column
                      field="status"
                      header="Statut"
                      body={statusBodyTemplate}
                    />
                  </DataTable>
                </div>

                <div className="flex justify-between pt-4">
                  <Button
                    type="button"
                    label="Retour"
                    severity="secondary"
                    onClick={() => setPreviewMode(false)}
                    disabled={isSubmitting}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      label="Annuler"
                      severity="secondary"
                      onClick={onHide}
                      disabled={isSubmitting}
                    />
                    <Button
                      type="submit"
                      label="Confirmer les Assignations"
                      loading={isSubmitting}
                    />
                  </div>
                </div>
              </>
            )}
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default BulkUserAssignment;