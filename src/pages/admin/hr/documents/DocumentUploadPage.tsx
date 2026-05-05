import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDocuments, useEmployes } from '@/hooks/useUserApp';
import { DOCUMENT_TYPE_OPTIONS } from '@/types/user_app';
import { documentSchema } from '@/schemas/userAppSchemas';
import DocumentUploader from '@/components/documents/DocumentUploader';

const DocumentUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>('');

  // Data hooks
  const { uploadDocument, isUploading } = useDocuments();
  const { employes } = useEmployes();

  // Options for dropdowns
  const employeOptions = employes.map(employe => ({
    label: `${employe.nom} ${employe.prenom} - ${employe.poste?.group?.name || 'Sans poste'}`,
    value: employe.id,
  }));

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setUploadError('');
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setUploadError('');
  };

  const handleSubmit = async (values: any) => {
    if (!selectedFile) {
      setUploadError(t('forms.please_select_file'));
      return;
    }

    try {
      const formData = new FormData();
      
      // Add form fields
      Object.keys(values).forEach(key => {
        if (values[key] !== null && values[key] !== undefined && values[key] !== '') {
          if (key === 'expiry_date' && values[key]) {
            formData.append(key, new Date(values[key]).toISOString().split('T')[0]);
          } else {
            formData.append(key, values[key]);
          }
        }
      });

      // Add file
      formData.append('file', selectedFile);

      uploadDocument(formData);
      navigate('/hr/documents');
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      setUploadError(t('forms.upload_error'));
    }
  };

  const initialValues = {
    employe_id: '',
    document_type: '',
    titre: '',
    description: '',
    uploaded_by: '',
    expiry_date: null,
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('pages.document_upload.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('pages.document_upload.description')}
          </p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/hr/documents/')}
        />
      </div>

      <div className="mx-auto">
        <Formik
          initialValues={initialValues}
          validationSchema={documentSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, errors, touched, setFieldValue, values }) => (
            <Form>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Informations du document */}
                <Card title={t('pages.document_upload.document_info')} className="h-fit">
                  <div className="space-y-4">
                    <div className="flex flex-col">
                      <label htmlFor="employe_id" className="font-medium">
                        {t('pages.document_upload.employee_required')} <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="employe_id"
                        name="employe_id"
                        value={values.employe_id}
                        options={employeOptions}
                        onChange={(e) => setFieldValue('employe_id', e.value)}
                        placeholder={t('forms.select_employee')}
                        filter
                        className={errors.employe_id && touched.employe_id ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="employe_id" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="document_type" className="font-medium">
                        {t('pages.document_upload.document_type_required')} <span className="text-red-500">*</span>
                      </label>
                      <Dropdown
                        id="document_type"
                        name="document_type"
                        value={values.document_type}
                        options={DOCUMENT_TYPE_OPTIONS}
                        onChange={(e) => setFieldValue('document_type', e.value)}
                        placeholder={t('forms.select_type')}
                        className={errors.document_type && touched.document_type ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="document_type" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="titre" className="font-medium">
                        {t('pages.document_upload.title_required')} <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as={InputText}
                        id="titre"
                        name="titre"
                        placeholder={t('forms.contract_example')}
                        className={errors.titre && touched.titre ? 'p-invalid' : ''}
                      />
                      <ErrorMessage name="titre" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="description" className="font-medium">{t('pages.document_upload.description_field')}</label>
                      <Field
                        as={InputTextarea}
                        id="description"
                        name="description"
                        rows={3}
                        placeholder={t('forms.optional_description')}
                      />
                      <ErrorMessage name="description" component="small" className="p-error" />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="expiry_date" className="font-medium">{t('pages.document_upload.expiry_date')}</label>
                      <Calendar
                        id="expiry_date"
                        name="expiry_date"
                        value={values.expiry_date}
                        onChange={(e) => setFieldValue('expiry_date', e.value)}
                        dateFormat="dd/mm/yy"
                        showIcon
                        placeholder={t('forms.optional_expiry')}
                        minDate={new Date()}
                      />
                      <small className="text-muted-foreground/90">
                        {t('forms.leave_empty_no_expiry')}
                      </small>
                    </div>
                  </div>
                </Card>

                {/* Téléchargement de fichier avec drag & drop */}
                <Card title={t('pages.document_upload.file_section')} className="h-fit">
                  <DocumentUploader
                    onFileSelect={handleFileSelect}
                    onFileRemove={handleFileRemove}
                    selectedFile={selectedFile}
                    isUploading={isSubmitting || isUploading}
                    error={uploadError}
                    maxFileSize={10 * 1024 * 1024} // 10MB
                  />
                </Card>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
                <Button
                  type="button"
                  label={t('actions.cancel')}
                  severity="secondary"
                  onClick={() => navigate('/hr/documents')}
                  disabled={isSubmitting || isUploading}
                />
                <Button
                  type="submit"
                  label={t('pages.document_upload.title')}
                  icon="pi pi-upload"
                  loading={isSubmitting || isUploading}
                  disabled={!selectedFile}
                />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default DocumentUploadPage;