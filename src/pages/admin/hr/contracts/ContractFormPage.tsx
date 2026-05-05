import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useContrats, useEmployes } from '@/hooks/useUserApp';
import { contratService } from '@/services/userAppService';
import { SalaryCalculatorService } from '@/services/salaryCalculatorService';
import { 
  TYPE_CONTRAT_OPTIONS, 
  TYPE_SALAIRE_OPTIONS,
  SalaryCalculation 
} from '@/types/user_app';
import { formatCurrency } from '@/utils/formatters';

const ContractFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEdit = Boolean(id);

  // Create validation schema with translations
  const contratSchema = Yup.object().shape({
    employe_id: Yup.number().required(t('contract.validation.employee_required')),
    type_contrat: Yup.string().oneOf(['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT']).required(t('contract.validation.contract_type_required')),
    date_debut: Yup.date().required(t('contract.validation.start_date_required')),
    date_fin: Yup.date().nullable(),
    type_salaire: Yup.string().oneOf(['H', 'M']).required(t('contract.validation.salary_type_required')),
    salaire_base: Yup.number().positive(t('contract.validation.base_salary_positive')).required(t('contract.validation.base_salary_required')),
    devise: Yup.string().required(t('contract.validation.currency_required')),
    indemnite_logement: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    indemnite_deplacement: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    prime_fonction: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    autre_avantage: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    assurance_patronale: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    assurance_salariale: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    fpc_patronale: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    fpc_salariale: Yup.number().min(0, t('contract.validation.must_be_positive')).required(),
    statut: Yup.string().required(t('contract.validation.status_required')),
  });

  // State for real-time salary calculation
  const [salaryCalculation, setSalaryCalculation] = useState<SalaryCalculation | null>(null);
  const [calculationError, setCalculationError] = useState<string | null>(null);

  // Data hooks
  const { data: contratData } = useQuery({
    queryKey: ['contrat', id],
    queryFn: () => contratService.getById(Number(id)),
    enabled: isEdit,
  });
  
  const { createContrat, updateContrat, isCreating, isUpdating } = useContrats();
  const { employes } = useEmployes();

  const contrat = contratData;

  // Real-time salary calculation function
  const calculateSalaryInRealTime = (values: any) => {
    try {
      if (!values.salaire_base || values.salaire_base <= 0) {
        setSalaryCalculation(null);
        setCalculationError(null);
        return;
      }

      // Get employee data for number of children
      const selectedEmployee = employes.find(emp => emp.id === values.employe_id);
      const nombreEnfants = selectedEmployee?.nombre_enfants || 0;

      const calculationInput = {
        salaire_base: values.salaire_base || 0,
        indemnite_logement: values.indemnite_logement || 0,
        indemnite_deplacement: values.indemnite_deplacement || 0,
        prime_fonction: values.prime_fonction || 0,
        autre_avantage: values.autre_avantage || 0,
        assurance_patronale: values.assurance_patronale || 0,
        assurance_salariale: values.assurance_salariale || 0,
        fpc_patronale: values.fpc_patronale || 0,
        fpc_salariale: values.fpc_salariale || 0,
        nombre_enfants: nombreEnfants,
      };

      // Validate input
      const validationErrors = SalaryCalculatorService.validateInput(calculationInput);
      if (validationErrors.length > 0) {
        setCalculationError(validationErrors[0]);
        setSalaryCalculation(null);
        return;
      }

      // Calculate salary
      const calculation = SalaryCalculatorService.calculateSalary(calculationInput);
      setSalaryCalculation(calculation);
      setCalculationError(null);
    } catch (error) {
      console.error('Erreur lors du calcul de salaire:', error);
      setCalculationError(t('contract.salary_calculation.calculation_error'));
      setSalaryCalculation(null);
    }
  };

  // Effect to recalculate when employee changes
  useEffect(() => {
    if (contrat) {
      calculateSalaryInRealTime({
        salaire_base: contrat.salaire_base,
        indemnite_logement: contrat.indemnite_logement,
        indemnite_deplacement: contrat.indemnite_deplacement,
        prime_fonction: contrat.prime_fonction,
        autre_avantage: contrat.autre_avantage,
        assurance_patronale: contrat.assurance_patronale,
        assurance_salariale: contrat.assurance_salariale,
        fpc_patronale: contrat.fpc_patronale,
        fpc_salariale: contrat.fpc_salariale,
        employe_id: contrat.employe_id,
      });
    }
  }, [contrat, employes]);

  // Options for dropdowns
  const employeOptions = employes.map(employe => ({
    label: `${employe.nom} ${employe.prenom} - ${employe.poste?.group?.name || 'Sans poste'}`,
    value: employe.id,
  }));

  const deviseOptions = [
    { label: t('contract.currencies.usd'), value: 'USD' },
    { label: t('contract.currencies.bif'), value: 'BIF' },
    { label: t('contract.currencies.cdf'), value: 'CDF' },
    { label: t('contract.currencies.eur'), value: 'EUR' },
  ];

  const statutOptions = [
    { label: t('contract.status.active'), value: 'en_cours' },
    { label: t('contract.status.suspended'), value: 'suspendu' },
    { label: t('contract.status.expired'), value: 'expire' },
    { label: t('contract.status.terminated'), value: 'resilie' },
  ];

  const handleSubmit = async (values: any) => {
    try {
      // Convert dates to proper format
      const formattedValues = {
        ...values,
        date_debut: values.date_debut ? new Date(values.date_debut).toISOString().split('T')[0] : null,
        date_fin: values.date_fin ? new Date(values.date_fin).toISOString().split('T')[0] : null,
      };

      if (isEdit) {
        updateContrat({ id: Number(id), data: formattedValues });
      } else {
        createContrat(formattedValues);
      }
      
      navigate('/hr/contracts');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const initialValues = {
    employe_id: contrat?.employe_id || '',
    type_contrat: contrat?.type_contrat || '',
    date_debut: contrat?.date_debut ? new Date(contrat.date_debut) : null,
    date_fin: contrat?.date_fin ? new Date(contrat.date_fin) : null,
    type_salaire: contrat?.type_salaire || 'M',
    salaire_base: contrat?.salaire_base || 0,
    devise: contrat?.devise || 'USD',
    indemnite_logement: contrat?.indemnite_logement || 0,
    indemnite_deplacement: contrat?.indemnite_deplacement || 0,
    prime_fonction: contrat?.prime_fonction || 0,
    autre_avantage: contrat?.autre_avantage || 0,
    assurance_patronale: contrat?.assurance_patronale || 3.5,
    assurance_salariale: contrat?.assurance_salariale || 3.5,
    fpc_patronale: contrat?.fpc_patronale || 5,
    fpc_salariale: contrat?.fpc_salariale || 1,
    statut: contrat?.statut || 'en_cours',
    commentaire: contrat?.commentaire || '',
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEdit ? t('contract.form.edit_title') : t('contract.form.create_title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEdit ? t('contract.form.edit_description') : t('contract.form.create_description')}
          </p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/contracts/')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={contratSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              
              {/* Informations générales */}
              <Card title={t('contract.sections.general_info')} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="employe_id" className="font-medium">
                      {t('contract.form.employee')} <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="employe_id"
                      name="employe_id"
                      value={values.employe_id}
                      options={employeOptions}
                      onChange={(e) => {
                        setFieldValue('employe_id', e.value);
                        calculateSalaryInRealTime({ ...values, employe_id: e.value });
                      }}
                      placeholder={t('contract.form.select_employee')}
                      filter
                      className={errors.employe_id && touched.employe_id ? 'p-invalid' : ''}
                    />
                    <ErrorMessage name="employe_id" component="small" className="p-error" />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="type_contrat" className="font-medium">
                      {t('contract.form.contract_type')} <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="type_contrat"
                      name="type_contrat"
                      value={values.type_contrat}
                      options={TYPE_CONTRAT_OPTIONS}
                      onChange={(e) => setFieldValue('type_contrat', e.value)}
                      placeholder={t('contract.form.select_type')}
                      className={errors.type_contrat && touched.type_contrat ? 'p-invalid' : ''}
                    />
                    <ErrorMessage name="type_contrat" component="small" className="p-error" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="date_debut" className="font-medium">
                        {t('contract.form.start_date')} <span className="text-red-500">*</span>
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
                      <label htmlFor="date_fin" className="font-medium">{t('contract.form.end_date')}</label>
                      <Calendar
                        id="date_fin"
                        name="date_fin"
                        value={values.date_fin}
                        onChange={(e) => setFieldValue('date_fin', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="statut" className="font-medium">
                      {t('contract.form.status')} <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="statut"
                      name="statut"
                      value={values.statut}
                      options={statutOptions}
                      onChange={(e) => setFieldValue('statut', e.value)}
                      placeholder={t('contract.form.select_status')}
                      className={errors.statut && touched.statut ? 'p-invalid' : ''}
                    />
                    <ErrorMessage name="statut" component="small" className="p-error" />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="commentaire" className="font-medium">{t('contract.form.comment')}</label>
                    <Field
                      as={InputTextarea}
                      id="commentaire"
                      name="commentaire"
                      rows={3}
                    />
                  </div>
                </div>
              </Card>

              {/* Informations salariales */}
              <Card title={t('contract.sections.salary_info')} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="type_salaire" className="font-medium">
                        {t('contract.form.salary_type')} <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="type_salaire"
                        name="type_salaire"
                        value={values.type_salaire}
                        options={TYPE_SALAIRE_OPTIONS}
                        onChange={(e) => setFieldValue('type_salaire', e.value)}
                        className={errors.type_salaire && touched.type_salaire ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="type_salaire" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="devise" className="font-medium">
                        {t('contract.form.currency')} <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="devise"
                        name="devise"
                        value={values.devise}
                        options={deviseOptions}
                        onChange={(e) => setFieldValue('devise', e.value)}
                        className={errors.devise && touched.devise ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="devise" component="small" className="p-error" />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="salaire_base" className="font-medium">
                      {t('contract.form.salary_base')} <span className="text-red-500">*</span>
                    </label>
                    <InputNumber
                      id="salaire_base"
                      name="salaire_base"
                      value={values.salaire_base}
                      onValueChange={(e) => {
                        setFieldValue('salaire_base', e.value);
                        calculateSalaryInRealTime({ ...values, salaire_base: e.value });
                      }}
                      mode="currency"
                      currency={values.devise}
                      locale="fr-FR"
                      className={errors.salaire_base && touched.salaire_base ? 'p-invalid' : ''}
                    />
                    <ErrorMessage name="salaire_base" component="small" className="p-error" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="indemnite_logement" className="font-medium">
                        {t('contract.form.allowance_housing')}
                      </label>
                      <InputNumber
                        id="indemnite_logement"
                        name="indemnite_logement"
                        value={values.indemnite_logement}
                        onValueChange={(e) => {
                          setFieldValue('indemnite_logement', e.value);
                          calculateSalaryInRealTime({ ...values, indemnite_logement: e.value });
                        }}
                        suffix="%"
                        min={0}
                        max={100}
                      />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="indemnite_deplacement" className="font-medium">
                        {t('contract.form.allowance_transport')}
                      </label>
                      <InputNumber
                        id="indemnite_deplacement"
                        name="indemnite_deplacement"
                        value={values.indemnite_deplacement}
                        onValueChange={(e) => {
                          setFieldValue('indemnite_deplacement', e.value);
                          calculateSalaryInRealTime({ ...values, indemnite_deplacement: e.value });
                        }}
                        suffix="%"
                        min={0}
                        max={100}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="prime_fonction" className="font-medium">
                        {t('contract.form.function_bonus')}
                      </label>
                      <InputNumber
                        id="prime_fonction"
                        name="prime_fonction"
                        value={values.prime_fonction}
                        onValueChange={(e) => {
                          setFieldValue('prime_fonction', e.value);
                          calculateSalaryInRealTime({ ...values, prime_fonction: e.value });
                        }}
                        suffix="%"
                        min={0}
                        max={100}
                      />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="autre_avantage" className="font-medium">
                        {t('contract.form.benefits_other')}
                      </label>
                      <InputNumber
                        id="autre_avantage"
                        name="autre_avantage"
                        value={values.autre_avantage}
                        onValueChange={(e) => {
                          setFieldValue('autre_avantage', e.value);
                          calculateSalaryInRealTime({ ...values, autre_avantage: e.value });
                        }}
                        mode="currency"
                        currency={values.devise}
                        locale="fr-FR"
                      />
                    </div>
                  </div>
                </div>
              </Card>

              {/* Cotisations sociales */}
              <Card title={t('contract.sections.social_contributions')} className="h-fit lg:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="assurance_patronale" className="font-medium">
                      {t('contract.form.insurance_employer')}
                    </label>
                    <InputNumber
                      id="assurance_patronale"
                      name="assurance_patronale"
                      value={values.assurance_patronale}
                      onValueChange={(e) => {
                        setFieldValue('assurance_patronale', e.value);
                        calculateSalaryInRealTime({ ...values, assurance_patronale: e.value });
                      }}
                      suffix="%"
                      min={0}
                      max={100}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="assurance_salariale" className="font-medium">
                      {t('contract.form.insurance_employee')}
                    </label>
                    <InputNumber
                      id="assurance_salariale"
                      name="assurance_salariale"
                      value={values.assurance_salariale}
                      onValueChange={(e) => {
                        setFieldValue('assurance_salariale', e.value);
                        calculateSalaryInRealTime({ ...values, assurance_salariale: e.value });
                      }}
                      suffix="%"
                      min={0}
                      max={100}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="fpc_patronale" className="font-medium">
                      {t('contract.form.social_contributions_employer')}
                    </label>
                    <InputNumber
                      id="fpc_patronale"
                      name="fpc_patronale"
                      value={values.fpc_patronale}
                      onValueChange={(e) => {
                        setFieldValue('fpc_patronale', e.value);
                        calculateSalaryInRealTime({ ...values, fpc_patronale: e.value });
                      }}
                      suffix="%"
                      min={0}
                      max={100}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="fpc_salariale" className="font-medium">
                      {t('contract.form.social_contributions_employee')}
                    </label>
                    <InputNumber
                      id="fpc_salariale"
                      name="fpc_salariale"
                      value={values.fpc_salariale}
                      onValueChange={(e) => {
                        setFieldValue('fpc_salariale', e.value);
                        calculateSalaryInRealTime({ ...values, fpc_salariale: e.value });
                      }}
                      suffix="%"
                      min={0}
                      max={100}
                    />
                  </div>
                </div>
              </Card>

              {/* Calcul de salaire en temps réel */}
              {salaryCalculation && (
                <Card title={t('contract.salary_calculation.title')} className="h-fit lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Composants du salaire */}
                    <div>
                      <h4 className="font-semibold mb-3 text-emerald-700">{t('contract.salary_calculation.components')}</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.base_salary')}</span>
                          <span className="text-foreground font-medium">
                            {formatCurrency(salaryCalculation.salaire_base, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.housing_allowance')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.indemnite_logement, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.transport_allowance')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.indemnite_deplacement, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.function_bonus')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.indemnite_fonction, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.family_allowance')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.allocation_familiale, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.other_benefits')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.autres_avantages, values.devise)}
                          </span>
                        </div>
                        <Divider />
                        <div className="flex justify-between items-center bg-green-50 p-2 rounded">
                          <span className="font-bold text-green-800">{t('contract.salary_calculation.gross_salary')}</span>
                          <span className="text-green-800 font-bold">
                            {formatCurrency(salaryCalculation.salaire_brut, values.devise)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Retenues et charges */}
                    <div>
                      <h4 className="font-semibold mb-3 text-rose-700">{t('contract.salary_calculation.deductions')}</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.mfp_employee')}</span>
                          <span className="text-red-600">
                            -{formatCurrency(salaryCalculation.mfp_employe, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.inss_employee')}</span>
                          <span className="text-red-600">
                            -{formatCurrency(salaryCalculation.inss_employe, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.fpc_employee')}</span>
                          <span className="text-red-600">
                            -{formatCurrency(salaryCalculation.fpc_employe, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.ire_tax')}</span>
                          <span className="text-red-600">
                            -{formatCurrency(salaryCalculation.ire, values.devise)}
                          </span>
                        </div>
                        <Divider />
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.taxable_base')}</span>
                          <span className="text-foreground">
                            {formatCurrency(salaryCalculation.base_imposable, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('contract.salary_calculation.total_employer_charges')}</span>
                          <span className="text-orange-600">
                            {formatCurrency(salaryCalculation.total_charge_salariale - salaryCalculation.salaire_brut, values.devise)}
                          </span>
                        </div>
                        <Divider />
                        <div className="flex justify-between items-center bg-blue-50 p-2 rounded">
                          <span className="font-bold text-blue-800">{t('contract.salary_calculation.net_salary')}</span>
                          <span className="text-blue-800 font-bold">
                            {formatCurrency(salaryCalculation.salaire_net, values.devise)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center bg-orange-50 p-2 rounded">
                          <span className="font-bold text-orange-800">{t('contract.salary_calculation.employer_total_cost')}</span>
                          <span className="text-orange-800 font-bold">
                            {formatCurrency(salaryCalculation.total_charge_salariale, values.devise)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {calculationError && (
                <Card title={t('contract.salary_calculation.calculation_error')} className="h-fit lg:col-span-2">
                  <div className="text-red-600 text-center p-4">
                    <i className="pi pi-exclamation-triangle mr-2"></i>
                    {calculationError}
                  </div>
                </Card>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
              <Button
                type="button"
                label={t('actions.cancel')}
                severity="secondary"
                onClick={() => navigate('/hr/contracts')}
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
    </div>
  );
};

export default ContractFormPage;