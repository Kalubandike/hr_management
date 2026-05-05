import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Formik, Form, ErrorMessage } from 'formik';
import { useNavigate, useParams } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import * as Yup from 'yup';
import Loading from '@/common/Loading';
import AccessDenied from '@/common/AccessDenied';
import { entreeService } from '@/services/paieAppService';
import { useRBAC } from '@/hooks/useRBAC';
import { formatCurrency } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';
import { EntreePaieUpdate } from '@/types/paie_app';

const entreeValidationSchema = Yup.object().shape({
  salaire_base: Yup.number().min(0, 'Le salaire de base doit être positif').required('Requis'),
  primes: Yup.number().min(0, 'Les primes doivent être positives').required('Requis'),
  heures_supplementaires: Yup.number().min(0, 'Les heures supplémentaires doivent être positives').required('Requis'),
  autres_gains: Yup.number().min(0, 'Les autres gains doivent être positifs').required('Requis'),
});

interface BonusItem {
  id: string;
  description: string;
  montant: number;
}

const EntreeFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { hasPermission } = useRBAC();

  const entreeId = parseInt(id || '0');
  const canUpdate = hasPermission('entree', 'update');

  const [bonuses, setBonuses] = useState<BonusItem[]>([]);
  const [previewData, setPreviewData] = useState<any>(null);

  // Get entree details
  const { data: entree, isLoading } = useQuery({
    queryKey: ['entree-paie', entreeId],
    queryFn: () => entreeService.getById(entreeId),
    enabled: !!entreeId,
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: EntreePaieUpdate) => entreeService.update(entreeId, data),
    onSuccess: () => {
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Entrée modifiée avec succès',
        life: 3000
      }));
      queryClient.invalidateQueries({ queryKey: ['entree-paie', entreeId] });
      navigate(`/paie/entrees/${entreeId}`);
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la modification',
        life: 3000
      }));
    },
  });

  // Initialize bonuses from entree data
  useEffect(() => {
    if (entree && entree.details_calcul?.primes) {
      const primesData = entree.details_calcul.primes;
      if (Array.isArray(primesData)) {
        setBonuses(primesData.map((p: any, idx: number) => ({
          id: `bonus-${idx}`,
          description: p.description || '',
          montant: p.montant || 0,
        })));
      }
    }
  }, [entree]);

  // Access denied if no update permission
  if (!canUpdate) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de modifier les entrées de paie">
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          onClick={() => navigate('/paie/entrees')}
          className="p-button-secondary"
        />
      </AccessDenied>
    );
  }

  if (isLoading) {
    return <Loading />;
  }

  if (!entree) {
    return (
      <div className="p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Entrée non trouvée</h2>
          <p className="text-muted-foreground mt-2">L'entrée demandée n'existe pas.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            className="mt-4"
            onClick={() => navigate('/paie/entrees')}
          />
        </div>
      </div>
    );
  }

  const initialValues = {
    salaire_base: entree.salaire_base,
    primes: entree.primes,
    heures_supplementaires: entree.heures_supplementaires,
    autres_gains: entree.autres_gains,
    notes: entree.notes || '',
  };

  const handleSubmit = async (values: typeof initialValues) => {
    const updateData: EntreePaieUpdate = {
      salaire_base: values.salaire_base,
      primes: values.primes,
      heures_supplementaires: values.heures_supplementaires,
      autres_gains: values.autres_gains,
      notes: values.notes || undefined,
    };

    updateMutation.mutate(updateData);
  };

  // Calculate preview in real-time
  const calculatePreview = (values: typeof initialValues) => {
    const salaireBase = values.salaire_base || 0;
    const primes = values.primes || 0;
    const heuresSupp = values.heures_supplementaires || 0;
    const allocations = entree.allocations_familiales || 0; // Auto-calculated
    const autresGains = values.autres_gains || 0;

    const salaireBrut = salaireBase + primes + heuresSupp + allocations + autresGains;
    const inssEmploye = salaireBrut * 0.035; // 3.5%
    const baseImposable = salaireBrut - inssEmploye;

    // Simplified IRE calculation (should match backend logic)
    let ire = 0;
    if (baseImposable > 0) {
      // This is a simplified calculation - actual calculation is done by backend
      ire = baseImposable * 0.15; // Approximate
    }

    const retenuesDiverses = entree.retenues_diverses || 0;
    const salaireNet = salaireBrut - inssEmploye - ire - retenuesDiverses;

    return {
      salaireBrut,
      inssEmploye,
      ire,
      salaireNet,
    };
  };

  const addBonus = () => {
    setBonuses([...bonuses, { id: `bonus-${Date.now()}`, description: '', montant: 0 }]);
  };

  const removeBonus = (id: string) => {
    setBonuses(bonuses.filter(b => b.id !== id));
  };

  const updateBonus = (id: string, field: 'description' | 'montant', value: any) => {
    setBonuses(bonuses.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Modifier l'entrée de paie</h1>
          <p className="text-muted-foreground mt-1">
            {entree.employe?.nom} {entree.employe?.prenom} - {entree.periode_paie?.mois}/{entree.periode_paie?.annee}
          </p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate(`/paie/entrees/${entreeId}`)}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={entreeValidationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => {
          // Update preview when values change
          useEffect(() => {
            setPreviewData(calculatePreview(values));
          }, [values]);

          return (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Section 1: Base Salary */}
                <Card title="Salaire de base" className="h-fit">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="salaire_base" className="font-medium mb-2">
                        Salaire de base <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="salaire_base"
                        value={values.salaire_base}
                        onValueChange={(e) => setFieldValue('salaire_base', e.value)}
                        mode="currency"
                        currency="BIF"
                        locale="fr-BI"
                        className={errors.salaire_base && touched.salaire_base ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="salaire_base" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Section 2: Bonuses */}
                <Card title="Primes" className="h-fit">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="primes" className="font-medium mb-2">
                        Total primes <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="primes"
                        value={values.primes}
                        onValueChange={(e) => setFieldValue('primes', e.value)}
                        mode="currency"
                        currency="BIF"
                        locale="fr-BI"
                        className={errors.primes && touched.primes ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="primes" component="small" className="p-error" />
                    </div>

                    {/* Editable bonus list */}
                    <div className="border-t pt-3">
                      <div className="flex justify-between items-center mb-2">
                        <label className="font-medium text-sm">Détail des primes</label>
                        <Button
                          type="button"
                          icon="pi pi-plus"
                          size="small"
                          label="Ajouter"
                          onClick={addBonus}
                        />
                      </div>
                      {bonuses.map((bonus) => (
                        <div key={bonus.id} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            placeholder="Description"
                            value={bonus.description}
                            onChange={(e) => updateBonus(bonus.id, 'description', e.target.value)}
                            className="p-inputtext p-component flex-1"
                          />
                          <InputNumber
                            value={bonus.montant}
                            onValueChange={(e) => updateBonus(bonus.id, 'montant', e.value)}
                            mode="currency"
                            currency="BIF"
                            locale="fr-BI"
                            className="w-40"
                          />
                          <Button
                            type="button"
                            icon="pi pi-trash"
                            size="small"
                            severity="danger"
                            onClick={() => removeBonus(bonus.id)}
                          />
                        </div>
                      ))}
                      {bonuses.length === 0 && (
                        <p className="text-sm text-muted-foreground">Aucune prime ajoutée</p>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Section 3: Overtime */}
                <Card title="Heures supplémentaires" className="h-fit">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="heures_supplementaires" className="font-medium mb-2">
                        Montant heures supplémentaires <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="heures_supplementaires"
                        value={values.heures_supplementaires}
                        onValueChange={(e) => setFieldValue('heures_supplementaires', e.value)}
                        mode="currency"
                        currency="BIF"
                        locale="fr-BI"
                        className={errors.heures_supplementaires && touched.heures_supplementaires ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="heures_supplementaires" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Section 4: Family Allowances (Auto-calculated) */}
                <Card title="Allocations familiales" className="h-fit">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                      <label className="font-medium mb-2">
                        Allocations familiales (calculées automatiquement)
                      </label>
                      <div className="p-3 bg-muted rounded-md">
                        <span className="text-lg font-bold">
                          {formatCurrency(entree.allocations_familiales)}
                        </span>
                      </div>
                      <small className="text-muted-foreground mt-2">
                        Les allocations familiales sont calculées automatiquement en fonction du nombre d'enfants à charge.
                      </small>
                    </div>
                  </div>
                </Card>

                {/* Other Gains */}
                <Card title="Autres gains" className="h-fit lg:col-span-2">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="autres_gains" className="font-medium mb-2">
                        Autres gains <span className="text-red-500">*</span>
                      </label>
                      <InputNumber
                        id="autres_gains"
                        value={values.autres_gains}
                        onValueChange={(e) => setFieldValue('autres_gains', e.value)}
                        mode="currency"
                        currency="BIF"
                        locale="fr-BI"
                        className={errors.autres_gains && touched.autres_gains ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="autres_gains" component="small" className="p-error" />
                    </div>
                  </div>
                </Card>

                {/* Notes */}
                <Card title="Notes" className="h-fit lg:col-span-2">
                  <div className="flex flex-col">
                    <label htmlFor="notes" className="font-medium mb-2">
                      Notes
                    </label>
                    <InputTextarea
                      id="notes"
                      value={values.notes}
                      onChange={(e) => setFieldValue('notes', e.target.value)}
                      rows={4}
                      placeholder="Ajouter des notes..."
                    />
                  </div>
                </Card>
              </div>

              {/* Real-time Preview */}
              {previewData && (
                <Card title="Aperçu du salaire net" className="mt-4 bg-green-50">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Salaire brut</p>
                      <p className="text-xl font-bold">{formatCurrency(previewData.salaireBrut)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">INSS employé (3.5%)</p>
                      <p className="text-xl font-bold text-red-600">-{formatCurrency(previewData.inssEmploye)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">IRE (estimé)</p>
                      <p className="text-xl font-bold text-red-600">-{formatCurrency(previewData.ire)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Salaire net (estimé)</p>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(previewData.salaireNet)}</p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground mt-3">
                    <i className="pi pi-info-circle mr-2"></i>
                    Le calcul final sera effectué automatiquement lors de l'enregistrement avec les taux et formules exacts.
                  </div>
                </Card>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                <Button
                  type="button"
                  label="Annuler"
                  severity="secondary"
                  onClick={() => navigate(`/paie/entrees/${entreeId}`)}
                  disabled={isSubmitting || updateMutation.isPending}
                />
                <Button
                  type="submit"
                  label="Enregistrer"
                  loading={isSubmitting || updateMutation.isPending}
                />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};

export default EntreeFormPage;
