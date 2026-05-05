import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { useTranslation } from 'react-i18next';
import { Document } from '@/types/user_app';

interface DocumentPreviewProps {
  document: Document | null;
  visible: boolean;
  onHide: () => void;
  onDownload?: (document: Document) => void;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  visible,
  onHide,
  onDownload,
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  if (!document) return null;

  const getFileExtension = (fileName: string): string => {
    return fileName.split('.').pop()?.toLowerCase() || '';
  };

  const isImageFile = (fileName: string): boolean => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    return imageExtensions.includes(getFileExtension(fileName));
  };

  const isPdfFile = (fileName: string): boolean => {
    return getFileExtension(fileName) === 'pdf';
  };

  const isPreviewable = (fileName: string): boolean => {
    return isImageFile(fileName) || isPdfFile(fileName);
  };

  const renderPreviewContent = () => {
    if (!isPreviewable(document.file)) {
      return (
        <div className="text-center py-8">
          <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <i className="pi pi-file text-2xl text-gray-400"></i>
          </div>
          <p className="text-muted-foreground dark:text-gray-400 mb-4">
            Aperçu non disponible pour ce type de fichier
          </p>
          <Button
            label="Télécharger pour voir"
            icon="pi pi-download"
            onClick={() => onDownload?.(document)}
          />
        </div>
      );
    }

    if (isImageFile(document.file)) {
      return (
        <div className="text-center">
          <img
            src={document.file}
            alt={document.titre}
            className="max-w-full max-h-96 mx-auto rounded shadow"
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setError('Erreur lors du chargement de l\'image');
            }}
          />
        </div>
      );
    }

    if (isPdfFile(document.file)) {
      return (
        <div className="w-full h-96">
          <iframe
            src={`${document.file}#toolbar=0`}
            className="w-full h-full border rounded"
            title={document.titre}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setError('Erreur lors du chargement du PDF');
            }}
          />
        </div>
      );
    }

    return null;
  };

  const dialogHeader = (
    <div className="flex justify-between items-center w-full">
      <div>
        <h3 className="text-lg font-semibold">{document.titre}</h3>
        <p className="text-sm text-muted-foreground/90 dark:text-gray-400">
          {document.employe?.nom} {document.employe?.prenom}
        </p>
      </div>
      <div className="flex gap-2">
        {onDownload && (
          <Button
            icon="pi pi-download"
            severity="info"
            text
            rounded
            tooltip="Télécharger"
            onClick={() => onDownload(document)}
          />
        )}
        <Button
          icon="pi pi-external-link"
          severity="help"
          text
          rounded
          tooltip="Ouvrir dans un nouvel onglet"
          onClick={() => window.open(document.file, '_blank')}
        />
      </div>
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={dialogHeader}
      style={{ width: '80vw', maxWidth: '800px' }}
      modal
      maximizable
      className="document-preview-dialog"
    >
      <div className="space-y-4">
        {/* Document Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Type:</span>
              <span className="ml-2">{document.document_type}</span>
            </div>
            <div>
              <span className="font-medium">Téléchargé par:</span>
              <span className="ml-2">{document.uploaded_by}</span>
            </div>
            <div>
              <span className="font-medium">Date de téléchargement:</span>
              <span className="ml-2">
                {new Date(document.created_at).toLocaleDateString('fr-FR')}
              </span>
            </div>
            {document.expiry_date && (
              <div>
                <span className="font-medium">Date d'expiration:</span>
                <span className="ml-2">
                  {new Date(document.expiry_date).toLocaleDateString('fr-FR')}
                </span>
              </div>
            )}
          </div>
          {document.description && (
            <div className="mt-3">
              <span className="font-medium">Description:</span>
              <p className="mt-1 text-muted-foreground dark:text-gray-400">
                {document.description}
              </p>
            </div>
          )}
        </div>

        {/* Preview Content */}
        <div className="border rounded p-4 min-h-96 flex items-center justify-center">
          {isLoading && (
            <div className="text-center">
              <ProgressSpinner />
              <p className="mt-2 text-muted-foreground dark:text-gray-400">
                Chargement de l'aperçu...
              </p>
            </div>
          )}

          {error && (
            <Message severity="error" text={error} />
          )}

          {!isLoading && !error && renderPreviewContent()}
        </div>
      </div>
    </Dialog>
  );
};

export default DocumentPreview;