import React, { useState, useMemo } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Tag } from "primereact/tag";
import { Card } from "primereact/card";
import { Checkbox } from "primereact/checkbox";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import TablePagination from "@/components/TablePagination";
import AccessDenied from "@/common/AccessDenied";
import { useDocumentsAdvanced, useEmployes } from "@/hooks/useUserApp";
import { useRBAC } from "@/hooks/useRBAC";
import { Document, DOCUMENT_TYPE_OPTIONS } from "@/types/user_app";
import {
  formatDate,
  formatDocumentType,
  getStatusSeverity,
} from "@/utils/formatters";
import DocumentPreview from "@/components/documents/DocumentPreview";
import ExpirationTracker from "@/components/documents/ExpirationTracker";
import { TabView, TabPanel } from "primereact/tabview";

const DocumentsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();

  // Check permissions
  const canView = hasPermission('document', 'read');
  const canCreate = hasPermission('document', 'create');
  const canUpdate = hasPermission('document', 'update');
  const canDelete = hasPermission('document', 'delete');
  const canDownload = hasPermission('document', 'download');

  // State for preview and tracking
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Filters state
  const [selectedEmploye, setSelectedEmploye] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [expiringSoon, setExpiringSoon] = useState<boolean>(false);
  const [expired, setExpired] = useState<boolean>(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Ordering state
  const [ordering, setOrdering] = useState<string>('-created_at');

  // Build filters for API
  const filters = useMemo(() => ({
    employeId: selectedEmploye || undefined,
    document_type: (selectedType as any) || undefined,
    expiring_soon: expiringSoon || undefined,
    expired: expired || undefined,
    ordering,
    page,
    limit,
  }), [selectedEmploye, selectedType, expiringSoon, expired, ordering, page, limit]);

  // Data hooks
  const { 
    documents, 
    totalCount,
    isLoading, 
    isFetching,
    deleteDocument, 
    isDeleting,
    downloadDocument,
  } = useDocumentsAdvanced(filters);

  // Get all employees for dropdown (no pagination)
  const { employes: allEmployees } = useEmployes({ no_pagination: true });

  // Access denied if no view permission
  if (!canView) {
    return <AccessDenied description={t('errors.no_permission_view_documents')} />;
  }

  // Options for dropdowns
  const employeOptions = [
    { label: t("documents.filters.all_employees"), value: null },
    ...allEmployees.map((employe) => ({
      label: `${employe.nom} ${employe.prenom}`,
      value: employe.id,
    })),
  ];

  const typeOptions = [
    { label: t("documents.filters.all_types"), value: null },
    ...DOCUMENT_TYPE_OPTIONS,
  ];

  // Handle ordering
  const handleSort = (field: string) => {
    if (ordering === field) {
      setOrdering(`-${field}`);
    } else if (ordering === `-${field}`) {
      setOrdering('');
    } else {
      setOrdering(field);
    }
  };

  const getSortIcon = (field: string) => {
    if (ordering === field) return 'pi pi-sort-amount-up';
    if (ordering === `-${field}`) return 'pi pi-sort-amount-down';
    return 'pi pi-sort-alt';
  };

  // Table columns with ordering support
  const columns: any[] = [
    {
      field: "titre",
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('titre')}>
          {t('documents.columns.title')}
          <i className={getSortIcon('titre')} />
        </div>
      ),
      sortable: false,
    },
    {
      field: "employe_id",
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('employe_id')}>
          {t('documents.columns.employee')}
          <i className={getSortIcon('employe_id')} />
        </div>
      ),
      sortable: false,
      body: (rowData: Document) =>
        `${rowData.employe?.nom || ""} ${rowData.employe?.prenom || ""}`.trim() ||
        "-",
    },
    {
      field: "document_type",
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('document_type')}>
          {t('documents.columns.type')}
          <i className={getSortIcon('document_type')} />
        </div>
      ),
      sortable: false,
      body: (rowData: Document) => (
        <Tag
          value={formatDocumentType(rowData.document_type)}
          severity="info"
        />
      ),
    },
    {
      field: "uploaded_by",
      header: t('documents.columns.uploaded_by'),
      sortable: false,
    },
    {
      field: "created_at",
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('created_at')}>
          {t('documents.columns.upload_date')}
          <i className={getSortIcon('created_at')} />
        </div>
      ),
      sortable: false,
      body: (rowData: Document) => formatDate(rowData.created_at),
    },
    {
      field: "expiry_date",
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('expiry_date')}>
          {t('documents.columns.expiry_date')}
          <i className={getSortIcon('expiry_date')} />
        </div>
      ),
      sortable: false,
      body: (rowData: Document) => {
        if (!rowData.expiry_date) return "-";

        const isExpired = new Date(rowData.expiry_date) < new Date();
        const isExpiringSoon = new Date(rowData.expiry_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        
        return (
          <Tag
            value={formatDate(rowData.expiry_date)}
            severity={isExpired ? "danger" : isExpiringSoon ? "warning" : "success"}
          />
        );
      },
    },
    {
      header: t('documents.columns.actions'),
      body: (rowData: Document) => (
        <div className="flex gap-2">
          {canView && (
            <Button
              icon="pi pi-info-circle"
              size="small"
              severity="secondary"
              tooltip={t('documents.tooltips.details')}
              onClick={() => navigate(`/hr/documents/${rowData.id}`)}
            />
          )}
          {canDownload && (
            <Button
              icon="pi pi-download"
              size="small"
              severity="info"
              tooltip={t('documents.tooltips.download')}
              onClick={() => downloadDocument(rowData.id, rowData.titre)}
            />
          )}
          {canView && (
            <Button
              icon="pi pi-eye"
              size="small"
              severity="help"
              tooltip={t('documents.tooltips.preview')}
              onClick={() => handlePreview(rowData)}
            />
          )}
          {canDelete && (
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              tooltip={t('documents.tooltips.delete')}
              onClick={() => confirmDelete(rowData)}
              loading={isDeleting}
            />
          )}
        </div>
      ),
    },
  ];

  const handlePreview = (document: Document) => {
    setPreviewDocument(document);
    setShowPreview(true);
  };

  const handleDocumentClick = (document: Document) => {
    handlePreview(document);
  };

  const handleNotificationSent = (documentIds: number[]) => {
    console.log('Sending notifications for documents:', documentIds);
  };

  const confirmDelete = (document: Document) => {
    confirmDialog({
      message: t('documents.confirm_delete', { title: document.titre }),
      header: t('messages.delete_confirmation'),
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: () => deleteDocument(document.id),
    });
  };

  const clearFilters = () => {
    setSelectedEmploye(null);
    setSelectedType(null);
    setExpiringSoon(false);
    setExpired(false);
    setOrdering('-created_at');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    const expiredCount = documents.filter(
      (doc) => doc.expiry_date && new Date(doc.expiry_date) < new Date()
    ).length;

    const expiringSoonCount = documents.filter(
      (doc) => doc.expiry_date && 
        new Date(doc.expiry_date) > new Date() &&
        new Date(doc.expiry_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    ).length;

    const contractsCount = documents.filter((doc) => doc.document_type === "CONTRACT").length;

    return [
      {
        title: t('documents.stats.total_documents'),
        value: totalCount,
        icon: 'pi pi-file',
        color: 'bg-blue-500',
      },
      {
        title: t('documents.stats.expired_documents'),
        value: expiredCount,
        icon: 'pi pi-exclamation-triangle',
        color: 'bg-red-500',
      },
      {
        title: t('documents.stats.expiring_soon'),
        value: expiringSoonCount,
        icon: 'pi pi-clock',
        color: 'bg-orange-500',
      },
      {
        title: t('documents.stats.contracts'),
        value: contractsCount,
        icon: 'pi pi-file-edit',
        color: 'bg-green-500',
      },
    ];
  };

  // Handle pagination
  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
    setLimit(event.rows);
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('documents.title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('documents.description')}
          </p>
        </div>
        {canCreate && (
          <Button
            label={t('documents.upload_document')}
            icon="pi pi-upload"
            onClick={() => navigate("/hr/documents/upload")}
          />
        )}
      </div>

      {/* Tabs for different views */}
      <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)} scrollable >
        <TabPanel header={t('documents.tabs.all_documents')} leftIcon="pi pi-file mr-2">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 mt-2">
            {getStatisticsCards().map((stat, index) => (
              <Card key={index} className="shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground">
                      {isLoading ? '...' : stat.value}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <i className={`${stat.icon} text-white text-xl`} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-background rounded-lg shadow-xs p-4 border border-border mb-4 mt-2">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <Dropdown
                    id="employe"
                    value={selectedEmploye}
                    options={employeOptions}
                    onChange={(e) => setSelectedEmploye(e.value)}
                    placeholder={t('documents.filters.select_employee')}
                    className="w-full"
                    filter
                    showClear
                  />
                </div>

                <div className="flex-1 min-w-[200px]">
                  <Dropdown
                    id="type"
                    value={selectedType}
                    options={typeOptions}
                    onChange={(e) => setSelectedType(e.value)}
                    placeholder={t('documents.filters.select_type')}
                    className="w-full"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      inputId="expiring_soon"
                      checked={expiringSoon}
                      onChange={(e) => setExpiringSoon(e.checked || false)}
                    />
                    <label htmlFor="expiring_soon" className="cursor-pointer">
                      {t('documents.filters.expiring_soon')}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      inputId="expired"
                      checked={expired}
                      onChange={(e) => setExpired(e.checked || false)}
                    />
                    <label htmlFor="expired" className="cursor-pointer">
                      {t('documents.filters.expired')}
                    </label>
                  </div>
                </div>

                <div className="flex items-end gap-2">
                  <Button
                    outlined
                    type="button"
                    label={t('actions.clear')}
                    icon="pi pi-times"
                    severity="secondary"
                    onClick={clearFilters}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Loading indicator */}
          {isFetching && !isLoading && (
            <div className="text-center text-muted-foreground mb-2">
              <i className="pi pi-spin pi-spinner mr-2" />
              {t('common.updating')}
            </div>
          )}

          {/* Table */}
          <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
            <TablePagination
              value={documents}
              columns={columns}
              loading={isLoading}
              rows={limit}
              first={(page - 1) * limit}
              totalRecords={totalCount}
              onPageChange={handlePageChange}
            />
          </div>
        </TabPanel>

        <TabPanel header={t('documents.tabs.expiration_tracking')} leftIcon="pi pi-calendar-times mr-2">
          <ExpirationTracker
            documents={documents}
            onDocumentClick={handleDocumentClick}
            onNotificationSent={handleNotificationSent}
            showNotifications={true}
          />
        </TabPanel>
      </TabView>

      {/* Document Preview Dialog */}
      <DocumentPreview
        document={previewDocument}
        visible={showPreview}
        onHide={() => {
          setShowPreview(false);
          setPreviewDocument(null);
        }}
        onDownload={(doc) => downloadDocument(doc.id, doc.titre)}
      />
    </div>
  );
};

export default DocumentsPage;
