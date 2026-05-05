import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import TablePagination from '@/components/TablePagination';
import ServiceDialog from '@/components/config/ServiceDialog';
import { useServices } from '@/hooks/useUserApp';
import { Service } from '@/types/user_app';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

const ServicesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const { services, isLoading, deleteService, isDeleting } = useServices();

  // Filter services based on search term
  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (service.description && service.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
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
      field: 'description',
      header: t('common.description'),
      sortable: true,
      body: (rowData: Service) => rowData.description || '-',
    },
    {
      header: t('common.actions'),
      body: (rowData: Service) => (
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
    setSelectedService(null);
    setShowDialog(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setShowDialog(true);
  };

  const confirmDelete = (service: Service) => {
    confirmDialog({
      message: t('services.confirm_delete', { name: service.titre }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteService(service.id),
    });
  };

  const handleDialogHide = () => {
    setShowDialog(false);
    setSelectedService(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('services.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('services.description')}
          </p>
        </div>
        <Button
          label={t('services.new_service')}
          icon="pi pi-plus"
          onClick={handleCreate}
        />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('services.total_services')}</p>
              <p className="text-2xl font-bold">{services.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <i className="pi pi-briefcase text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>
        
        <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{t('services.with_description')}</p>
              <p className="text-2xl font-bold text-green-600">
                {services.filter(s => s.description).length}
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
              <p className="text-sm text-muted-foreground">{t('services.filtered_results')}</p>
              <p className="text-2xl font-bold text-purple-600">
                {filteredServices.length}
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
                placeholder={t('services.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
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
          value={filteredServices}
          columns={columns}
          loading={isLoading}
          rows={10}
          first={0}
          totalRecords={filteredServices.length}
          onPageChange={() => {}} // Client-side pagination handled by TablePagination
        />
      </div>

      {/* Dialog */}
      <ServiceDialog
        visible={showDialog}
        onHide={handleDialogHide}
        service={selectedService}
        onSave={handleDialogHide}
      />
    </div>
  );
};

export default ServicesPage;
