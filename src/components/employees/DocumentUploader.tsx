import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { FileUpload } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';
import { 
  DOCUMENT_TYPE_OPTIONS
} from '@/types/user_app';

import { documentValidationSchema, DocumentUploadItem } from '@/schemas/multiStepEmployeeValidation';

interface DocumentUploaderProps {
  onUpload: (document: DocumentUploadItem) => void;
  onCancel: () => void;
}

const DocumentUploader: React.FC<DocumentUploaderProps> = ({ onUpload, onCancel }) => {
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const toast = useRef<Toast>(null);
  const fileUploadRef = useRef<FileUpload>(null);

  const initialValues = {
    document_type: '',
    titre: '',
    description: '',
    expiry_date: '',
    uploaded_by: '',
  };

  const handleFileSelect = (event: any) => {
    const file = event.files[0];
    if (file) {
      // Vérifier la taille du fichier (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.current?.show({
          severity: 'error',
          summary: t('error', 'Erreur'),
          detail: t('document.file_too_large', 'Le fichier est trop volumineux (max 10MB)'),
          life: 5000
        });
        return;
      }

      // Vérifier le type de fichier
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (!allowedTypes.includes(file.type)) {
        toast.current?.show({
          severity: 'error',
          summary: t('error', 'Erreur'),
          detail: t('document.invalid_file_type', 'Type de fichier non supporté'),
          life: 5000
        });
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleSubmit = async (values: any) => {
    if (!selectedFile) {
      toast.current?.show({
        severity: 'error',
        summary: t('error', 'Erreur'),
        detail: t('document.no_file_selected', 'Veuillez sélectionner un fichier'),
        life: 5000
      });
      return;
    }

    try {
      await documentValidationSchema.validate({
        ...values,
        file: selectedFile
      }, { abortEarly: false });

      const documentItem: DocumentUploadItem = {
        file: selectedFile,
        document_type: values.document_type,
        titre: values.titre,
        description: values.description,
        expiry_date: values.expiry_date || undefined,
      };

      onUpload(documentItem);
      
      toast.current?.show({
        severity: 'success',
        summary: t('success', 'Succès'),
        detail: t('document.added_to_cart', 'Document ajouté au panier'),
        life: 3000
      });

    } catch (error: any) {
      if (error.inner) {
        error.inner.forEach((err: any) => {
          toast.current?.show({
            severity: 'error',
            summary: t('validation.error', 'Erreur de validation'),
            detail: err.message,
            life: 5000
          });
        });
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const customUploadTemplate = () => {
    return (
      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
        {selectedFile ? (
          <div className="space-y-3">
            <i className="pi pi-file text-4xl text-primary" />
            <div>
              <p className="font-medium">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)} • {selectedFile.type}
              </p>
            </div>
            <Button
              label={t('document.change_file', 'Changer de fichier')}
              icon="pi pi-refresh"
              severity="secondary"
              size="small"
              onClick={() => {
                setSelectedFile(null);
                fileUploadRef.current?.clear();
              }}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <i className="pi pi-cloud-upload text-4xl text-muted-foreground" />
            <div>
              <p className="font-medium">{t('document.drag_drop_or_click', 'Glissez-déposez ou cliquez pour sélectionner')}</p>
              <p className="text-sm text-muted-foreground">
                {t('document.supported_formats', 'PDF, Word, Images (max 10MB)')}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Toast ref={toast} />
      
      <Formik
        initialValues={initialValues}
        validationSchema={documentValidationSchema.omit(['file'])}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, errors, touched, isSubmitting }) => (
          <Form className="space-y-4">
            {/* Upload de fichier */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('document.file', 'Fichier')} <span className="text-red-500">*</span>
              </label>
              <FileUpload
                ref={fileUploadRef}
                mode="basic"
                name="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                maxFileSize={10000000}
                onSelect={handleFileSelect}
                chooseLabel={t('document.choose_file', 'Choisir un fichier')}
                className="w-full"
                customUpload
                uploadHandler={() => {}}
              />
              {selectedFile && (
                <div className="mt-2 p-3 bg-muted rounded border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <i className="pi pi-file text-primary" />
                      <div>
                        <p className="text-sm font-medium">{selectedFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      icon="pi pi-times"
                      severity="danger"
                      text
                      size="small"
                      onClick={() => {
                        setSelectedFile(null);
                        fileUploadRef.current?.clear();
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Type de document */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('document.type', 'Type de document')} <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.document_type}
                onChange={(e) => setFieldValue('document_type', e.value)}
                options={DOCUMENT_TYPE_OPTIONS}
                className={`w-full ${errors.document_type && touched.document_type ? 'p-invalid' : ''}`}
                placeholder={t('document.select_type', 'Sélectionnez le type')}
              />
              <ErrorMessage name="document_type" component="small" className="p-error block mt-1" />
            </div>

            {/* Titre */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('document.title', 'Titre')} <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.titre}
                onChange={(e) => setFieldValue('titre', e.target.value)}
                className={`w-full ${errors.titre && touched.titre ? 'p-invalid' : ''}`}
                placeholder={t('document.enter_title', 'Entrez le titre du document')}
              />
              <ErrorMessage name="titre" component="small" className="p-error block mt-1" />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('document.description', 'Description')}
              </label>
              <InputTextarea
                value={values.description}
                onChange={(e) => setFieldValue('description', e.target.value)}
                className="w-full"
                rows={3}
                placeholder={t('document.enter_description', 'Description du document (optionnel)')}
              />
            </div>

            {/* Date d'expiration */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('document.expiry_date', 'Date d\'expiration')}
              </label>
              <Calendar
                value={values.expiry_date ? new Date(values.expiry_date) : null}
                onChange={(e) => setFieldValue('expiry_date', e.value)}
                dateFormat="dd/mm/yy"
                className="w-full"
                placeholder={t('document.select_expiry_date', 'Sélectionnez la date (optionnel)')}
                minDate={new Date()}
                showIcon
              />
              <small className="text-muted-foreground">
                {t('document.expiry_date_help', 'Laissez vide si le document n\'expire pas')}
              </small>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4 border-t border-border">
              <Button
                type="button"
                label={t('actions.cancel', 'Annuler')}
                severity="secondary"
                onClick={onCancel}
                disabled={isSubmitting}
              />
              <Button
                type="submit"
                label={t('document.add_to_cart', 'Ajouter au panier')}
                icon="pi pi-plus"
                loading={isSubmitting}
                disabled={!selectedFile}
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default DocumentUploader;