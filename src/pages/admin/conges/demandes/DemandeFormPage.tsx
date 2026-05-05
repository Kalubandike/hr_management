import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Formik, Form, ErrorMessage } from 'formik';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import AccessDenied from '@/common/AccessDenied';
import { useDemandesConges, useTypesConges, useJoursFeries, useSoldesConges } from '@/hooks/useCongeApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { demandeCongeValidationSchema } from '@/schemas/congeValidation';
import { DemiJournee } from '@/types/conge_app';
import { getDisabledDatesFromJoursFeries, createHolidayDateTemplate } from '@/utils/joursFeriesUtils';

const DemandeFormPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission, user } = useRBAC();

  // Check permissions (Exigence 7.1, 7.5)
  const canCreate = hasPermission('demandeconge', 'create');

  const { createDemande, isCreating, calculateJoursOuvrables, calculatedJours, isCalculating } = useDemandesConges();
  const { employes } = useEmployes({ no_pagination: true });
  const { typesConges } = useTypesConges({ no_pagination: true });
  const { joursFeries } = useJoursFeries({ no_pagination: true, annee: new Date().getFullYear() });
  const { soldes } = useSoldesConges({ no_pagination: true });

  const [selectedEmployeId, setSelectedEmployeId] = useState<number | null>(null);
  const [selectedTypeCongeId, setSelectedTypeCongeId] = useState<number | null>(null);
  const [availableBalance, setAvailableBalance] = useState<number | null>(null);

  // Access denied if no create permission
  if (!canCreate) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de créer des demandes de congés">
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          onClick={() => navigate('/conges/demandes')}
          className="p-button-secondary"
        />
      </AccessDenied>
    );
  }

  const employeOptions = employes.map((e) => ({ 
    label: `${e.nom} ${e.prenom}`, 
    value: e.id 
  }));

  const typeCongeOptions = typesConges.map((tc) => ({ 
    label: tc.nom, 
    value: tc.id 
  }));

  const demiJourneeOptions = [
    { label: t('conge.half_day.morning'), value: 'MATIN' },
    { label: t('conge.half_day.afternoon'), value: 'APRES_MIDI' },
  ];

  const initialValues = {
    employe_id: null as number | null,
    type_conge_id: null as number | null,
    date_debut: null as Date | null,
    date_fin: null as Date | null,
    demi_journee_debut: undefined as DemiJournee | undefined,
    demi_journee_fin: undefined as DemiJournee | undefined,
    motif: '',
    use_half_day_debut: false,
    use_half_day_fin: false,
  };

  // Calculate available balance when employee and leave type change
  useEffect(() => {
    if (selectedEmployeId && selectedTypeCongeId) {
      const solde = soldes.find(
        (s) => s.employe_id === selectedEmployeId && s.type_conge_id === selectedTypeCongeId
      );
      setAvailableBalance(solde?.jours_disponibles ?? null);
    } else {
      setAvailableBalance(null);
    }
  }, [selectedEmployeId, selectedTypeCongeId, soldes]);

  const handleSubmit = async (values: typeof initialValues) => {
    if (!values.employe_id || !values.type_conge_id || !values.date_debut || !values.date_fin) return;

    createDemande({
      employe_id: values.employe_id,
      type_conge_id: values.type_conge_id,
      date_debut: values.date_debut.toISOString().split('T')[0],
      date_fin: values.date_fin.toISOString().split('T')[0],
      demi_journee_debut: values.use_half_day_debut ? values.demi_journee_debut : undefined,
      demi_journee_fin: values.use_half_day_fin ? values.demi_journee_fin : undefined,
      motif: values.motif || undefined,
    });
    navigate('/conges/demandes');
  };

  // Get disabled dates (holidays) using utility function
  const disabledDates = getDisabledDatesFromJoursFeries(joursFeries);
  
  // Create date template to highlight holidays
  const holidayDateTemplate = createHolidayDateTemplate(joursFeries);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('conge.new_demande')}</h1>
          <p className="text-muted-foreground mt-1">{t('conge.demande_description')}</p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/conges/demandes/')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={demandeCongeValidationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => {
          // Calculate working days when dates change
          useEffect(() => {
            if (values.date_debut && values.date_fin) {
              calculateJoursOuvrables({
                date_debut: values.date_debut.toISOString().split('T')[0],
                date_fin: values.date_fin.toISOString().split('T')[0],
                demi_journee_debut: values.use_half_day_debut ? values.demi_journee_debut : undefined,
                demi_journee_fin: values.use_half_day_fin ? values.demi_journee_fin : undefined,
              });
            }
          }, [values.date_debut, values.date_fin, values.use_half_day_debut, values.demi_journee_debut, values.use_half_day_fin, values.demi_journee_fin]);

          return (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Section 1: Informations générales */}
                <Card title={t('conge.form.general_info')} className="h-fit lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="employe_id" className="font-medium">
                        {t('conge.fields.employe')} <span className="text-red-500">*</span>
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
                        placeholder={t('conge.fields.select_employe')}
                        filter
                        className={errors.employe_id && touched.employe_id ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="employe_id" component="small" className="p-error" />
                    </div>
                    
                    <div className="flex flex-col">
                      <label htmlFor="type_conge_id" className="font-medium">
                        {t('conge.fields.type_conge')} <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="type_conge_id"
                        name="type_conge_id"
                        value={values.type_conge_id}
                        options={typeCongeOptions}
                        onChange={(e) => {
                          setFieldValue('type_conge_id', e.value);
                          setSelectedTypeCongeId(e.value);
                        }}
                        placeholder={t('conge.fields.select_type_conge')}
                        className={errors.type_conge_id && touched.type_conge_id ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="type_conge_id" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label className="font-medium">
                        {t('conge.fields.solde_disponible')}
                      </label>
                      <div className="p-3 bg-muted rounded-md">
                        <span className="text-lg font-bold">
                          {availableBalance !== null ? `${availableBalance} ${t('conge.fields.jours')}` : '-'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="flex flex-col">
                      <label htmlFor="date_debut" className="font-medium">
                        {t('conge.fields.date_debut')} <span className="text-red-500">*</span>
                      </label>
                      <Calendar
                        id="date_debut"
                        name="date_debut"
                        value={values.date_debut}
                        onChange={(e) => setFieldValue('date_debut', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        disabledDates={disabledDates}
                        dateTemplate={holidayDateTemplate}
                        minDate={new Date()}
                        className={errors.date_debut && touched.date_debut ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="date_debut" component="small" className="p-error" />
                    </div>
                    
                    <div className="flex flex-col">
                      <label htmlFor="date_fin" className="font-medium">
                        {t('conge.fields.date_fin')} <span className="text-red-500">*</span>
                      </label>
                      <Calendar
                        id="date_fin"
                        name="date_fin"
                        value={values.date_fin}
                        onChange={(e) => setFieldValue('date_fin', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        disabledDates={disabledDates}
                        dateTemplate={holidayDateTemplate}
                        minDate={values.date_debut || new Date()}
                        className={errors.date_fin && touched.date_fin ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="date_fin" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Section 2: Détails */}
                <Card title={t('conge.form.details')} className="h-fit">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        <Checkbox
                          inputId="use_half_day_debut"
                          name="use_half_day_debut"
                          checked={values.use_half_day_debut}
                          onChange={(e) => setFieldValue('use_half_day_debut', !!e.checked)}
                        />
                        <label htmlFor="use_half_day_debut" className="font-medium">
                          {t('conge.fields.demi_journee_debut')}
                        </label>
                      </div>
                      {values.use_half_day_debut && (
                        <Dropdown
                          id="demi_journee_debut"
                          name="demi_journee_debut"
                          value={values.demi_journee_debut}
                          options={demiJourneeOptions}
                          onChange={(e) => setFieldValue('demi_journee_debut', e.value)}
                          placeholder={t('conge.fields.select_half_day')}
                          className={errors.demi_journee_debut && touched.demi_journee_debut ? 'p-invalid' : ''}
                        />
                      )}
                      <ErrorMessage name="demi_journee_debut" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        <Checkbox
                          inputId="use_half_day_fin"
                          name="use_half_day_fin"
                          checked={values.use_half_day_fin}
                          onChange={(e) => setFieldValue('use_half_day_fin', !!e.checked)}
                        />
                        <label htmlFor="use_half_day_fin" className="font-medium">
                          {t('conge.fields.demi_journee_fin')}
                        </label>
                      </div>
                      {values.use_half_day_fin && (
                        <Dropdown
                          id="demi_journee_fin"
                          name="demi_journee_fin"
                          value={values.demi_journee_fin}
                          options={demiJourneeOptions}
                          onChange={(e) => setFieldValue('demi_journee_fin', e.value)}
                          placeholder={t('conge.fields.select_half_day')}
                          className={errors.demi_journee_fin && touched.demi_journee_fin ? 'p-invalid' : ''}
                        />
                      )}
                      <ErrorMessage name="demi_journee_fin" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="motif" className="font-medium">
                        {t('conge.fields.motif')}
                      </label>
                      <InputTextarea
                        id="motif"
                        name="motif"
                        value={values.motif}
                        onChange={(e) => setFieldValue('motif', e.target.value)}
                        rows={4}
                        placeholder={t('conge.fields.motif_placeholder')}
                      />
                      <ErrorMessage name="motif" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Section 3: Calcul automatique */}
                <Card title={t('conge.form.calculation')} className="h-fit">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex flex-col">
                      <label className="font-medium">
                        {t('conge.fields.nb_jours_ouvrables')}
                      </label>
                      <div className="p-3 bg-muted rounded-md">
                        {isCalculating ? (
                          <span className="text-muted-foreground">{t('conge.calculating')}</span>
                        ) : calculatedJours ? (
                          <span className="text-lg font-bold">
                            {calculatedJours.nb_jours_ouvrables} {t('conge.fields.jours')}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{t('conge.select_dates')}</span>
                        )}
                      </div>
                    </div>

                    {calculatedJours && calculatedJours.jours_feries_exclus.length > 0 && (
                      <div className="flex flex-col">
                        <label className="font-medium">
                          {t('conge.fields.jours_feries_exclus')}
                        </label>
                        <div className="p-3 bg-muted rounded-md">
                          <ul className="list-disc list-inside">
                            {calculatedJours.jours_feries_exclus.map((jf) => (
                              <li key={jf.id} className="text-sm">
                                {new Date(jf.date).toLocaleDateString('fr-FR')} - {jf.nom}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {calculatedJours && availableBalance !== null && (
                      <div className="flex flex-col">
                        <label className="font-medium">
                          {t('conge.fields.solde_apres_demande')}
                        </label>
                        <div className={`p-3 rounded-md ${
                          availableBalance - calculatedJours.nb_jours_ouvrables < 0 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          <span className="text-lg font-bold">
                            {availableBalance - calculatedJours.nb_jours_ouvrables} {t('conge.fields.jours')}
                          </span>
                          {availableBalance - calculatedJours.nb_jours_ouvrables < 0 && (
                            <p className="text-sm mt-1">{t('conge.insufficient_balance')}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                <Button
                  type="button"
                  label={t('actions.cancel')}
                  severity="secondary"
                  onClick={() => navigate('/hr/conges/demandes')}
                  disabled={isSubmitting || isCreating}
                />
                <Button
                  type="submit"
                  label={t('actions.save')}
                  loading={isSubmitting || isCreating}
                  disabled={
                    !values.employe_id || 
                    !values.type_conge_id || 
                    !values.date_debut || 
                    !values.date_fin ||
                    (calculatedJours && availableBalance !== null && availableBalance - calculatedJours.nb_jours_ouvrables < 0)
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

export default DemandeFormPage;
