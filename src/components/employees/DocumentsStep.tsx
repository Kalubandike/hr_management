import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';

import DocumentUploader from '@/components/employees/DocumentUploader';
import { DocumentUploadItem } from '@/schemas/multiStepEmployeeValidation';

interface DocumentsStepProps {
  values: DocumentUploadItem[];
  setFieldValue: (field: string, value: any) => void;
  employeeData: any;
  contractData: any;
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const DocumentsStep: React.FC<DocumentsStepProps> = ({
  values,
  setFieldValue,
  employeeData,
  contractData,
  onBack,
  onSubmit,
  isSubmitting
}) => {
  const { t } = useTranslation();
  const [showUploader, setShowUploader] = useState(false);

  const addDocumentToCart = (document: DocumentUploadItem) => {
    const updatedDocuments = [...values, document];
    setFieldValue('documents', updatedDocuments);
    setShowUploader(false);
  };

  const removeDocumentFromCart = (index: number) => {
    const updatedDocuments = values.filter((_, i) => i !== index);
    setFieldValue('documents', updatedDocuments);
  };

  const getDocumentTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'CONTRACT': t('documents.types.contract', 'Contrat'),
      'ID': t('documents.types.id', 'Pièce d\'identité'),
      'RESUME': t('documents.types.resume', 'CV'),
      'CERTIFICATE': t('documents.types.certificate', 'Certificat'),
      'PERFORMANCE': t('documents.types.performance', 'Évaluation'),
      'DISCIPLINARY': t('documents.types.disciplinary', 'Disciplinaire'),
      'MEDICAL': t('documents.types.medical', 'Médical'),
      'TRAINING': t('documents.types.training', 'Formation'),
      'OTHER': t('documents.types.other', 'Autre')
    };
    return types[type] || type;
  };

  const getDocumentTypeSeverity = (type: string) => {
    const severities: Record<string, any> = {
      'CONTRACT': 'success',
      'ID': 'info',
      'RESUME': 'warning',
      'CERTIFICATE': 'success',
      'PERFORMANCE': 'info',
      'DISCIPLINARY': 'danger',
      'MEDICAL': 'warning',
      'TRAINING': 'info',
      'OTHER': 'secondary'
    };
    return severities[type] || 'secondary';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const documentTypeBodyTemplate = (rowData: DocumentUploadItem) => {
    return (
      <Tag 
        value={getDocumentTypeLabel(rowData.document_type)} 
        severity={getDocumentTypeSeverity(rowData.document_type)}
      />
    );
  };

  const fileSizeBodyTemplate = (rowData: DocumentUploadItem) => {
    return formatFileSize(rowData.file.size);
  };

  const expiryDateBodyTemplate = (rowData: DocumentUploadItem) => {
    if (!rowData.expiry_date) return '-';
    
    const expiryDate = new Date(rowData.expiry_date);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let severity: any = 'success';
    if (diffDays < 30) severity = 'warning';
    if (diffDays < 7) severity = 'danger';
    
    return (
      <div className="flex flex-col">
        <span>{formatDate(rowData.expiry_date)}</span>
        {diffDays > 0 && (
          <Tag 
            value={`${diffDays} jours`} 
            severity={severity}
            className="mt-1"
          />
        )}
      </div>
    );
  };

  const actionsBodyTemplate = (rowData: DocumentUploadItem, options: any) => {
    return (
      <Button
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        onClick={() => removeDocumentFromCart(options.rowIndex)}
        tooltip={t('actions.delete', 'Supprimer')}
      />
    );
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{t('employee.step3.title', 'Documents')}</h2>
      
      {/* Bouton d'ajout de document */}
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          {t('employee.step3.description', 'Ajoutez les documents nécessaires pour cet employé')}
        </p>
        <Button
          type='button'
          label={t('employee.add_document', 'Ajouter un document')}
          icon="pi pi-plus"
          onClick={() => setShowUploader(true)}
        />
      </div>

      {/* Dialog d'upload de documents */}
      <Dialog
        visible={showUploader}
        onHide={() => setShowUploader(false)}
        header={t('employee.upload_document', 'Uploader un document')}
        style={{ width: '600px' }}
        modal
      >
        <DocumentUploader
          onUpload={addDocumentToCart}
          onCancel={() => setShowUploader(false)}
        />
      </Dialog>

      {/* Liste des documents (Panier) */}
      <Card title={t('employee.documents_cart', 'Documents ajoutés')} className="min-h-[400px]">
        {values.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <i className="pi pi-inbox text-6xl mb-4 block opacity-50" />
            <h3 className="text-lg font-medium mb-2">{t('employee.no_documents_added', 'Aucun document ajouté')}</h3>
            <p className="text-sm mb-4">{t('employee.add_documents_hint', 'Cliquez sur "Ajouter un document" pour commencer')}</p>
            <Button
              type='button'
              label={t('employee.add_first_document', 'Ajouter le premier document')}
              icon="pi pi-plus"
              severity="secondary"
              onClick={() => setShowUploader(true)}
            />
          </div>
        ) : (
          <div>
            <div className="mb-4 flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                {values.length} {t('employee.documents_count', 'document(s) ajouté(s)')}
              </span>
              <Button
                type='button'
                label={t('employee.add_another_document', 'Ajouter un autre')}
                icon="pi pi-plus"
                size="small"
                severity="secondary"
                onClick={() => setShowUploader(true)}
              />
            </div>
            
            <DataTable 
              value={values} 
              className="p-datatable-sm"
              emptyMessage={t('employee.no_documents', 'Aucun document')}
            >
              <Column 
                field="titre" 
                header={t('document.title', 'Titre')}
                style={{ minWidth: '200px' }}
              />
              <Column 
                field="document_type" 
                header={t('document.type', 'Type')}
                body={documentTypeBodyTemplate}
                style={{ minWidth: '120px' }}
              />
              <Column 
                field="file.name" 
                header={t('document.filename', 'Fichier')}
                style={{ minWidth: '200px' }}
              />
              <Column 
                field="file.size" 
                header={t('document.size', 'Taille')}
                body={fileSizeBodyTemplate}
                style={{ minWidth: '100px' }}
              />
              <Column 
                field="expiry_date" 
                header={t('document.expiry_date', 'Expiration')}
                body={expiryDateBodyTemplate}
                style={{ minWidth: '120px' }}
              />
              <Column 
                header={t('actions.title', 'Actions')}
                body={actionsBodyTemplate}
                style={{ width: '80px' }}
              />
            </DataTable>
          </div>
        )}
      </Card>

      {/* Récapitulatif */}
      <Card title={t('employee.summary', 'Récapitulatif')} className="bg-muted/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium mb-3 text-primary">{t('employee.employee_info', 'Informations Employé')}</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('employee.name', 'Nom')}:</span>
                <span className="font-medium">{employeeData.prenom} {employeeData.nom}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('employee.email', 'Email')}:</span>
                <span>{employeeData.email_personnel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('employee.phone', 'Téléphone')}:</span>
                <span>{employeeData.telephone_personnel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('employee.hire_date', 'Date d\'embauche')}:</span>
                <span>{employeeData.date_embauche ? formatDate(employeeData.date_embauche) : '-'}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-3 text-primary">{t('employee.contract_info', 'Informations Contrat')}</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('contract.type', 'Type')}:</span>
                <span className="font-medium">{contractData.type_contrat}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('contract.salary', 'Salaire')}:</span>
                <span className="font-medium text-green-600">
                  {contractData.salaire_base} {contractData.devise}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('contract.start_date', 'Début')}:</span>
                <span>{contractData.date_debut ? formatDate(contractData.date_debut) : '-'}</span>
              </div>
              {contractData.date_fin && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('contract.end_date', 'Fin')}:</span>
                  <span>{formatDate(contractData.date_fin)}</span>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-3 text-primary">{t('employee.documents_info', 'Documents')}</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('document.count', 'Nombre')}:</span>
                <span className="font-medium">{values.length}</span>
              </div>
              {values.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('document.total_size', 'Taille totale')}:</span>
                    <span>{formatFileSize(values.reduce((total, doc) => total + doc.file.size, 0))}</span>
                  </div>
                  <div className="mt-3">
                    <span className="text-muted-foreground text-xs">{t('document.types_included', 'Types inclus')}:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {[...new Set(values.map(doc => doc.document_type))].map(type => (
                        <Tag 
                          key={type}
                          value={getDocumentTypeLabel(type)} 
                          severity={getDocumentTypeSeverity(type)}
                          className="text-xs"
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <Divider />

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            {t('employee.ready_to_create', 'Prêt à créer l\'employé avec toutes ses informations')}
          </p>
          <p className="text-xs text-muted-foreground">
            {t('employee.creation_note', 'L\'employé, son contrat, ses documents et son compte utilisateur seront créés simultanément')}
          </p>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          type="button"
          label={t('actions.back', 'Retour')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
          disabled={isSubmitting}
        />
        <Button
          type="button"
          label={t('employee.create_complete', 'Créer l\'employé complet')}
          icon="pi pi-check"
          onClick={onSubmit}
          loading={isSubmitting}
          disabled={!employeeData.prenom || !employeeData.nom || !contractData.type_contrat}
        />
      </div>
    </div>
  );
};

export default DocumentsStep;