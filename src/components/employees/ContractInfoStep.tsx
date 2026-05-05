import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { 
  TYPE_CONTRAT_OPTIONS, 
  TYPE_SALAIRE_OPTIONS
} from '@/types/user_app';
import { CompleteEmployeeCreationData } from '@/schemas/multiStepEmployeeValidation';

interface ContractInfoStepProps {
  values: CompleteEmployeeCreationData["contract"];
  setFieldValue: (field: string, value: unknown) => void;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onNext: () => void;
  onBack: () => void;
}

interface SalaryCalculation {
  salaire_brut: number;
  mfp_patron: number;
  inss_pa_pension: number;
  inss_pa_risque: number;
  mfp_employe: number;
  inss_employe: number;
  fpc_patron: number;
  fpc_employe: number;
  total_charge_salariale: number;
  base_imposable: number;
  ire: number;
  salaire_net: number;
}

/** Renders a red error message from the errors prop directly. */
const FieldError = ({ error }: { error?: string }) =>
  error ? <small className="p-error block mt-1">{error}</small> : null;

const ContractInfoStep: React.FC<ContractInfoStepProps> = ({
  values,
  setFieldValue,
  errors,
  onNext,
  onBack
}) => {
  const { t } = useTranslation();
  const [salaryCalculation, setSalaryCalculation] = useState<SalaryCalculation | null>(null);

  const currencyOptions = [
    { label: t('contract.currency_usd'), value: 'USD' },
    { label: t('contract.currency_eur'), value: 'EUR' },
    { label: t('contract.currency_cdf'), value: 'CDF' }
  ];

  /** Returns the p-invalid class when an error exists for the field. */
  const invalid = (field: string) => (errors?.[field] ? 'p-invalid' : '');

  const calculateSalary = useCallback(() => {
    if (!values.salaire_base || values.salaire_base <= 0) {
      setSalaryCalculation(null);
      return;
    }

    const salaireBase = values.salaire_base;
    const indemniteLogement = salaireBase * ((values.indemnite_logement || 0) / 100);
    const indemniteDeplacement = salaireBase * ((values.indemnite_deplacement || 0) / 100);
    const indemnitefonction = salaireBase * ((values.prime_fonction || 0) / 100);
    const allocationFamiliale = 0;
    const autresAvantages = values.autre_avantage || 0;

    const salaireBrut =
      salaireBase + indemniteLogement + indemniteDeplacement +
      indemnitefonction + allocationFamiliale + autresAvantages;

    const mfpPatron = (salaireBrut - indemniteLogement) * ((values.assurance_patronale || 0) / 100);
    const inssPaPension = Math.min(salaireBrut * 0.06, 27000);
    const inssPaRisque = Math.min(salaireBrut * 0.06, 2400);
    const fpcPatron = salaireBrut * ((values.fpc_patronale || 0) / 100);

    const mfpEmploye = (salaireBrut - indemniteLogement) * ((values.assurance_salariale || 0) / 100);
    const inssEmploye = Math.min(salaireBrut * 0.04, 18000);
    const fpcEmploye = salaireBrut * ((values.fpc_salariale || 0) / 100);

    const totalChargeSalariale =
      salaireBrut + inssPaPension + inssPaRisque + mfpPatron + fpcPatron;

    const baseImposable =
      salaireBrut - indemniteLogement - indemniteDeplacement -
      indemnitefonction - mfpEmploye - inssEmploye;

    let ire = 0;
    if (baseImposable > 150000) {
      if (baseImposable <= 300000) {
        ire = (baseImposable - 150000) * 0.2;
      } else {
        ire = (baseImposable - 300000) * 0.3 + 30000;
      }
    }

    const salaireNet = salaireBrut - mfpEmploye - inssEmploye - ire - fpcEmploye;

    setSalaryCalculation({
      salaire_brut: salaireBrut,
      mfp_patron: mfpPatron,
      inss_pa_pension: inssPaPension,
      inss_pa_risque: inssPaRisque,
      mfp_employe: mfpEmploye,
      inss_employe: inssEmploye,
      fpc_patron: fpcPatron,
      fpc_employe: fpcEmploye,
      total_charge_salariale: totalChargeSalariale,
      base_imposable: baseImposable,
      ire,
      salaire_net: salaireNet
    });
  }, [
    values.salaire_base,
    values.indemnite_logement,
    values.indemnite_deplacement,
    values.prime_fonction,
    values.autre_avantage,
    values.assurance_patronale,
    values.assurance_salariale,
    values.fpc_patronale,
    values.fpc_salariale
  ]);

  useEffect(() => {
    calculateSalary();
  }, [calculateSalary]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: values.devise || 'USD'
    }).format(amount);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">
        {t('employee.step2.title', 'Informations Contrat')}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations de Base du Contrat */}
        <Card title={t('contract.basic_info', 'Informations de Base')} className="h-full">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.type', 'Type de contrat')} <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.type_contrat}
                onChange={(e) => setFieldValue('contract.type_contrat', e.value)}
                options={TYPE_CONTRAT_OPTIONS}
                className={`w-full ${invalid('type_contrat')}`}
                placeholder={t('contract.select_type', 'Sélectionnez le type')}
              />
              <FieldError error={errors?.type_contrat} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.start_date', 'Date de début')} <span className="text-red-500">*</span>
              </label>
              <Calendar
                value={values.date_debut ? new Date(values.date_debut) : null}
                onChange={(e) => setFieldValue('contract.date_debut', e.value)}
                dateFormat="dd/mm/yy"
                className={`w-full ${invalid('date_debut')}`}
                placeholder={t('contract.select_start_date', 'Sélectionnez la date')}
                showIcon
              />
              <FieldError error={errors?.date_debut} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.end_date', 'Date de fin')}{' '}
                {values.type_contrat !== 'PERMANENT' && <span className="text-red-500">*</span>}
              </label>
              <Calendar
                value={values.date_fin ? new Date(values.date_fin) : null}
                onChange={(e) => setFieldValue('contract.date_fin', e.value)}
                dateFormat="dd/mm/yy"
                className={`w-full ${invalid('date_fin')}`}
                placeholder={t('contract.select_end_date', 'Sélectionnez la date')}
                minDate={values.date_debut ? new Date(values.date_debut) : undefined}
                showIcon
                disabled={values.type_contrat === 'PERMANENT'}
              />
              <FieldError error={errors?.date_fin} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.salary_type', 'Type de salaire')} <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.type_salaire}
                onChange={(e) => setFieldValue('contract.type_salaire', e.value)}
                options={TYPE_SALAIRE_OPTIONS}
                className={`w-full ${invalid('type_salaire')}`}
                placeholder={t('contract.select_salary_type', 'Sélectionnez le type')}
              />
              <FieldError error={errors?.type_salaire} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.comments', 'Commentaires')}
              </label>
              <InputTextarea
                value={values.commentaire || ''}
                onChange={(e) => setFieldValue('contract.commentaire', e.target.value)}
                className="w-full"
                rows={4}
                placeholder={t('contract.enter_comments', 'Commentaires sur le contrat...')}
              />
            </div>
          </div>
        </Card>

        {/* Informations Salariales */}
        <Card title={t('contract.salary_info', 'Informations Salariales')} className="h-full">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.currency', 'Devise')} <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.devise}
                onChange={(e) => setFieldValue('contract.devise', e.value)}
                options={currencyOptions}
                className={`w-full ${invalid('devise')}`}
                placeholder={t('contract.select_currency', 'Sélectionnez la devise')}
              />
              <FieldError error={errors?.devise} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.base_salary', 'Salaire de base')} <span className="text-red-500">*</span>
              </label>
              <InputNumber
                value={values.salaire_base}
                onValueChange={(e) => setFieldValue('contract.salaire_base', e.value || 0)}
                mode="currency"
                currency={values.devise || 'USD'}
                locale="fr-FR"
                className={`w-full ${invalid('salaire_base')}`}
                placeholder={t('contract.enter_base_salary', 'Entrez le salaire de base')}
              />
              <FieldError error={errors?.salaire_base} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.housing_allowance', 'Indemnité logement')} (%)
              </label>
              <InputNumber
                value={values.indemnite_logement}
                onValueChange={(e) => setFieldValue('contract.indemnite_logement', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.transport_allowance', 'Indemnité déplacement')} (%)
              </label>
              <InputNumber
                value={values.indemnite_deplacement}
                onValueChange={(e) => setFieldValue('contract.indemnite_deplacement', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.function_bonus', 'Prime de fonction')} (%)
              </label>
              <InputNumber
                value={values.prime_fonction}
                onValueChange={(e) => setFieldValue('contract.prime_fonction', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.other_benefits', 'Autres avantages')}
              </label>
              <InputNumber
                value={values.autre_avantage}
                onValueChange={(e) => setFieldValue('contract.autre_avantage', e.value || 0)}
                mode="currency"
                currency={values.devise || 'USD'}
                locale="fr-FR"
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>
          </div>
        </Card>

        {/* Cotisations Sociales */}
        <Card title={t('contract.social_contributions', 'Cotisations Sociales')} className="h-full">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.employer_insurance', 'Assurance patronale')} (%)
              </label>
              <InputNumber
                value={values.assurance_patronale}
                onValueChange={(e) => setFieldValue('contract.assurance_patronale', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.employee_insurance', 'Assurance salariale')} (%)
              </label>
              <InputNumber
                value={values.assurance_salariale}
                onValueChange={(e) => setFieldValue('contract.assurance_salariale', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.employer_fpc', 'FPC patronale')} (%)
              </label>
              <InputNumber
                value={values.fpc_patronale}
                onValueChange={(e) => setFieldValue('contract.fpc_patronale', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t('contract.employee_fpc', 'FPC salariale')} (%)
              </label>
              <InputNumber
                value={values.fpc_salariale}
                onValueChange={(e) => setFieldValue('contract.fpc_salariale', e.value || 0)}
                suffix="%"
                min={0}
                max={100}
                className="w-full"
                placeholder={t('common.zero_placeholder', '0')}
              />
            </div>
          </div>
        </Card>

                {/* Calcul de Salaire en Temps Réel */}
        <Card title={t('contract.salary_calculation', 'Calcul de Salaire')} className="h-full">
          {salaryCalculation ? (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-medium">{t('contract.gross_salary', 'Salaire brut')}:</span>
                <span className="font-bold text-primary">{formatCurrency(salaryCalculation.salaire_brut)}</span>
              </div>

              <Divider />

              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span>{t('contract.employee_mfp', 'MFP Employé')}:</span>
                  <span>-{formatCurrency(salaryCalculation.mfp_employe)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('contract.employee_inss', 'INSS Employé')}:</span>
                  <span>-{formatCurrency(salaryCalculation.inss_employe)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('contract.employee_fpc', 'FPC Employé')}:</span>
                  <span>-{formatCurrency(salaryCalculation.fpc_employe)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('contract.ire', 'IRE')}:</span>
                  <span>-{formatCurrency(salaryCalculation.ire)}</span>
                </div>
              </div>

              <Divider />

              <div className="flex justify-between">
                <span className="font-medium text-lg">{t('contract.net_salary', 'Salaire net')}:</span>
                <span className="font-bold text-lg text-green-600">{formatCurrency(salaryCalculation.salaire_net)}</span>
              </div>

              <Divider />

              <div className="text-xs text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>{t('contract.employer_charges', 'Charges patronales')}:</span>
                  <span>
                    {formatCurrency(
                      salaryCalculation.mfp_patron +
                        salaryCalculation.inss_pa_pension +
                        salaryCalculation.inss_pa_risque +
                        salaryCalculation.fpc_patron
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t('contract.total_cost', 'Coût total')}:</span>
                  <span className="font-medium">{formatCurrency(salaryCalculation.total_charge_salariale)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <i className="pi pi-calculator text-4xl mb-4 block" />
              <p>{t('contract.enter_salary_to_calculate', 'Entrez le salaire de base pour voir le calcul')}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          type="button"
          label={t('actions.back', 'Retour')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
        />
        <Button
          type="button"
          label={t('actions.next', 'Suivant')}
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={onNext}
        />
      </div>
    </div>
  );
};

export default ContractInfoStep;