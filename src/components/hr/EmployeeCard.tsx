import React from 'react';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Employe, STATUT_EMPLOI_OPTIONS } from '@/types/user_app';
import { formatDate, formatPhoneNumber, getStatusSeverity } from '@/utils/formatters';

interface EmployeeCardProps {
  employee: Employe;
  onEdit?: (employee: Employe) => void;
  onDelete?: (employee: Employe) => void;
  onView?: (employee: Employe) => void;
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({
  employee,
  onEdit,
  onDelete,
  onView,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const getInitials = (nom: string, prenom: string) => {
    return `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase();
  };

  const getStatusLabel = (status: string) => {
    return STATUT_EMPLOI_OPTIONS.find(opt => opt.value === status)?.label || status;
  };

  const handleView = () => {
    if (onView) {
      onView(employee);
    } else {
      navigate(`${employee.id}`);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(employee);
    } else {
      navigate(`${employee.id}/edit`);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(employee);
    }
  };

  const cardHeader = (
    <div className="flex justify-between items-start p-4 pb-0">
      <div className="flex items-center gap-3">
        <Avatar
          label={getInitials(employee.nom, employee.prenom)}
          size="large"
          shape="circle"
          className="bg-primary text-primary-contrast"
        />
        <div>
          <h3 className="text-lg font-semibold text-foreground m-0">
            {`${employee.nom} ${employee.postnom || ''} ${employee.prenom}`.trim()}
          </h3>
          <p className="text-muted-foreground text-sm m-0">
            {employee.matricule || `EMP-${employee.id}`}
          </p>
        </div>
      </div>
      <Tag
        value={getStatusLabel(employee.statut_emploi)}
        severity={getStatusSeverity(employee.statut_emploi)}
        className="text-xs"
      />
    </div>
  );

  const cardFooter = (
    <div className="flex justify-end gap-2 p-4 pt-0">
      <Button
        icon="pi pi-eye"
        size="small"
        severity="info"
        tooltip={t('actions.view_details')}
        onClick={handleView}
      />
      <Button
        icon="pi pi-pencil"
        size="small"
        severity="warning"
        tooltip={t('actions.edit')}
        onClick={handleEdit}
      />
      {onDelete && (
        <Button
          icon="pi pi-trash"
          size="small"
          severity="danger"
          tooltip={t('actions.delete')}
          onClick={handleDelete}
        />
      )}
    </div>
  );

  return (
    <Card
      header={cardHeader}
      footer={cardFooter}
      className="h-full shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <div className="space-y-3">
        {/* Position and Service */}
        <div>
          <div className="flex items-center gap-2 text-sm">
            <i className="pi pi-briefcase text-muted-foreground" />
            <span className="font-medium">
              {employee.poste?.group?.name || t('employees.no_position')}
            </span>
          </div>
          {employee.poste?.service && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground ml-5">
              <span>{employee.poste.service.titre}</span>
            </div>
          )}
        </div>

        {/* Contact Information */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <i className="pi pi-envelope text-muted-foreground" />
            <span className="truncate">
              {employee.email_professionnel || employee.email_personnel}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <i className="pi pi-phone text-muted-foreground" />
            <span>
              {formatPhoneNumber(employee.telephone_professionnel || employee.telephone_personnel)}
            </span>
          </div>
        </div>

        {/* Employment Details */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <i className="pi pi-calendar text-muted-foreground" />
            <span>
              {t('employees.hired_on')}: {formatDate(employee.date_embauche)}
            </span>
          </div>
          {employee.responsable && (
            <div className="flex items-center gap-2 text-sm">
              <i className="pi pi-user text-muted-foreground" />
              <span>
                {t('employees.reports_to')}: {employee.responsable.nom} {employee.responsable.prenom}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default EmployeeCard;