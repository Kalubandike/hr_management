import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { useFormik } from 'formik';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { periodeService } from '@/services/paieAppService';
import { periodePaieValidationSchema } from '@/schemas/paieValidation';
import { PeriodePaieCreate } from '@/types/paie_app';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';
import { useRBAC } from '@/hooks/useRBAC';

interface PeriodeDialogProps {
  visible: boolean;
  onHide: () => void;
}

const PeriodeDialog: React.FC<PeriodeDialogProps> = ({ visible, onHide }) => {
  const queryClient = useQueryClient();
  const { hasPermission } = useRBAC();
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check permissions
  const canCreate = hasPermission('periode', 'create');

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  // Mutation for creating periode
  const createMutation = useMutation({
    mutationFn: (data: PeriodePaieCreate) => periodeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période créée avec succès',
        life: 3000,
      }));
      onHide();
      formik.resetForm();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création de la période',
        life: 3000,
      }));
      setIsSubmitting(false);
    },
  });

  const formik = useFormik<PeriodePaieCreate>({
    initialValues: {
      mois: currentMonth,
      annee: currentYear,
      notes: '',
    },
    validationSchema: periodePaieValidationSchema,
    onSubmit: async (values) => {
      if (!canCreate) {
        dispatch(setToastAction({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Vous n\'avez pas la permission de créer une période',
          life: 3000,
        }));
        return;
      }
      setIsSubmitting(true);
      createMutation.mutate(values);
    },
  });

  const handleHide = () => {
    if (!isSubmitting) {
      formik.resetForm();
      onHide();
    }
  };

  // Month options
  const moisOptions = [
    { label: 'Janvier', value: 1 },
    { label: 'Février', value: 2 },
    { label: 'Mars', value: 3 },
    { label: 'Avril', value: 4 },
    { label: 'Mai', value: 5 },
    { label: 'Juin', value: 6 },
    { label: 'Juillet', value: 7 },
    { label: 'Août', value: 8 },
    { label: 'Septembre', value: 9 },
    { label: 'Octobre', value: 10 },
    { label: 'Novembre', value: 11 },
    { label: 'Décembre', value: 12 },
  ];

  // Year options (current year and next 2 years)
  const anneeOptions = Array.from({ length: 3 }, (_, i) => ({
    label: String(currentYear + i),
    value: currentYear + i,
  }));

  const dialogFooter = (
    <div className="flex justify-end gap-2">
      <Button
        label="Annuler"
        icon="pi pi-times"
        severity="secondary"
        outlined
        onClick={handleHide}
        disabled={isSubmitting}
      />
      <Button
        label="Créer"
        icon="pi pi-check"
        onClick={() => formik.handleSubmit()}
        loading={isSubmitting}
        disabled={isSubmitting || !canCreate}
      />
    </div>
  );

  return (
    <Dialog
      header="Nouvelle Période de Paie"
      visible={visible}
      style={{ width: '500px' }}
      onHide={handleHide}
      footer={dialogFooter}
      closable={!isSubmitting}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="field">
          <label htmlFor="mois" className="block font-medium mb-2">
            Mois <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="mois"
            name="mois"
            value={formik.values.mois}
            options={moisOptions}
            onChange={(e) => formik.setFieldValue('mois', e.value)}
            placeholder="Sélectionner un mois"
            className={`w-full ${formik.touched.mois && formik.errors.mois ? 'p-invalid' : ''}`}
            disabled={isSubmitting}
          />
          {formik.touched.mois && formik.errors.mois && (
            <small className="p-error">{formik.errors.mois}</small>
          )}
        </div>

        <div className="field">
          <label htmlFor="annee" className="block font-medium mb-2">
            Année <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="annee"
            name="annee"
            value={formik.values.annee}
            options={anneeOptions}
            onChange={(e) => formik.setFieldValue('annee', e.value)}
            placeholder="Sélectionner une année"
            className={`w-full ${formik.touched.annee && formik.errors.annee ? 'p-invalid' : ''}`}
            disabled={isSubmitting}
          />
          {formik.touched.annee && formik.errors.annee && (
            <small className="p-error">{formik.errors.annee}</small>
          )}
        </div>

        <div className="field">
          <label htmlFor="notes" className="block font-medium mb-2">
            Notes (optionnel)
          </label>
          <InputTextarea
            id="notes"
            name="notes"
            value={formik.values.notes || ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            rows={3}
            className={`w-full ${formik.touched.notes && formik.errors.notes ? 'p-invalid' : ''}`}
            placeholder="Notes ou commentaires sur cette période..."
            disabled={isSubmitting}
          />
          {formik.touched.notes && formik.errors.notes && (
            <small className="p-error">{formik.errors.notes}</small>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-800">
          <i className="pi pi-info-circle mr-2"></i>
          La période sera créée avec le statut "Brouillon". Vous pourrez ensuite la traiter pour calculer les salaires.
        </div>
      </form>
    </Dialog>
  );
};

export default PeriodeDialog;
