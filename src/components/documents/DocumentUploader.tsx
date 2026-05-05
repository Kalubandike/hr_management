import React, { useState, useRef, useCallback } from 'react';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { useTranslation } from 'react-i18next';

interface DocumentUploaderProps {
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  selectedFile: File | null;
  isUploading?: boolean;
  uploadProgress?: number;
  error?: string;
  accept?: string;
  maxFileSize?: number; // in bytes
  multiple?: boolean;
}

const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  onFileSelect,
  onFileRemove,
  selectedFile,
  isUploading = false,
  uploadProgress = 0,
  error,
  accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif',
  maxFileSize = 10 * 1024 * 1024, // 10MB
  multiple = false,
}) => {
  const { t } = useTranslation();
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Allowed file types with their MIME types
  const allowedTypes = {
    'application/pdf': 'PDF',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/png': 'PNG',
    'image/gif': 'GIF',
  };

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `Le fichier ne peut pas dépasser ${(maxFileSize / 1024 / 1024).toFixed(0)}MB`;
    }

    // Check file type
    if (!Object.keys(allowedTypes).includes(file.type)) {
      const allowedExtensions = Object.values(allowedTypes).join(', ');
      return `Type de fichier non autorisé. Formats acceptés: ${allowedExtensions}`;
    }

    return null;
  };

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const validationError = validateFile(file);

    if (validationError) {
      // Handle validation error through parent component
      return;
    }

    onFileSelect(file);
  }, [onFileSelect, maxFileSize]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    handleFileSelect(files);
  }, [handleFileSelect]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  }, [handleFileSelect]);

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileTypeFromName = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return 'PDF';
      case 'doc': return 'DOC';
      case 'docx': return 'DOCX';
      case 'jpg':
      case 'jpeg': return 'JPG';
      case 'png': return 'PNG';
      case 'gif': return 'GIF';
      default: return 'FILE';
    }
  };

  const getFileIcon = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return 'pi pi-file-pdf';
      case 'doc':
      case 'docx': return 'pi pi-file-word';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'pi pi-image';
      default: return 'pi pi-file';
    }
  };

  return (
    <div className="space-y-4">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Drag & Drop Area */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${isDragOver 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }
          ${isUploading ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
      >
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center">
            <i className={`pi pi-cloud-upload text-2xl ${isDragOver ? 'text-blue-500' : 'text-gray-400'}`}></i>
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              {isDragOver ? 'Déposez le fichier ici' : 'Glissez-déposez votre fichier ici'}
            </p>
            <p className="text-sm text-muted-foreground/90 dark:text-gray-400 mt-1">
              ou <span className="text-blue-600 dark:text-blue-400 font-medium">cliquez pour parcourir</span>
            </p>
          </div>

          <div className="text-xs text-muted-foreground/90 dark:text-gray-400">
            <p>Formats acceptés: {Object.values(allowedTypes).join(', ')}</p>
            <p>Taille maximale: {(maxFileSize / 1024 / 1024).toFixed(0)}MB</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Message severity="error" text={error} />
      )}

      {/* Selected File Display */}
      {selectedFile && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded">
                <i className={`${getFileIcon(selectedFile.name)} text-blue-600 dark:text-blue-300`}></i>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {selectedFile.name}
                </p>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground/90 dark:text-gray-400">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <Tag 
                    value={getFileTypeFromName(selectedFile.name)} 
                    severity="info" 
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
            
            {!isUploading && (
              <Button
                icon="pi pi-times"
                severity="danger"
                text
                rounded
                onClick={(e) => {
                  e.stopPropagation();
                  onFileRemove();
                }}
                tooltip="Supprimer le fichier"
              />
            )}
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Téléchargement en cours...</span>
                <span>{uploadProgress}%</span>
              </div>
              <ProgressBar value={uploadProgress} />
            </div>
          )}
        </Card>
      )}

      {/* File Type Recommendations */}
      <Card title="Types de documents recommandés" className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div>
            <p className="font-medium text-blue-800 dark:text-blue-200">Documents officiels:</p>
            <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
              <li>• Contrat: PDF ou DOC</li>
              <li>• Pièce d'identité: JPG, PNG ou PDF</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-blue-800 dark:text-blue-200">Autres documents:</p>
            <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
              <li>• CV: PDF ou DOC</li>
              <li>• Certificats: PDF ou JPG</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DocumentUploader;