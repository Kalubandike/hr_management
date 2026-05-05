import React, { useEffect, useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Formik, Form, ErrorMessage } from 'formik';
import { useNavigate } from 'react-router';
import AccessDenied from '@/common/AccessDenied';
import { useRetenues } from '@/hooks/usePaieApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { retenueEmployeValidationSchema } from '@/schemas/paieValidation';
import { DEDUCTION_TYPES, DeductionType } from '@/types/paie_app';
import { formatCurrency } from '@/utils/formatters';

const RetenueFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();

  // Check permissions
  const canCreate = hasPermission('retenue', 'create');

  const { createRetenue, isCreating } = useRetenues();
  const { employes } = useEmployes({ no_pagination: true });

  const [selectedEmployeId, setSelectedEmployeId] = useState<number | null>(null);
  const [employeeSalary, setEmployeeSalary] = useState<number | null>(null);
  const [maxDeduction, setMaxDeduction] = useState<number | null>(null);
  const [calculatedMonths, setCalculatedMonths] = useState<number | null>(null);

  // Access denied if no create permission
  if (!canCreate) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de créer des retenues">
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          onClick={() => navigate('/hr/paie/retenues')}
          className="p-button-secondary"
        />
      </AccessDenied>
    );
  }

  const employeOptions = employes.map((e) => ({ 
    label: `${e.nom} ${e.prenom}`, 
    value: e.id,
    salary: 0, // salaire_net not available in Employe
  }));

  const typeRetenueOptions = [
    { label: 'Avance sur salaire', value: DEDUCTION_TYPES.AVANCE_SALAIRE },
    { label: 'Prêt', value: DEDUCTION_TYPES.PRET },
    { label: 'Assurance', value: DEDUCTION_TYPES.ASSURANCE },
    { label: 'Syndicat', value: DEDUCTION_TYPES.SYNDICAT },
    { label: 'Autre', value: DEDUCTION_TYPES.AUTRE },
  ];

  const initialValues = {
    employe_id: null as number | null,
    type_retenue: null as DeductionType | null,
    description: '',
    montant_mensuel: 0,
    montant_total: 0,
    date_debut: null as Date | null,
    date_fin: null as Date | null,
    est_recurrente: false,
    banque_beneficiaire: '',
    compte_beneficiaire: '',
  };

  // Update employee salary when employee changes
  useEffect(() => {
    if (selectedEmployeId) {
      const employee = employes.find(e => e.id === selectedEmployeId);
      if (employee) {
        // salaire_net not available in Employe
        setEmployeeSalary(null);
        setMaxDeduction(null);
      } else {
        setEmployeeSalary(null);
        setMaxDeduction(null);
      }
    } else {
      setEmployeeSalary(null);
      setMaxDeduction(null);
    }
  }, [selectedEmployeId, employes]);

  const handleSubmit = async (values: typeof initialValues) => {
    if (!values.employe_id || !values.type_retenue || !values.date_debut) return;

    createRetenue({
      employe_id: values.employe_id,
      type_retenue: values.type_retenue,
      description: values.description,
      montant_mensuel: values.montant_mensuel,
      montant_total: values.montant_total,
      date_debut: values.date_debut.toISOString().split('T')[0],
      date_fin: values.date_fin ? values.date_fin.toISOString().split('T')[0] : undefined,
      est_recurrente: values.est_recurrente,
      banque_beneficiaire: values.banque_beneficiaire || undefined,
      compte_beneficiaire: values.compte_beneficiaire || undefined,
    });
    navigate('/hr/paie/retenues');
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Nouvelle retenue</h1>
          <p className="text-muted-foreground mt-1">Créer une nouvelle retenue sur salaire</p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/paie/retenues')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={retenueEmployeValidationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => {
          // Calculate number of months when amounts change
          useEffect(() => {
            if (values.montant_mensuel > 0 && values.montant_total > 0) {
              const months = Math.ceil(values.montant_total / values.montant_mensuel);
              setCalculatedMonths(months);
            } else {
              setCalculatedMonths(null);
            }
          }, [values.montant_mensuel, values.montant_total]);

          return (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Section 1: Informations générales */}
                <Card title="Informations générales" className="h-fit lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="employe_id" className="font-medium mb-2">
                        Employé <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="employe_id"
                        name="employe_id"
                        value={values.employe_id}
                        options={employeOptions}
                        onChange={(e) => {
                          setFieldValue('employe_id', e.value);
                          setSelectedEmployeId(e.value);
                        }}
                        placeholder="Sélectionner un employé"
                        filter
                        className={errors.employe_id && touched.employe_id ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="employe_id" component="small" className="p-error" />
                    </div>
                    
                    <div className="flex flex-col">
                      <label htmlFor="type_retenue" className="font-medium mb-2">
                        Type de retenue <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="type_retenue"
                        name="type_retenue"
                        value={values.type_retenue}
                        options={typeRetenueOptions}
                        onChange={(e) => setFieldValue('type_retenue', e.value)}
                        placeholder="Sélectionner un type"
                        className={errors.type_retenue && touched.type_retenue ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="type_retenue" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label className="font-medium mb-2">
                        Salaire net de l'employé
                      </label>
                      <div className="p-3 bg-muted rounded-md">
                        <span className="text-lg font-bold">
                          {employeeSalary !== null ? formatCurrency(employeeSalary) : '-'}
                        </span>
                      </div>
                      {maxDeduction !== null && (
                        <small className="text-muted-foreground mt-1">
                          Maximum autorisé (40%): {formatCurrency(maxDeduction)}
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 mt-4">
                    <div className="flex flex-col">
                      <label htmlFor="description" className="font-medium mb-2">
                        Description <span className="text-red-500">*</span>
                      </label>
                      <InputTextarea
                        id="description"
                        name="description"
                        value={values.description}
                        onChange={(e) => setFieldValue('description', e.target.value)}
                        rows={3}
                        placeholder="Description de la retenue"
                        className={errors.description && touched.description ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="description" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Section 2: Montants et dates */}
                <Card title="Montants et dates" className="h-fit">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="montant_mensuel" className="font-medium mb-2">
                        Montant mensuel (FC) <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="montant_mensuel"
                        name="montant_mensuel"
                        value={values.montant_mensuel}
                        onValueChange={(e) => setFieldValue('montant_mensuel', e.value || 0)}
                        mode="currency"
                        currency="CDF"
                        locale="fr-CD"
                        minFractionDigits={0}
                        maxFractionDigits={2}
                        className={errors.montant_mensuel && touched.montant_mensuel ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="montant_mensuel" component="small" className="p-error" />
                      {maxDeduction !== null && values.montant_mensuel > maxDeduction && (
                        <small className="text-red-500 mt-1">
                          ⚠️ Le montant dépasse 40% du salaire net ({formatCurrency(maxDeduction)})
                        </small>
                      )}
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="montant_total" className="font-medium mb-2">
                        Montant total (FC) <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="montant_total"
                        name="montant_total"
                        value={values.montant_total}
                        onValueChange={(e) => setFieldValue('montant_total', e.value || 0)}
                        mode="currency"
                        currency="CDF"
                        locale="fr-CD"
                        minFractionDigits={0}
                        maxFractionDigits={2}
                        className={errors.montant_total && touched.montant_total ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="montant_total" component="small" className="p-error" />
                    </div>

                    {calculatedMonths !== null && (
                      <div className="flex flex-col">
                        <label className="font-medium mb-2">
                          Nombre de mois (calculé)
                        </label>
                        <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                          <span className="text-lg font-bold text-blue-700">
                            {calculatedMonths} mois
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col">
                      <label htmlFor="date_debut" className="font-medium mb-2">
                        Date de début <span className="text-red-500">*</span>
                      </label>
                      <Calendar
                        id="date_debut"
                        name="date_debut"
                        value={values.date_debut}
                        onChange={(e) => setFieldValue('date_debut', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        className={errors.date_debut && touched.date_debut ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="date_debut" component="small" className="p-error" />
                    </div>
                    
                    <div className="flex flex-col">
                      <label htmlFor="date_fin" className="font-medium mb-2">
                        Date de fin
                      </label>
                      <Calendar
                        id="date_fin"
                        name="date_fin"
                        value={values.date_fin}
                        onChange={(e) => setFieldValue('date_fin', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        minDate={values.date_debut || undefined}
                        className={errors.date_fin && touched.date_fin ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="date_fin" component="small" className="p-error" />
                      <small className="text-muted-foreground mt-1">
                        Optionnel - Laissez vide si pas de date de fin
                      </small>
                    </div>
                  </div>
                </Card>

                {/* Section 3: Options */}
                <Card title="Options" className="h-fit">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        inputId="est_recurrente"
                        name="est_recurrente"
                        checked={values.est_recurrente}
                        onChange={(e) => setFieldValue('est_recurrente', !!e.checked)}
                      />
                      <label htmlFor="est_recurrente" className="font-medium">
                        Retenue récurrente
                      </label>
                    </div>
                    <small className="text-muted-foreground -mt-2">
                      Cochez si la retenue doit être appliquée automatiquement chaque mois
                    </small>

                    <div className="flex flex-col">
                      <label htmlFor="banque_beneficiaire" className="font-medium mb-2">
                        Banque bénéficiaire
                      </label>
                      <InputText
                        id="banque_beneficiaire"
                        name="banque_beneficiaire"
                        value={values.banque_beneficiaire}
                        onChange={(e) => setFieldValue('banque_beneficiaire', e.target.value)}
                        placeholder="Nom de la banque"
                      />
                      <small className="text-muted-foreground mt-1">
                        Optionnel - Pour les prêts ou assurances
                      </small>
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="compte_beneficiaire" className="font-medium mb-2">
                        Compte bénéficiaire
                      </label>
                      <InputText
                        id="compte_beneficiaire"
                        name="compte_beneficiaire"
                        value={values.compte_beneficiaire}
                        onChange={(e) => setFieldValue('compte_beneficiaire', e.target.value)}
                        placeholder="Numéro de compte"
                      />
                      <small className="text-muted-foreground mt-1">
                        Optionnel - Pour les prêts ou assurances
                      </small>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                <Button
                  type="button"
                  label="Annuler"
                  severity="secondary"
                  onClick={() => navigate('/hr/paie/retenues')}
                  disabled={isSubmitting || isCreating}
                />
                <Button
                  type="submit"
                  label="Enregistrer"
                  loading={isSubmitting || isCreating}
                  disabled={
                    !values.employe_id || 
                    !values.type_retenue || 
                    !values.date_debut ||
                    values.montant_mensuel <= 0 ||
                    values.montant_total <= 0 ||
                    (maxDeduction !== null && values.montant_mensuel > maxDeduction)
                  }
                />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default RetenueFormPage;
