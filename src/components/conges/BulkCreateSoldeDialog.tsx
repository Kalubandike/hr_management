import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { MultiSelect } from 'primereact/multiselect';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useSoldesConges, useTypesConges } from '@/hooks/useCongeApp';
import { useEmployes, useServices, usePostes } from '@/hooks/useUserApp';
import { BulkCreateSoldesRequest } from '@/types/conge_app';
import { Employe } from '@/types/user_app';

interface BulkCreateSoldeDialogProps {
  visible: boolean;
  onHide: () => void;
}

interface BulkCreateFormValues {
  type_conge_id: number;
  annee: number;
  jours_acquis: number;
  service_ids?: number[];
  poste_ids?: number[];
}

const bulkCreateSchema = Yup.object().shape({
  type_conge_id: Yup.number().required('Type de congé requis').positive(),
  annee: Yup.number().required('Année requise').min(2000).max(2100),
  jours_acquis: Yup.number().required('Jours acquis requis').min(0).max(365),
  service_ids: Yup.array().of(Yup.number()),
  poste_ids: Yup.array().of(Yup.number()),
});

const BulkCreateSoldeDialog: React.FC<BulkCreateSoldeDialogProps> = ({
  visible,
  onHide,
}) => {
  const [previewEmployees, setPreviewEmployees] = useState<Employe[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const { bulkCreateSoldes, isBulkCreating } = useSoldesConges();
  const { typesConges } = useTypesConges({ no_pagination: true });
  const { employes } = useEmployes({ no_pagination: true });
  const { services } = useServices();
  const { postes } = usePostes();

  // Generate year options (current year ± 5 years)
  const currentYear = new Date().getFullYear();
  const anneeOptions = Array.from({ length: 11 }, (_, i) => {
    const year = currentYear - 5 + i;
    return { label: year.toString(), value: year };
  });

  const typeCongeOptions = typesConges.map(type => ({
    label: type.nom,
    value: type.id,
  }));

  const serviceOptions = services.map(service => ({
    label: service.titre,
    value: service.id,
  }));

  const posteOptions = postes.map(poste => ({
    label: poste.titre,
    value: poste.id,
  }));

  const handleSubmit = async (values: BulkCreateFormValues) => {
    const data: BulkCreateSoldesRequest = {
      annee: values.annee,
      type_conge_id: values.type_conge_id,
      jours_acquis: values.jours_acquis,
      employe_ids: previewEmployees.map(emp => emp.id),
    };

    bulkCreateSoldes(data, {
      onSuccess: () => {
        onHide();
        setShowPreview(false);
        setPreviewEmployees([]);
      },
    });
  };

  const handlePreview = (values: BulkCreateFormValues) => {
    // Filter employees based on service and poste (Exigence 4.5)
    let filteredEmployees = [...employes];

    if (values.service_ids && values.service_ids.length > 0) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.poste?.service_id && values.service_ids.includes(emp.poste.service_id)
      );
    }

    if (values.poste_ids && values.poste_ids.length > 0) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.poste_id && values.poste_ids.includes(emp.poste_id)
      );
    }

    setPreviewEmployees(filteredEmployees);
    setShowPreview(true);
  };

  const initialValues = {
    type_conge_id: null,
    annee: currentYear,
    jours_acquis: 0,
    service_ids: [],
    poste_ids: [],
  };

  const dialogFooter = (
    <div className="flex justify-end gap-2">
      <Button
        label="Annuler"
        severity="secondary"
        onClick={() => {
          onHide();
          setShowPreview(false);
          setPreviewEmployees([]);
        }}
        disabled={isBulkCreating}
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header="Création en Masse de Soldes"
      style={{ width: '800px' }}
      modal
      footer={dialogFooter}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={bulkCreateSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched, setFieldValue, values, isValid }) => (
          <Form className="space-y-4">
            {!showPreview ? (
              <>
                <Message
                  severity="info"
                  text="Créez des soldes de congés pour plusieurs employés en une seule opération"
                />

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
                  />
                  {errors.type_conge_id && touched.type_conge_id && (
                    <small className="p-error">{String(errors.type_conge_id)}</small>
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
                  />
                  {errors.annee && touched.annee && (
                    <small className="p-error">{String(errors.annee)}</small>
                  )}
                </div>

                <div className="flex flex-col">
                  <label htmlFor="jours_acquis" className="font-medium mb-2">
                    Jours acquis par défaut <span className="text-red-500">*</span>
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
                  {errors.jours_acquis && touched.jours_acquis && (
                    <small className="p-error">{String(errors.jours_acquis)}</small>
                  )}
                  <small className="text-muted-foreground/90 mt-1">
                    Ce nombre de jours sera attribué à tous les employés sélectionnés
                  </small>
                </div>

                <div className="border-t border-border pt-4 mt-4">
                  <h3 className="font-semibold mb-3">Filtrage des employés (optionnel)</h3>
                  
                  <div className="flex flex-col mb-3">
                    <label htmlFor="service_ids" className="font-medium mb-2">
                      Filtrer par service
                    </label>
                    <MultiSelect
                      id="service_ids"
                      name="service_ids"
                      value={values.service_ids}
                      options={serviceOptions}
                      onChange={(e) => setFieldValue('service_ids', e.value)}
                      placeholder="Tous les services"
                      display="chip"
                      filter
                    />
                    <small className="text-muted-foreground/90 mt-1">
                      Laissez vide pour inclure tous les services
                    </small>
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="poste_ids" className="font-medium mb-2">
                      Filtrer par poste
                    </label>
                    <MultiSelect
                      id="poste_ids"
                      name="poste_ids"
                      value={values.poste_ids}
                      options={posteOptions}
                      onChange={(e) => setFieldValue('poste_ids', e.value)}
                      placeholder="Tous les postes"
                      display="chip"
                      filter
                    />
                    <small className="text-muted-foreground/90 mt-1">
                      Laissez vide pour inclure tous les postes
                    </small>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-border">
                  <Button
                    type="button"
                    label="Aperçu"
                    icon="pi pi-eye"
                    onClick={() => handlePreview(values)}
                    disabled={!isValid}
                  />
                </div>
              </>
            ) : (
              <>
                <Message
                  severity="success"
                  text={`${previewEmployees.length} employé(s) seront concerné(s) par cette création en masse`}
                />

                <div className="bg-muted/30 p-4 rounded-lg mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-muted-foreground">Type de congé:</span>
                      <p className="font-semibold">
                        {typesConges.find(t => t.id === values.type_conge_id)?.nom}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Année:</span>
                      <p className="font-semibold">{values.annee}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Jours acquis:</span>
                      <p className="font-semibold">{values.jours_acquis}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Employés concernés:</span>
                      <p className="font-semibold">{previewEmployees.length}</p>
                    </div>
                  </div>
                </div>

                <div className="border border-border rounded-lg overflow-hidden">
                  <DataTable
                    value={previewEmployees}
                    scrollable
                    scrollHeight="300px"
                    size="small"
                    emptyMessage="Aucun employé trouvé avec ces critères"
                  >
                    <Column
                      field="nom"
                      header="Nom"
                      body={(rowData) => `${rowData.nom} ${rowData.prenom}`}
                    />
                    <Column
                      field="service"
                      header="Service"
                      body={(rowData) => rowData.service?.nom || '-'}
                    />
                    <Column
                      field="poste"
                      header="Poste"
                      body={(rowData) => rowData.poste?.titre || '-'}
                    />
                  </DataTable>
                </div>

                {previewEmployees.length === 0 && (
                  <Message
                    severity="warn"
                    text="Aucun employé ne correspond aux critères sélectionnés. Veuillez ajuster les filtres."
                  />
                )}

                <div className="flex justify-end gap-2 pt-4 border-t border-border">
                  <Button
                    type="button"
                    label="Retour"
                    severity="secondary"
                    icon="pi pi-arrow-left"
                    onClick={() => setShowPreview(false)}
                    disabled={isBulkCreating}
                  />
                  <Button
                    type="submit"
                    label="Créer les soldes"
                    icon="pi pi-check"
                    loading={isBulkCreating}
                    disabled={previewEmployees.length === 0}
                  />
                </div>
              </>
            )}
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};

export default BulkCreateSoldeDialog;
