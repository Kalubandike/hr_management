import React, { useEffect } from 'react';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useParams, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import AccessDenied from '@/common/AccessDenied';
import { useSoldesConges, useTypesConges } from '@/hooks/useCongeApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { soldeCongeService } from '@/services/congeAppService';
import { soldeCongeValidationSchema } from '@/schemas/congeValidation';
import { SoldeConge } from '@/types/conge_app';

const SoldeFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  const isEdit = Boolean(id);

  // Check permissions (Exigence 7.1, 7.4)
  const canManageSoldes = hasPermission('conge', 'manage_soldes');

  // Data hooks
  const { data: soldeData } = useQuery({
    queryKey: ['solde', id],
    queryFn: () => soldeCongeService.getById(Number(id)),
    enabled: isEdit,
  });

  const { createSolde, updateSolde, isCreating, isUpdating } = useSoldesConges();
  
  // Get types for dropdown (no pagination)
  const { typesConges } = useTypesConges({ no_pagination: true });
  
  // Get employees for dropdown (no pagination)
  const { employes } = useEmployes({ no_pagination: true });

  // Access denied if no manage permission
  if (!canManageSoldes) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de gérer les soldes de congés" />
    );
  }

  const solde = soldeData as SoldeConge | undefined;

  // Options for dropdowns
  const employeOptions = employes.map(emp => ({
    label: `${emp.nom} ${emp.prenom} - ${emp.poste?.group?.name || 'Sans poste'}`,
    value: emp.id,
  }));

  const typeCongeOptions = typesConges.map(type => ({
    label: type.nom,
    value: type.id,
  }));

  // Generate year options (current year ± 5 years)
  const currentYear = new Date().getFullYear();
  const anneeOptions = Array.from({ length: 11 }, (_, i) => {
    const year = currentYear - 5 + i;
    return { label: year.toString(), value: year };
  });

  const handleSubmit = async (values: any) => {
    const data = {
      employe_id: values.employe_id,
      type_conge_id: values.type_conge_id,
      annee: values.annee,
      jours_acquis: values.jours_acquis,
      jours_reportes: values.jours_reportes || 0,
      jours_utilises: values.jours_utilises || 0,
    };

    if (isEdit) {
      updateSolde({ id: Number(id), data }, {
        onSuccess: () => navigate('/hr/conges/soldes'),
      });
    } else {
      createSolde(data, {
        onSuccess: () => navigate('/hr/conges/soldes'),
      });
    }
  };

  const initialValues = {
    employe_id: solde?.employe_id || null,
    type_conge_id: solde?.type_conge_id || null,
    annee: solde?.annee || currentYear,
    jours_acquis: solde?.jours_acquis || 0,
    jours_reportes: solde?.jours_reportes || 0,
    jours_utilises: solde?.jours_utilises || 0,
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEdit ? 'Modifier Solde de Congé' : 'Nouveau Solde de Congé'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEdit ? 'Modifiez les informations du solde de congé' : 'Créez un nouveau solde de congé'}
          </p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/conges/soldes')}
        />
      </div>

      <div className="mx-auto max-w-4xl">
        <Formik
          initialValues={initialValues}
          validationSchema={soldeCongeValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, errors, touched, setFieldValue, values }) => {
            // Calculate solde disponible (Exigence 4.6)
            const soldeDisponible = (values.jours_acquis + values.jours_reportes) - values.jours_utilises;
            
            // Validate jours utilisés (Exigence 4.2)
            const joursUtilisesValid = values.jours_utilises <= (values.jours_acquis + values.jours_reportes);

            return (
              <Form>
                <div className="space-y-4">
                  
                  {/* Section 1: Identification (Exigence 4.1) */}
                  <Card title="Identification" className="h-fit">
                    <div className="space-y-4">
                      <div className="flex flex-col">
                        <label htmlFor="employe_id" className="font-medium mb-2">
                          Employé <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                          id="employe_id"
                          name="employe_id"
                          value={values.employe_id}
                          options={employeOptions}
                          onChange={(e) => setFieldValue('employe_id', e.value)}
                          placeholder="Sélectionner un employé"
                          filter
                          className={errors.employe_id && touched.employe_id ? 'p-invalid' : ''}
                          disabled={isEdit}
                        />
                        <ErrorMessage name="employe_id" component="small" className="p-error" />
                        {isEdit && (
                          <small className="text-muted-foreground/90 mt-1">
                            L'employé ne peut pas être modifié après création
                          </small>
                        )}
                      </div>

                      <div className="flex flex-col">
                        <label htmlFor="type_conge_id" className="font-medium mb-2">
                          Type de congé <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                          id="type_conge_id"
                          name="type_conge_id"
                          value={values.type_conge_id}
                          options={typeCongeOptions}
                          onChange={(e) => setFieldValue('type_conge_id', e.value)}
                          placeholder="Sélectionner un type de congé"
                          className={errors.type_conge_id && touched.type_conge_id ? 'p-invalid' : ''}
                          disabled={isEdit}
                        />
                        <ErrorMessage name="type_conge_id" component="small" className="p-error" />
                        {isEdit && (
                          <small className="text-muted-foreground/90 mt-1">
                            Le type de congé ne peut pas être modifié après création
                          </small>
                        )}
                      </div>

                      <div className="flex flex-col">
                        <label htmlFor="annee" className="font-medium mb-2">
                          Année <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                          id="annee"
                          name="annee"
                          value={values.annee}
                          options={anneeOptions}
                          onChange={(e) => setFieldValue('annee', e.value)}
                          placeholder="Sélectionner une année"
                          className={errors.annee && touched.annee ? 'p-invalid' : ''}
                          disabled={isEdit}
                        />
                        <ErrorMessage name="annee" component="small" className="p-error" />
                        {isEdit && (
                          <small className="text-muted-foreground/90 mt-1">
                            L'année ne peut pas être modifiée après création
                          </small>
                        )}
                      </div>
                    </div>
                  </Card>

                  {/* Section 2: Soldes (Exigence 4.2) */}
                  <Card title="Soldes" className="h-fit">
                    <div className="space-y-4">
                      <div className="flex flex-col">
                        <label htmlFor="jours_acquis" className="font-medium mb-2">
                          Jours acquis <span className="text-red-500">*</span>
                        </label>
                        <InputNumber
                          id="jours_acquis"
                          name="jours_acquis"
                          value={values.jours_acquis}
                          onValueChange={(e) => setFieldValue('jours_acquis', e.value || 0)}
                          min={0}
                          max={365}
                          showButtons
                          className={errors.jours_acquis && touched.jours_acquis ? 'p-invalid' : ''}
                        />
                        <ErrorMessage name="jours_acquis" component="small" className="p-error" />
                        <small className="text-muted-foreground/90 mt-1">
                          Nombre de jours de congé acquis pour cette année
                        </small>
                      </div>

                      <div className="flex flex-col">
                        <label htmlFor="jours_reportes" className="font-medium mb-2">
                          Jours reportés
                        </label>
                        <InputNumber
                          id="jours_reportes"
                          name="jours_reportes"
                          value={values.jours_reportes}
                          onValueChange={(e) => setFieldValue('jours_reportes', e.value || 0)}
                          min={0}
                          max={365}
                          showButtons
                          className={errors.jours_reportes && touched.jours_reportes ? 'p-invalid' : ''}
                        />
                        <ErrorMessage name="jours_reportes" component="small" className="p-error" />
                        <small className="text-muted-foreground/90 mt-1">
                          Nombre de jours reportés de l'année précédente
                        </small>
                      </div>

                      <div className="flex flex-col">
                        <label htmlFor="jours_utilises" className="font-medium mb-2">
                          Jours utilisés
                        </label>
                        <InputNumber
                          id="jours_utilises"
                          name="jours_utilises"
                          value={values.jours_utilises}
                          onValueChange={(e) => setFieldValue('jours_utilises', e.value || 0)}
                          min={0}
                          max={values.jours_acquis + values.jours_reportes}
                          showButtons
                          className={errors.jours_utilises && touched.jours_utilises ? 'p-invalid' : ''}
                        />
                        <ErrorMessage name="jours_utilises" component="small" className="p-error" />
                        <small className="text-muted-foreground/90 mt-1">
                          Nombre de jours déjà utilisés (mis à jour automatiquement lors des validations)
                        </small>
                        {!joursUtilisesValid && (
                          <Message
                            severity="error"
                            text="Les jours utilisés ne peuvent pas dépasser les jours acquis + reportés"
                            className="mt-2"
                          />
                        )}
                      </div>
                    </div>
                  </Card>

                  {/* Section 3: Calcul automatique (Exigence 4.6) */}
                  <Card title="Solde Disponible" className="h-fit">
                    <div className="space-y-4">
                      <div className="bg-muted/30 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-muted-foreground">Jours acquis:</span>
                          <span className="font-semibold">{values.jours_acquis}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-muted-foreground">Jours reportés:</span>
                          <span className="font-semibold">{values.jours_reportes}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-muted-foreground">Jours utilisés:</span>
                          <span className="font-semibold text-orange-600">-{values.jours_utilises}</span>
                        </div>
                        <div className="border-t border-border pt-2 mt-2">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-medium">Solde disponible:</span>
                            <span className={`text-2xl font-bold ${soldeDisponible >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {soldeDisponible}
                            </span>
                          </div>
                        </div>
                      </div>
                      <small className="text-muted-foreground/90 block">
                        Le solde disponible est calculé automatiquement: (Jours acquis + Jours reportés) - Jours utilisés
                      </small>
                    </div>
                  </Card>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                  <Button
                    type="button"
                    label="Annuler"
                    severity="secondary"
                    onClick={() => navigate('/hr/conges/soldes')}
                    disabled={isSubmitting || isCreating || isUpdating}
                  />
                  <Button
                    type="submit"
                    label={isEdit ? 'Modifier' : 'Créer'}
                    loading={isSubmitting || isCreating || isUpdating}
                    disabled={!joursUtilisesValid}
                  />
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default SoldeFormPage;
