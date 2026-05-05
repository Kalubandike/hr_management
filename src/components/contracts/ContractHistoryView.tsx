import React from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { useHistoriqueContrats } from '@/hooks/useUserApp';
import { HistoriqueContrat } from '@/types/user_app';
import { formatDate, formatCurrency } from '@/utils/formatters';

interface ContractHistoryViewProps {
  contractId: number;
  currency?: string;
}

const ContractHistoryView: React.FC<ContractHistoryViewProps> = ({ 
  contractId, 
  currency = 'USD' 
}) => {
  const { historiqueContrats, isLoading } = useHistoriqueContrats(contractId);

  const dateTemplate = (rowData: HistoriqueContrat) => {
    return formatDate(rowData.date_modification);
  };

  const salaryChangeTemplate = (rowData: HistoriqueContrat) => {
    const oldSalary = formatCurrency(rowData.ancien_salaire, currency);
    const newSalary = formatCurrency(rowData.nouveau_salaire, currency);
    
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-red-600 line-through">{oldSalary}</span>
          <i className="pi pi-arrow-right text-gray-400"></i>
          <span className="text-green-600 font-semibold">{newSalary}</span>
        </div>
        {rowData.nouveau_salaire > rowData.ancien_salaire ? (
          <Tag value="Augmentation" severity="success" className="w-fit" />
        ) : rowData.nouveau_salaire < rowData.ancien_salaire ? (
          <Tag value="Diminution" severity="danger" className="w-fit" />
        ) : (
          <Tag value="Aucun changement" severity="info" className="w-fit" />
        )}
      </div>
    );
  };

  const primeFonctionTemplate = (rowData: HistoriqueContrat) => {
    return formatCurrency(rowData.prime_fonction, currency);
  };

  const indemniteTemplate = (rowData: HistoriqueContrat) => {
    if (!rowData.indemnites || Object.keys(rowData.indemnites).length === 0) {
      return '-';
    }

    return (
      <div className="flex flex-col gap-1">
        {Object.entries(rowData.indemnites).map(([key, value]) => (
          <div key={key} className="text-sm">
            <span className="font-medium">{key}:</span> {formatCurrency(value as number, currency)}
          </div>
        ))}
      </div>
    );
  };

  const cotisationTemplate = (rowData: HistoriqueContrat) => {
    if (!rowData.cotisations || Object.keys(rowData.cotisations).length === 0) {
      return '-';
    }

    return (
      <div className="flex flex-col gap-1">
        {Object.entries(rowData.cotisations).map(([key, value]) => (
          <div key={key} className="text-sm">
            <span className="font-medium">{key}:</span> {value}%
          </div>
        ))}
      </div>
    );
  };

  const allocationTemplate = (rowData: HistoriqueContrat) => {
    return formatCurrency(rowData.allocation_familiale, currency);
  };

  const avantagesTemplate = (rowData: HistoriqueContrat) => {
    return formatCurrency(rowData.autres_avantages, currency);
  };

  const commentaireTemplate = (rowData: HistoriqueContrat) => {
    return rowData.commentaire ? (
      <div className="max-w-xs">
        <p className="text-sm text-muted-foreground truncate" title={rowData.commentaire}>
          {rowData.commentaire}
        </p>
      </div>
    ) : '-';
  };

  if (isLoading) {
    return (
      <Card title="Historique des Modifications">
        <div className="flex items-center justify-center h-32">
          <i className="pi pi-spin pi-spinner text-2xl text-blue-500"></i>
        </div>
      </Card>
    );
  }

  if (!historiqueContrats || historiqueContrats.length === 0) {
    return (
      <Card title="Historique des Modifications">
        <div className="text-center text-muted-foreground/90 py-8">
          <i className="pi pi-history text-4xl mb-4 block"></i>
          <p>Aucune modification enregistrée pour ce contrat.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Historique des Modifications" className="mt-4">
      <DataTable
        value={historiqueContrats}
        paginator
        rows={5}
        rowsPerPageOptions={[5, 10, 25]}
        className="p-datatable-sm"
        emptyMessage="Aucune modification trouvée"
        sortField="date_modification"
        sortOrder={-1}
      >
        <Column
          field="date_modification"
          header="Date"
          body={dateTemplate}
          sortable
          style={{ width: '120px' }}
        />
        <Column
          header="Changement de Salaire"
          body={salaryChangeTemplate}
          style={{ width: '200px' }}
        />
        <Column
          field="prime_fonction"
          header="Prime de Fonction"
          body={primeFonctionTemplate}
          style={{ width: '120px' }}
        />
        <Column
          header="Indemnités"
          body={indemniteTemplate}
          style={{ width: '150px' }}
        />
        <Column
          header="Cotisations"
          body={cotisationTemplate}
          style={{ width: '120px' }}
        />
        <Column
          field="allocation_familiale"
          header="Allocation Familiale"
          body={allocationTemplate}
          style={{ width: '130px' }}
        />
        <Column
          field="autres_avantages"
          header="Autres Avantages"
          body={avantagesTemplate}
          style={{ width: '120px' }}
        />
        <Column
          field="commentaire"
          header="Commentaire"
          body={commentaireTemplate}
          style={{ width: '150px' }}
        />
      </DataTable>
    </Card>
  );
};

export default ContractHistoryView;