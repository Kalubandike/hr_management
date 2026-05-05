import React, { useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { useFormik } from 'formik';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { alertService } from '@/services/paieAppService';
import { alertValidationSchema } from '@/schemas/paieValidation';
import { AlertCreate, ALERT_TYPES, ALERT_SEVERITY } from '@/types/paie_app';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';

interface AlertDialogProps {
  visible: boolean;
  onHide: () => void;
  alert?: any;
}

const AlertDialog: React.FC<AlertDialogProps> = ({ visible, onHide, alert }) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const isEdit = !!alert;

  // Type options
  const typeOptions = [
    { label: 'Données manquantes', value: ALERT_TYPES.MISSING_DATA },
    { label: 'Erreur de calcul', value: ALERT_TYPES.CALCULATION_ERROR },
    { label: 'Erreur de validation', value: ALERT_TYPES.VALIDATION_ERROR },
    { label: 'Seuil dépassé', value: ALERT_TYPES.THRESHOLD_EXCEEDED },
    { label: 'Approbation requise', value: ALERT_TYPES.APPROVAL_REQUIRED },
    { label: 'Paiement dû', value: ALERT_TYPES.PAYMENT_DUE },
  ];

  // Severity options
  const severityOptions = [
    { label: 'Faible', value: ALERT_SEVERITY.LOW },
    { label: 'Moyenne', value: ALERT_SEVERITY.MEDIUM },
    { label: 'Élevée', value: ALERT_SEVERITY.HIGH },
    { label: 'Critique', value: ALERT_SEVERITY.CRITICAL },
  ];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: AlertCreate) => alertService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Alerte créée avec succès',
        life: 3000,
      }));
      onHide();
      formik.resetForm();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la création de l\'alerte',
        life: 3000,
      }));
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AlertCreate> }) =>
      alertService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.ALERTS });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Alerte modifiée avec succès',
        life: 3000,
      }));
      onHide();
      formik.resetForm();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification de l\'alerte',
        life: 3000,
      }));
    },
  });

  // Formik setup
  const formik = useFormik<AlertCreate>({
    initialValues: {
      alert_type: ALERT_TYPES.MISSING_DATA,
      severity: ALERT_SEVERITY.MEDIUM,
      title: '',
      message: '',
      employe_id: undefined,
      periode_paie_id: undefined,
      details: undefined,
    },
    validationSchema: alertValidationSchema,
    onSubmit: (values) => {
      if (isEdit) {
        updateMutation.mutate({ id: alert.id, data: values });
      } else {
        createMutation.mutate(values);
      }
    },
  });

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (visible) {
      if (isEdit && alert) {
        formik.setValues({
          alert_type: alert.alert_type,
          severity: alert.severity,
          title: alert.title,
          message: alert.message,
          employe_id: alert.employe_id,
          periode_paie_id: alert.periode_paie_id,
          details: alert.details,
        });
      } else {
        formik.resetForm();
      }
    }
  }, [visible, alert, isEdit]);

  const dialogFooter = (
    <div className="flex justify-end gap-2">
      <Button
        label="Annuler"
        icon="pi pi-times"
        severity="secondary"
        outlined
        onClick={() => {
          onHide();
          formik.resetForm();
        }}
        disabled={createMutation.isPending || updateMutation.isPending}
      />
      <Button
        label={isEdit ? 'Modifier' : 'Créer'}
        icon="pi pi-check"
        onClick={() => formik.handleSubmit()}
        loading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={() => {
        onHide();
        formik.resetForm();
      }}
      header={isEdit ? 'Modifier l\'alerte' : 'Nouvelle alerte'}
      style={{ width: '600px' }}
      footer={dialogFooter}
      modal
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        {/* Type */}
        <div>
          <label htmlFor="alert_type" className="block text-sm font-medium mb-2">
            Type d'alerte <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="alert_type"
            name="alert_type"
            value={formik.values.alert_type}
            options={typeOptions}
            onChange={(e) => formik.setFieldValue('alert_type', e.value)}
            placeholder="Sélectionner un type"
            className="w-full"
          />
          {formik.touched.alert_type && formik.errors.alert_type && (
            <small className="text-red-500">{formik.errors.alert_type}</small>
          )}
        </div>

        {/* Severity */}
        <div>
          <label htmlFor="severity" className="block text-sm font-medium mb-2">
            Sévérité <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="severity"
            name="severity"
            value={formik.values.severity}
            options={severityOptions}
            onChange={(e) => formik.setFieldValue('severity', e.value)}
            placeholder="Sélectionner une sévérité"
            className="w-full"
          />
          {formik.touched.severity && formik.errors.severity && (
            <small className="text-red-500">{formik.errors.severity}</small>
          )}
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-2">
            Titre <span className="text-red-500">*</span>
          </label>
          <InputText
            id="title"
            name="title"
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Titre de l'alerte"
            className="w-full"
          />
          {formik.touched.title && formik.errors.title && (
            <small className="text-red-500">{formik.errors.title}</small>
          )}
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium mb-2">
            Message <span className="text-red-500">*</span>
          </label>
          <InputTextarea
            id="message"
            name="message"
            value={formik.values.message}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Description détaillée de l'alerte"
            rows={4}
            className="w-full"
          />
          {formik.touched.message && formik.errors.message && (
            <small className="text-red-500">{formik.errors.message}</small>
          )}
        </div>

        {/* Optional: Employee ID */}
        <div>
          <label htmlFor="employe_id" className="block text-sm font-medium mb-2">
            ID Employé (optionnel)
          </label>
          <InputText
            id="employe_id"
            name="employe_id"
            type="number"
            value={formik.values.employe_id?.toString() || ''}
            onChange={(e) => {
              const value = e.target.value ? parseInt(e.target.value) : undefined;
              formik.setFieldValue('employe_id', value);
            }}
            onBlur={formik.handleBlur}
            placeholder="ID de l'employé concerné"
            className="w-full"
          />
          {formik.touched.employe_id && formik.errors.employe_id && (
            <small className="text-red-500">{formik.errors.employe_id}</small>
          )}
        </div>

        {/* Optional: Period ID */}
        <div>
          <label htmlFor="periode_paie_id" className="block text-sm font-medium mb-2">
            ID Période (optionnel)
          </label>
          <InputText
            id="periode_paie_id"
            name="periode_paie_id"
            type="number"
            value={formik.values.periode_paie_id?.toString() || ''}
            onChange={(e) => {
              const value = e.target.value ? parseInt(e.target.value) : undefined;
              formik.setFieldValue('periode_paie_id', value);
            }}
            onBlur={formik.handleBlur}
            placeholder="ID de la période concernée"
            className="w-full"
          />
          {formik.touched.periode_paie_id && formik.errors.periode_paie_id && (
            <small className="text-red-500">{formik.errors.periode_paie_id}</small>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default AlertDialog;
