import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Formik, Form } from 'formik';
import { Button } from 'primereact/button';
import StepIndicator from '@/components/employees/StepIndicator';
import EmployeeInfoStep from '@/components/employees/EmployeeInfoStep';
import ContractInfoStep from '@/components/employees/ContractInfoStep';
import DocumentsStep from '@/components/employees/DocumentsStep';
import {
  multiStepInitialValues,
  CompleteEmployeeCreationData,
  employeeStepValidationSchema,
  contractStepValidationSchema
} from '@/schemas/multiStepEmployeeValidation';
import { useCompleteEmployeeCreation } from '@/hooks/useUserApp';

const EmployeeMultiStepCreationPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitError, setSubmitError] = useState(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { createCompleteEmployee, isCreating } = useCompleteEmployeeCreation();

  const steps = [
    {
      number: 1,
      title: t('employee.step1.title', 'Informations Employé'),
      description: t('employee.step1.description', 'Données personnelles et contact'),
      icon: 'pi pi-user'
    },
    {
      number: 2,
      title: t('employee.step2.title', 'Contrat'),
      description: t('employee.step2.description', "Conditions d'emploi et salaire"),
      icon: 'pi pi-file-edit'
    },
    {
      number: 3,
      title: t('employee.step3.title', 'Documents'),
      description: t('employee.step3.description', 'Fichiers et pièces jointes'),
      icon: 'pi pi-upload'
    }
  ];

  /**
   * Validates the current step using Yup and injects errors into Formik via setFieldError.
   * Returns true if valid, false otherwise.
   */
  const validateStep = async (
    values: CompleteEmployeeCreationData,
    step: number,
    setFieldError: (field: string, message: string) => void
  ): Promise<boolean> => {
    try {
      switch (step) {
        case 1:
          await employeeStepValidationSchema.validate(values.employee, { abortEarly: false });
          return true;
        case 2:
          await contractStepValidationSchema.validate(values.contract, { abortEarly: false });
          return true;
        case 3:
          // Documents are optional
          return true;
        default:
          return false;
      }
    } catch (error: any) {
      if (error.inner) {
        // Inject each field error into Formik so it renders inline
        const prefix = step === 1 ? 'employee' : 'contract';
        error.inner.forEach((err: any) => {
          if (err.path) {
            setFieldError(`${prefix}.${err.path}`, err.message);
          }
        });
      }
      return false;
    }
  };

  const handleNext = async (
    values: CompleteEmployeeCreationData,
    setFieldError: (field: string, message: string) => void
  ) => {
    const isValid = await validateStep(values, currentStep, setFieldError);
    if (isValid) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((s) => s - 1);
  };

  const handleFinalSubmit = async (
    values: CompleteEmployeeCreationData,
    setFieldError: (field: string, message: string) => void,
    setSubmitting: (isSubmitting: boolean) => void
  ) => {
    setSubmitting(true);
    try {
      // Re-validate all required steps before submission
      const step1Valid = await validateStep(values, 1, setFieldError);
      const step2Valid = await validateStep(values, 2, setFieldError);

      if (!step1Valid || !step2Valid) {
        // Errors are already injected into Formik fields — no toast needed
        return;
      }

      createCompleteEmployee(values);
      navigate('/hr/employees/');
    } catch (error: any) {
      // Surface a top-level submission error on a sentinel field
      setSubmitError(error.message || t('employee.creation_failed', "Échec de la création de l'employé"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('employee.create_complete_title', "Création Complète d'Employé")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('employee.create_complete_description', 'Processus guidé en 3 étapes pour créer un employé complet')}
          </p>
        </div>
        <Button
          label={t('actions.back', 'Retour')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/employees/')}
        />
      </div>

      {/* Step indicator */}
      <StepIndicator steps={steps} currentStep={currentStep} />

      <Formik
        initialValues={multiStepInitialValues}
        onSubmit={() => {
          /* submission is triggered manually via handleFinalSubmit */
        }}
        enableReinitialize
      >
        {({ values, setFieldValue, setFieldError, errors, touched, isSubmitting, setSubmitting }) => (
          <Form>
            {/* Top-level submission error banner */}
            {submitError && (
              <div className="mb-4 rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {submitError}
              </div>
            )}

            <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
              {currentStep === 1 && (
                <EmployeeInfoStep
                  values={values.employee}
                  setFieldValue={setFieldValue}
                  errors={errors.employee}
                  touched={touched.employee}
                  onNext={() => handleNext(values, setFieldError)}
                  onBack={() => navigate('/hr/employees/')}
                />
              )}
              {currentStep === 2 && (
                <ContractInfoStep
                  values={values.contract}
                  setFieldValue={setFieldValue}
                  errors={errors.contract}
                  touched={touched.contract}
                  onNext={() => handleNext(values, setFieldError)}
                  onBack={handleBack}
                />
              )}
              {currentStep === 3 && (
                <DocumentsStep
                  values={values.documents}
                  setFieldValue={setFieldValue}
                  employeeData={values.employee}
                  contractData={values.contract}
                  onBack={handleBack}
                  onSubmit={() => handleFinalSubmit(values, setFieldError, setSubmitting)}
                  isSubmitting={isCreating}
                />
              )}
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EmployeeMultiStepCreationPage;