import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import TablePagination from '@/components/TablePagination';
import PosteDialog from '@/components/config/PosteDialog';
import { usePostes, useServices } from '@/hooks/useUserApp';
import { Poste } from '@/types/user_app';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

const PostesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedPoste, setSelectedPoste] = useState<Poste | null>(null);

  // Fetch postes with expand=service to load service names
  const { postes, isLoading, deletePoste, isDeleting } = usePostes();
  
  // Fetch services for dropdown filter (use no_pagination)
  const { services } = useServices();

  // Filter postes based on search term and service
  const filteredPostes = postes.filter(poste => {
    const matchesSearch = 
      poste.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      poste.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (poste.description && poste.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (poste.service?.titre && poste.service.titre.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesService = selectedServiceId === null || poste.service_id === selectedServiceId;
    
    return matchesSearch && matchesService;
  });

  const columns = [
    {
      field: 'code',
      header: t('common.code'),
      sortable: true,
    },
    {
      field: 'titre',
      header: t('common.title'),
      sortable: true,
    },
    {
      field: 'service',
      header: t('pages.postes.service'),
      sortable: true,
      body: (rowData: Poste) => rowData.service?.titre || '-',
    },
    {
      field: 'description',
      header: t('common.description'),
      sortable: true,
      body: (rowData: Poste) => rowData.description || '-',
    },
    {
      header: t('common.actions'),
      body: (rowData: Poste) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-pencil"
            size="small"
            severity="warning"
            tooltip={t('actions.edit')}
            onClick={() => handleEdit(rowData)}
          />
          <Button
            icon="pi pi-trash"
            size="small"
            severity="danger"
            tooltip={t('actions.delete')}
            onClick={() => confirmDelete(rowData)}
            loading={isDeleting}
          />
        </div>
      ),
    },
  ];

  const handleCreate = () => {
    setSelectedPoste(null);
    setShowDialog(true);
  };

  const handleEdit = (poste: Poste) => {
    setSelectedPoste(poste);
    setShowDialog(true);
  };

  const confirmDelete = (poste: Poste) => {
    confirmDialog({
      message: t('pages.postes.confirm_delete', { name: poste.titre }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deletePoste(poste.id),
    });
  };

  const handleDialogHide = () => {
    setShowDialog(false);
    setSelectedPoste(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedServiceId(null);
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('pages.postes.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('pages.postes.description')}
          </p>
        </div>
        <Button
          label={t('pages.postes.new_poste')}
          icon="pi pi-plus"
          onClick={handleCreate}
        />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.postes.total_postes')}</p>
              <p className="text-2xl font-bold">{postes.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-briefcase text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.postes.with_description')}</p>
              <p className="text-2xl font-bold text-green-600">
                {postes.filter(p => p.description).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <i className="pi pi-check-circle text-green-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('pages.postes.filtered_results')}</p>
              <p className="text-2xl font-bold text-purple-600">
                {filteredPostes.length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <i className="pi pi-filter text-purple-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          <div className="flex-1">
            <IconField iconPosition="left" className="w-full">
              <InputIcon className="pi pi-search" />
              <InputText
                id="search"
                placeholder={t('pages.postes.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>
          
          <div className="flex-1">
            <Dropdown
              id="service"
              value={selectedServiceId}
              options={[
                { label: t('pages.postes.all_services'), value: null },
                ...services.map(s => ({ label: s.titre, value: s.id }))
              ]}
              onChange={(e) => setSelectedServiceId(e.value)}
              placeholder={t('pages.postes.filter_by_service')}
              className="w-full"
            />
          </div>
          
          <div className="flex items-end">
            <Button
              outlined
              label={t('actions.clear')}
              icon="pi pi-times"
              severity="secondary"
              onClick={clearFilters}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={filteredPostes}
          columns={columns}
          loading={isLoading}
          rows={10}
          first={0}
          totalRecords={filteredPostes.length}
          onPageChange={() => {}} // Client-side pagination handled by TablePagination
        />
      </div>

      {/* Dialog */}
      <PosteDialog
        visible={showDialog}
        onHide={handleDialogHide}
        poste={selectedPoste}
        onSave={handleDialogHide}
      />
    </div>
  );
};

export default PostesPage;
