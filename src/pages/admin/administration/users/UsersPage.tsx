import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { userService } from '@/services/userAppService';
import { useRBAC } from '@/hooks/useRBAC';
import { User } from '@/types/user_app';
import { formatDate, formatDateWithTime } from '@/utils/formatters';

const UsersPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('user', 'read');
  const canCreate = hasPermission('user', 'create');
  const canUpdate = hasPermission('user', 'update');
  const canDelete = hasPermission('user', 'delete');
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | null>(null);
  const [isStaffFilter, setIsStaffFilter] = useState<boolean | null>(null);
  const [isSuperuserFilter, setIsSuperuserFilter] = useState<boolean | null>(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Ordering state
  const [ordering, setOrdering] = useState<string>('-date_joined');

  // Build filters for API
  // Expand relations to avoid N+1 queries: employe, groups
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
      ordering,
      expand: 'employe,groups', // Load related employee and groups data
    };
    
    if (searchTerm) params.search = searchTerm;
    if (isActiveFilter !== null) params.is_active = isActiveFilter;
    if (isStaffFilter !== null) params.is_staff = isStaffFilter;
    if (isSuperuserFilter !== null) params.is_superuser = isSuperuserFilter;
    
    return params;
  }, [searchTerm, isActiveFilter, isStaffFilter, isSuperuserFilter, ordering, page, limit]);
  
  // Data hooks
  const { data: usersData, isLoading, isFetching } = useQuery({
    queryKey: ['users', apiFilters],
    queryFn: () => userService.getAll(apiFilters),
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: userService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      dispatch(setToastAction({
        severity: 'success',
        summary: t('messages.success'),
        detail: t('users.delete_success'),
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: t('messages.error'),
        detail: t('users.delete_error'),
        life: 3000,
      }));
    },
  });

  const users = usersData?.results || [];
  const totalCount = usersData?.count || 0;

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description={t('errors.no_permission_view_users')} />
    );
  }

  // Options for dropdowns
  const statusOptions = [
    { label: t('users.filters.all_statuses'), value: null },
    { label: t('users.filters.active'), value: true },
    { label: t('users.filters.inactive'), value: false },
  ];

  const staffOptions = [
    { label: t('users.filters.all_staff'), value: null },
    { label: t('users.filters.staff_only'), value: true },
    { label: t('users.filters.non_staff'), value: false },
  ];

  const superuserOptions = [
    { label: t('users.filters.all_superusers'), value: null },
    { label: t('users.filters.superuser_only'), value: true },
    { label: t('users.filters.non_superuser'), value: false },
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
      field: 'email',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('email')}>
          {t('users.columns.email')}
          <i className={getSortIcon('email')} />
        </div>
      ),
      sortable: false,
    },
    {
      field: 'nom',
      header: t('users.columns.full_name'),
      sortable: false,
      body: (rowData: User) => {
        if (rowData.nom && rowData.prenom) {
          return `${rowData.nom} ${rowData.prenom}`;
        }
        if (rowData.employe) {
          return `${rowData.employe.nom} ${rowData.employe.prenom}`;
        }
        return '-';
      },
    },
    {
      field: 'phone',
      header: t('users.columns.phone'),
      sortable: false,
      body: (rowData: User) => rowData.phone || rowData.employe?.telephone_professionnel || '-',
    },
    {
      field: 'employe_id',
      header: t('users.columns.linked_employee'),
      sortable: false,
      body: (rowData: User) => {
        if (rowData.employe) {
          return (
            <div>
              <div>{rowData.employe.nom} {rowData.employe.prenom}</div>
              <small className="text-muted-foreground/90">{rowData.employe.poste?.group?.name || t('users.no_position')}</small>
            </div>
          );
        }
        return '-';
      },
    },
    {
      field: 'is_active',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('is_active')}>
          {t('users.columns.status')}
          <i className={getSortIcon('is_active')} />
        </div>
      ),
      sortable: false,
      body: (rowData: User) => (
        <Tag
          value={rowData.is_active ? t('users.status.active') : t('users.status.inactive')}
          severity={rowData.is_active ? 'success' : 'danger'}
        />
      ),
    },
    {
      field: 'roles',
      header: t('users.columns.roles'),
      body: (rowData: User) => (
        <div className="flex gap-1 flex-wrap">
          {rowData.is_superuser && (
            <Tag value={t('users.roles.super_admin')} severity="danger" className="text-xs" />
          )}
          {rowData.is_staff && (
            <Tag value={t('users.roles.staff')} severity="warning" className="text-xs" />
          )}
          {!rowData.is_superuser && !rowData.is_staff && (
            <Tag value={t('users.roles.user')} severity="info" className="text-xs" />
          )}
        </div>
      ),
    },
    {
      field: 'last_login',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('last_login')}>
          {t('users.columns.last_login')}
          <i className={getSortIcon('last_login')} />
        </div>
      ),
      sortable: false,
      body: (rowData: User) => rowData.last_login ? formatDateWithTime(rowData.last_login) : t('users.never_logged_in'),
    },
    {
      field: 'date_joined',
      header: (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort('date_joined')}>
          {t('users.columns.date_joined')}
          <i className={getSortIcon('date_joined')} />
        </div>
      ),
      sortable: false,
      body: (rowData: User) => formatDate(rowData.date_joined),
    },
    {
      header: t('users.columns.actions'),
      body: (rowData: User) => (
        <div className="flex gap-2">
          {canUpdate && (
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip={t('actions.edit')}
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          )}
          {canDelete && (
            <Button
              icon="pi pi-trash"
              size="small"
              severity="danger"
              tooltip={t('actions.delete')}
              onClick={() => confirmDelete(rowData)}
              loading={deleteMutation.isPending}
              disabled={rowData.is_superuser}
            />
          )}
        </div>
      ),
    },
  ];

  const confirmDelete = (user: User) => {
    if (user.is_superuser) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: t('messages.warning'),
        detail: t('users.cannot_delete_superuser'),
        life: 3000,
      }));
      return;
    }

    confirmDialog({
      message: t('users.confirm_delete', { email: user.email }),
      header: t('messages.delete_confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => deleteMutation.mutate(user.id),
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setIsActiveFilter(null);
    setIsStaffFilter(null);
    setIsSuperuserFilter(null);
    setOrdering('-date_joined');
    setPage(1);
  };

  // Statistics cards data
  const getStatisticsCards = () => {
    return [
      {
        title: t('users.stats.total_users'),
        value: totalCount,
        icon: 'pi pi-users',
        color: 'bg-blue-500',
      },
      {
        title: t('users.stats.active_users'),
        value: users.filter(user => user.is_active).length,
        icon: 'pi pi-check-circle',
        color: 'bg-green-500',
      },
      {
        title: t('users.stats.administrators'),
        value: users.filter(user => user.is_superuser || user.is_staff).length,
        icon: 'pi pi-shield',
        color: 'bg-red-500',
      },
      {
        title: t('users.stats.with_employee'),
        value: users.filter(user => user.employe_id).length,
        icon: 'pi pi-link',
        color: 'bg-purple-500',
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
          <h1 className="text-2xl font-bold text-foreground">{t('users.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('users.description')}
          </p>
        </div>
        {canCreate && (
          <Button
            label={t('users.new_user')}
            icon="pi pi-plus"
            onClick={() => navigate('create')}
          />
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <IconField iconPosition="left" className="w-full">
                <InputIcon className="pi pi-search" />
                <InputText
                  id="search"
                  placeholder={t('users.filters.search_placeholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </IconField>
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="status"
                value={isActiveFilter}
                options={statusOptions}
                onChange={(e) => setIsActiveFilter(e.value)}
                placeholder={t('users.filters.select_status')}
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="staff"
                value={isStaffFilter}
                options={staffOptions}
                onChange={(e) => setIsStaffFilter(e.value)}
                placeholder={t('users.filters.select_staff')}
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <Dropdown
                id="superuser"
                value={isSuperuserFilter}
                options={superuserOptions}
                onChange={(e) => setIsSuperuserFilter(e.value)}
                placeholder={t('users.filters.select_superuser')}
                className="w-full"
              />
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
        <div className="text-center text-muted-foreground">
          <i className="pi pi-spin pi-spinner mr-2" />
          {t('common.updating')}
        </div>
      )}

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={users}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default UsersPage;
