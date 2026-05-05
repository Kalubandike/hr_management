import React from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Password } from 'primereact/password';
import { FileUpload, FileUploadHandlerEvent } from 'primereact/fileupload';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { userService } from '@/services/userAppService';
import { useEmployes } from '@/hooks/useUserApp';
import { User } from '@/types/user_app';

const userSchema = Yup.object().shape({
  email: Yup.string().email('Email invalide').required('Email requis'),
  nom: Yup.string().max(200, 'Maximum 200 caractères'),
  prenom: Yup.string().max(200, 'Maximum 200 caractères'),
  phone: Yup.string().max(20, 'Maximum 20 caractères'),
  employe_id: Yup.number().nullable(),
  is_active: Yup.boolean(),
  is_staff: Yup.boolean(),
  is_superuser: Yup.boolean(),
  password: Yup.string().when('isEdit', {
    is: false,
    then: (schema) => schema.required('Mot de passe requis').min(8, 'Minimum 8 caractères'),
    otherwise: (schema) => schema.min(8, 'Minimum 8 caractères'),
  }),
  confirmPassword: Yup.string().when('password', {
    is: (password: string) => password && password.length > 0,
    then: (schema) => schema.required('Confirmation requise').oneOf([Yup.ref('password')], 'Les mots de passe ne correspondent pas'),
    otherwise: (schema) => schema,
  }),
});

const UserFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const isEdit = Boolean(id);

  // Data hooks
  const { data: userData } = useQuery({
    queryKey: ['user', id],
    queryFn: () => userService.getById(Number(id)),
    enabled: isEdit,
  });

  const { employes } = useEmployes();

  const createMutation = useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur créé avec succès',
        life: 3000,
      }));
      navigate('/hr/users');
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la création de l\'utilisateur',
        life: 3000,
      }));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => userService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Utilisateur modifié avec succès',
        life: 3000,
      }));
      navigate('/hr/users');
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la modification de l\'utilisateur',
        life: 3000,
      }));
    },
  });

  const user = userData;

  // Options for dropdowns
  const employeOptions = [
    { label: 'Aucun employé lié', value: null },
    ...employes.map(employe => ({
      label: `${employe.nom} ${employe.prenom} - ${employe.poste?.group?.name || 'Sans poste'}`,
      value: employe.id,
    }))
  ];

  const handleSubmit = async (values: any) => {
    try {
      const formData = new FormData();
      
      // Add form fields
      Object.keys(values).forEach(key => {
        if (key !== 'confirmPassword' && key !== 'photo' && values[key] !== null && values[key] !== undefined) {
          if (key === 'password' && values[key] === '') {
            // Skip empty password for edit
            return;
          }
          formData.append(key, values[key]);
        }
      });

      // Add photo if selected
      if (values.photo) {
        formData.append('photo', values.photo);
      }

      if (isEdit) {
        updateMutation.mutate({ id: Number(id), data: formData as any });
      } else {
        createMutation.mutate(formData as any);
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const initialValues = {
    email: user?.email || '',
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    phone: user?.phone || '',
    employe_id: user?.employe_id || null,
    is_active: user?.is_active ?? true,
    is_staff: user?.is_staff || false,
    is_superuser: user?.is_superuser || false,
    password: '',
    confirmPassword: '',
    photo: null,
    isEdit,
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEdit ? 'Modifier Utilisateur' : 'Nouvel Utilisateur'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEdit ? 'Modifiez les informations de l\'utilisateur' : 'Créez un nouveau compte utilisateur'}
          </p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/administration/users/')}
        />
      </div>

      <div className="mx-auto">
        <Formik
          initialValues={initialValues}
          validationSchema={userSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, errors, touched, setFieldValue, values }) => (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Informations de base */}
                <Card title="Informations de Base" className="h-fit">
                  <div className="space-y-4">
                    <div className="flex flex-col">
                      <label htmlFor="email" className="font-medium">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as={InputText}
                        id="email"
                        name="email"
                        type="email"
                        className={errors.email && touched.email ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="email" component="small" className="p-error" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col">
                        <label htmlFor="nom" className="font-medium">Nom</label>
                        <Field
                          as={InputText}
                          id="nom"
                          name="nom"
                          className={errors.nom && touched.nom ? 'p-invalid' : ''}
                        />
                        <ErrorMessage name="nom" component="small" className="p-error" />
                      </div>

                      <div className="flex flex-col">
                        <label htmlFor="prenom" className="font-medium">Prénom</label>
                        <Field
                          as={InputText}
                          id="prenom"
                          name="prenom"
                          className={errors.prenom && touched.prenom ? 'p-invalid' : ''}
                        />
                        <ErrorMessage name="prenom" component="small" className="p-error" />
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="phone" className="font-medium">Téléphone</label>
                      <Field
                        as={InputText}
                        id="phone"
                        name="phone"
                        className={errors.phone && touched.phone ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="phone" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="employe_id" className="font-medium">Employé lié</label>
                      <Dropdown
                        id="employe_id"
                        name="employe_id"
                        value={values.employe_id}
                        options={employeOptions}
                        onChange={(e) => setFieldValue('employe_id', e.value)}
                        placeholder="Sélectionner un employé"
                        filter
                        showClear
                      />
                      <small className="text-muted-foreground/90">
                        Optionnel - Lie ce compte à un employé existant
                      </small>
                    </div>

                    <div className="flex flex-col">
                      <label className="font-medium mb-2 block">Photo de profil</label>
                      <FileUpload
                        mode="basic"
                        name="photo"
                        accept="image/*"
                        maxFileSize={2000000} // 2MB
                        customUpload
                        uploadHandler={(e: FileUploadHandlerEvent) => {
                          const file = e.files[0];
                          setFieldValue('photo', file);
                        }}
                        chooseLabel="Choisir une photo"
                        className="w-full"
                      />
                      <small className="text-muted-foreground/90">
                        Formats acceptés: JPG, PNG, GIF (max 2MB)
                      </small>
                    </div>
                  </div>
                </Card>

                {/* Sécurité et permissions */}
                <Card title="Sécurité et Permissions" className="h-fit">
                  <div className="space-y-4">
                    <div className="flex flex-col">
                      <label htmlFor="password" className="font-medium">
                        {isEdit ? 'Nouveau mot de passe' : 'Mot de passe'} 
                        {!isEdit && <span className="text-red-500"> *</span>}
                      </label>
                      <Password
                        id="password"
                        name="password"
                        value={values.password}
                        onChange={(e) => setFieldValue('password', e.target.value)}
                        toggleMask
                        className={errors.password && touched.password ? 'p-invalid' : ''}
                        placeholder={isEdit ? 'Laissez vide pour ne pas changer' : ''}
                      />
                      <ErrorMessage name="password" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="confirmPassword" className="font-medium">
                        Confirmer le mot de passe
                      </label>
                      <Password
                        id="confirmPassword"
                        name="confirmPassword"
                        value={values.confirmPassword}
                        onChange={(e) => setFieldValue('confirmPassword', e.target.value)}
                        toggleMask
                        feedback={false}
                        className={errors.confirmPassword && touched.confirmPassword ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="confirmPassword" component="small" className="p-error" />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Checkbox
                          inputId="is_active"
                          name="is_active"
                          checked={values.is_active}
                          onChange={(e) => setFieldValue('is_active', e.checked)}
                        />
                        <label htmlFor="is_active" className="ml-2 font-medium">
                          Compte actif
                        </label>
                      </div>
                      <small className="text-muted-foreground/90 block">
                        Les comptes inactifs ne peuvent pas se connecter
                      </small>

                      <div className="flex items-center">
                        <Checkbox
                          inputId="is_staff"
                          name="is_staff"
                          checked={values.is_staff}
                          onChange={(e) => setFieldValue('is_staff', e.checked)}
                        />
                        <label htmlFor="is_staff" className="ml-2 font-medium">
                          Membre du personnel (Staff)
                        </label>
                      </div>
                      <small className="text-muted-foreground/90 block">
                        Accès à l'interface d'administration
                      </small>

                      <div className="flex items-center">
                        <Checkbox
                          inputId="is_superuser"
                          name="is_superuser"
                          checked={values.is_superuser}
                          onChange={(e) => setFieldValue('is_superuser', e.checked)}
                        />
                        <label htmlFor="is_superuser" className="ml-2 font-medium">
                          Super utilisateur
                        </label>
                      </div>
                      <small className="text-muted-foreground/90 block">
                        Toutes les permissions sans les assigner explicitement
                      </small>
                    </div>

                    {(values.is_staff || values.is_superuser) && (
                      <Message
                        severity="warn"
                        text="Attention: Ces permissions donnent un accès étendu au système"
                      />
                    )}
                  </div>
                </Card>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                <Button
                  type="button"
                  label="Annuler"
                  severity="secondary"
                  onClick={() => navigate('/hr/users')}
                  disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
                />
                <Button
                  type="submit"
                  label={isEdit ? 'Modifier' : 'Créer'}
                  loading={isSubmitting || createMutation.isPending || updateMutation.isPending}
                />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default UserFormPage;