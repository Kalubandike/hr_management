import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Divider } from 'primereact/divider';
import { useNavigate, useSearchParams } from 'react-router';
import { Formik, Form } from 'formik';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';

interface ReportConfig {
  name: string;
  description: string;
  type: 'employee' | 'contract' | 'document' | 'salary' | 'audit';
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  filters: {
    services?: number[];
    positions?: number[];
    employeeStatus?: string[];
    contractTypes?: string[];
    documentTypes?: string[];
  };
  columns: string[];
  groupBy?: string;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
  format: 'pdf' | 'excel' | 'csv';
  includeCharts: boolean;
  includeStatistics: boolean;
}

const ReportBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const reportType = searchParams.get('type') as ReportConfig['type'] || 'employee';

  // Available options
  const reportTypes = [
    { label: t('reports.types.employee', 'Employés'), value: 'employee' },
    { label: t('reports.types.contract', 'Contrats'), value: 'contract' },
    { label: t('reports.types.document', 'Documents'), value: 'document' },
    { label: t('reports.types.salary', 'Salaires'), value: 'salary' },
    { label: t('reports.types.audit', 'Audit'), value: 'audit' },
  ];

  const employeeColumns = [
    { label: 'Matricule', value: 'matricule' },
    { label: 'Nom complet', value: 'full_name' },
    { label: 'Email', value: 'email_professionnel' },
    { label: 'Téléphone', value: 'telephone_professionnel' },
    { label: 'Poste', value: 'poste.titre' },
    { label: 'Service', value: 'poste.service.titre' },
    { label: 'Date d\'embauche', value: 'date_embauche' },
    { label: 'Statut', value: 'statut_emploi' },
    { label: 'Salaire de base', value: 'contrat_actuel.salaire_base' }
  ];

  const contractColumns = [
    { label: 'Employé', value: 'employe.full_name' },
    { label: 'Type de contrat', value: 'type_contrat' },
    { label: 'Date de début', value: 'date_debut' },
    { label: 'Date de fin', value: 'date_fin' },
    { label: 'Salaire de base', value: 'salaire_base' },
    { label: 'Devise', value: 'devise' },
    { label: 'Statut', value: 'statut' }
  ];

  const documentColumns = [
    { label: 'Titre', value: 'titre' },
    { label: 'Employé', value: 'employe.full_name' },
    { label: 'Type', value: 'document_type' },
    { label: 'Date d\'upload', value: 'created_at' },
    { label: 'Date d\'expiration', value: 'expiry_date' },
    { label: 'Uploadé par', value: 'uploaded_by' }
  ];

  const getAvailableColumns = (type: string) => {
    switch (type) {
      case 'employee': return employeeColumns;
      case 'contract': return contractColumns;
      case 'document': return documentColumns;
      default: return employeeColumns;
    }
  };

  const validationSchema = yup.object({
    name: yup.string().required('Le nom du rapport est requis').min(3, 'Minimum 3 caractères'),
    description: yup.string().max(500, 'Maximum 500 caractères'),
    type: yup.string().required('Le type de rapport est requis'),
    columns: yup.array().min(1, 'Sélectionnez au moins une colonne'),
    format: yup.string().required('Le format est requis')
  });

  const initialValues: ReportConfig = {
    name: '',
    description: '',
    type: reportType,
    dateRange: {
      start: null,
      end: null
    },
    filters: {},
    columns: [],
    groupBy: '',
    sortBy: '',
    sortOrder: 'asc',
    format: 'pdf',
    includeCharts: false,
    includeStatistics: true
  };

  const handleSubmit = async (values: ReportConfig) => {
    try {
      dispatch(
        setToastAction({
          severity: 'success',
          summary: t('common.success', 'Succès'),
          detail: t('reports.builder.success', { name: values.name }),
          life: 3000,
        }),
      );
      navigate('/hr/reports', {
        state: {
          message: t('reports.builder.success', { name: values.name }),
          type: 'success',
        },
      });
    } catch {
      dispatch(
        setToastAction({
          severity: 'error',
          summary: t('common.error', 'Erreur'),
          detail: t('reports.builder.error', 'Erreur lors de la génération du rapport'),
          life: 3000,
        }),
      );
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('reports.builder.title', 'Constructeur de Rapport')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('reports.builder.description', 'Créez des rapports personnalisés selon vos besoins')}
          </p>
        </div>
        <Button
          label={t('reports.actions.back_to_reports', 'Retour aux Rapports')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/reports/')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, errors, touched, isSubmitting }) => (
          <Form>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Configuration Panel */}
              <div className="lg:col-span-2 space-y-4">
                {/* Basic Information */}
                <Card title="Informations de Base">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nom du Rapport *</label>
                      <InputText
                        value={values.name}
                        onChange={(e) => setFieldValue('name', e.target.value)}
                        placeholder="Ex: Rapport mensuel des employés"
                        className={`w-full ${errors.name && touched.name ? 'p-invalid' : ''}`}
                      />
                      {errors.name && touched.name && (
                        <small className="p-error">{errors.name}</small>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Description</label>
                      <InputText
                        value={values.description}
                        onChange={(e) => setFieldValue('description', e.target.value)}
                        placeholder="Description du rapport (optionnel)"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Type de Rapport *</label>
                      <Dropdown
                        value={values.type}
                        options={reportTypes}
                        onChange={(e) => {
                          setFieldValue('type', e.value);
                          setFieldValue('columns', []); // Reset columns when type changes
                        }}
                        placeholder="Sélectionnez le type"
                        className="w-full"
                      />
                    </div>
                  </div>
                </Card>

                {/* Date Range */}
                <Card title="Période">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Date de début</label>
                      <Calendar
                        value={values.dateRange.start}
                        onChange={(e) => setFieldValue('dateRange.start', e.value)}
                        placeholder="Sélectionnez la date de début"
                        className="w-full"
                        showIcon
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Date de fin</label>
                      <Calendar
                        value={values.dateRange.end}
                        onChange={(e) => setFieldValue('dateRange.end', e.value)}
                        placeholder="Sélectionnez la date de fin"
                        className="w-full"
                        showIcon
                      />
                    </div>
                  </div>
                </Card>

                {/* Columns Selection */}
                <Card title="Colonnes à Inclure">
                  <div>
                    <label className="block text-sm font-medium mb-2">Sélectionnez les colonnes *</label>
                    <MultiSelect
                      value={values.columns}
                      options={getAvailableColumns(values.type)}
                      onChange={(e) => setFieldValue('columns', e.value)}
                      placeholder="Choisissez les colonnes à afficher"
                      className={`w-full ${errors.columns && touched.columns ? 'p-invalid' : ''}`}
                      display="chip"
                    />
                    {errors.columns && touched.columns && (
                      <small className="p-error">{errors.columns}</small>
                    )}
                  </div>
                </Card>

                {/* Sorting and Grouping */}
                <Card title="Tri et Groupement">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Trier par</label>
                      <Dropdown
                        value={values.sortBy}
                        options={getAvailableColumns(values.type)}
                        onChange={(e) => setFieldValue('sortBy', e.value)}
                        placeholder="Choisir la colonne de tri"
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Ordre de tri</label>
                      <Dropdown
                        value={values.sortOrder}
                        options={[
                          { label: 'Croissant', value: 'asc' },
                          { label: 'Décroissant', value: 'desc' }
                        ]}
                        onChange={(e) => setFieldValue('sortOrder', e.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                </Card>
              </div>

              {/* Options Panel */}
              <div className="space-y-4">
                {/* Format Options */}
                <Card title="Options de Format">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Format de sortie *</label>
                      <Dropdown
                        value={values.format}
                        options={[
                          { label: 'PDF', value: 'pdf' },
                          { label: 'Excel', value: 'excel' },
                          { label: 'CSV', value: 'csv' }
                        ]}
                        onChange={(e) => setFieldValue('format', e.value)}
                        className="w-full"
                      />
                    </div>

                    <Divider />

                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Checkbox
                          checked={values.includeCharts}
                          onChange={(e) => setFieldValue('includeCharts', e.checked)}
                        />
                        <label className="ml-2 text-sm">Inclure des graphiques</label>
                      </div>

                      <div className="flex items-center">
                        <Checkbox
                          checked={values.includeStatistics}
                          onChange={(e) => setFieldValue('includeStatistics', e.checked)}
                        />
                        <label className="ml-2 text-sm">Inclure les statistiques</label>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Preview */}
                <Card title="Aperçu">
                  <div className="space-y-2 text-sm">
                    <div><strong>Type:</strong> {reportTypes.find(t => t.value === values.type)?.label}</div>
                    <div><strong>Colonnes:</strong> {values.columns.length}</div>
                    <div><strong>Format:</strong> {values.format.toUpperCase()}</div>
                    {values.dateRange.start && (
                      <div><strong>Période:</strong> 
                        {values.dateRange.start.toLocaleDateString()} - 
                        {values.dateRange.end?.toLocaleDateString() || 'Aujourd\'hui'}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Actions */}
                <div className="space-y-2">
                  <Button
                    type="submit"
                    label="Générer le Rapport"
                    icon="pi pi-play"
                    className="w-full"
                    loading={isSubmitting}
                    disabled={!values.name || values.columns.length === 0}
                  />
                  <Button
                    type="button"
                    label="Aperçu"
                    icon="pi pi-eye"
                    severity="secondary"
                    className="w-full"
                    disabled={!values.name || values.columns.length === 0}
                  />
                  <Button
                    type="button"
                    label="Sauvegarder le Modèle"
                    icon="pi pi-save"
                    severity="help"
                    className="w-full"
                    disabled={!values.name}
                  />
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ReportBuilderPage;