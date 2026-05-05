import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { useParams, useNavigate, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { documentService } from '@/services/userAppService';
import { formatDate } from '@/utils/formatters';

const DocumentComparisonPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const version1Id = searchParams.get('version1');
  const version2Id = searchParams.get('version2');

  const { data: comparisonData, isLoading } = useQuery({
    queryKey: ['documentComparison', id, version1Id, version2Id],
    queryFn: () => documentService.compareVersions(
      Number(id),
      Number(version1Id),
      Number(version2Id)
    ),
    enabled: !!id && !!version1Id && !!version2Id,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-center h-64">
          <i className="pi pi-spin pi-spinner text-4xl text-blue-500"></i>
        </div>
      </div>
    );
  }

  if (!comparisonData) {
    return (
      <div className="p-4 space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Comparaison impossible</h2>
          <p className="text-muted-foreground mb-4">
            Impossible de comparer les versions sélectionnées.
          </p>
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            onClick={() => navigate(-1)}
          />
        </div>
      </div>
    );
  }

  const { version1, version2, differences } = comparisonData;

  const renderMetadataComparison = (field: string, label: string) => {
    const value1 = version1[field];
    const value2 = version2[field];
    const isDifferent = value1 !== value2;

    return (
      <div className={`p-3 rounded ${isDifferent ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'}`}>
        <div className="font-medium text-sm text-muted-foreground mb-2">{label}</div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Version {version1.version_number}</div>
            <div className={isDifferent ? 'text-red-600 font-medium' : ''}>
              {value1 || '-'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Version {version2.version_number}</div>
            <div className={isDifferent ? 'text-green-600 font-medium' : ''}>
              {value2 || '-'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Comparaison de Versions</h1>
          <p className="text-muted-foreground mt-1">
            Comparaison entre la version {version1.version_number} et la version {version2.version_number}
          </p>
        </div>
        <Button
          label="Retour"
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate(-1)}
        />
      </div>

      {/* Summary */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-2">Différences trouvées</div>
            <div className="text-3xl font-bold text-blue-600">{differences.length}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-2">Version 1</div>
            <Tag value={`v${version1.version_number}`} severity="info" className="text-lg" />
            <div className="text-xs text-muted-foreground mt-1">
              {formatDate(version1.uploaded_at)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-2">Version 2</div>
            <Tag value={`v${version2.version_number}`} severity="success" className="text-lg" />
            <div className="text-xs text-muted-foreground mt-1">
              {formatDate(version2.uploaded_at)}
            </div>
          </div>
        </div>
      </Card>

      {/* Side by Side Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Version 1 */}
        <Card title={`Version ${version1.version_number}`} className="h-full">
          <div className="space-y-3">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Date de téléchargement</div>
              <div className="text-foreground">{formatDate(version1.uploaded_at)}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Téléchargé par</div>
              <div className="text-foreground">{version1.uploaded_by}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Taille du fichier</div>
              <div className="text-foreground">{version1.file_size} bytes</div>
            </div>
            {version1.description && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Description</div>
                <div className="text-foreground">{version1.description}</div>
              </div>
            )}
          </div>
        </Card>

        {/* Version 2 */}
        <Card title={`Version ${version2.version_number}`} className="h-full">
          <div className="space-y-3">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Date de téléchargement</div>
              <div className="text-foreground">{formatDate(version2.uploaded_at)}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Téléchargé par</div>
              <div className="text-foreground">{version2.uploaded_by}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Taille du fichier</div>
              <div className="text-foreground">{version2.file_size} bytes</div>
            </div>
            {version2.description && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Description</div>
                <div className="text-foreground">{version2.description}</div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Metadata Differences */}
      {differences.length > 0 && (
        <Card title="Différences de Métadonnées">
          <div className="space-y-3">
            {differences.map((diff: any, index: number) => (
              <div key={index}>
                {renderMetadataComparison(diff.field, diff.label)}
              </div>
            ))}
          </div>
        </Card>
      )}

      {differences.length === 0 && (
        <Card>
          <div className="text-center text-muted-foreground py-8">
            <i className="pi pi-check-circle text-4xl text-green-500 mb-4 block"></i>
            <p>Aucune différence de métadonnées détectée entre ces versions.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default DocumentComparisonPage;
