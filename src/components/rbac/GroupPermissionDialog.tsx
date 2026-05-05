import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { useGroups, usePermissions } from '@/hooks/useUserApp';
import { Group, Permission } from '@/types/user_app';

interface GroupPermissionDialogProps {
  visible: boolean;
  onHide: () => void;
  onSave: (data: { group_id: number; permission_id: number; granted: boolean }) => void;
  existingPermissions?: Array<{ group_id: number; permission_id: number }>;
}

const GroupPermissionDialog: React.FC<GroupPermissionDialogProps> = ({
  visible,
  onHide,
  onSave,
  existingPermissions = [],
}) => {
  const { groups } = useGroups({ no_pagination: true });
  const { permissions } = usePermissions({ no_pagination: true });
  
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [granted, setGranted] = useState(true);

  useEffect(() => {
    if (!visible) {
      setSelectedGroup(null);
      setSelectedPermission(null);
      setGranted(true);
    }
  }, [visible]);

  const handleSubmit = () => {
    if (!selectedGroup || !selectedPermission) return;

    onSave({
      group_id: selectedGroup.id,
      permission_id: selectedPermission.id,
      granted,
    });
  };

  const groupOptions = groups.map((group: Group) => ({
    label: `${group.code} - ${group.name}`,
    value: group,
  }));

  // Filter out permissions already assigned to the selected group
  const availablePermissions = selectedGroup
    ? permissions.filter((permission: Permission) => 
        !existingPermissions.some(
          (ep) => ep.group_id === selectedGroup.id && ep.permission_id === permission.id
        )
      )
    : permissions;

  const permissionOptions = availablePermissions.map((permission: Permission) => ({
    label: `${permission.name} (${permission.resource}.${permission.action})`,
    value: permission,
  }));

  const isValid = selectedGroup && selectedPermission;

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header="Ajouter une Permission au Groupe"
      style={{ width: '500px' }}
      modal
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="group" className="block text-sm font-medium mb-2">
            Groupe <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="group"
            value={selectedGroup}
            options={groupOptions}
            onChange={(e) => setSelectedGroup(e.value)}
            placeholder="Sélectionner un groupe"
            className="w-full"
            filter
          />
        </div>

        <div>
          <label htmlFor="permission" className="block text-sm font-medium mb-2">
            Permission <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="permission"
            value={selectedPermission}
            options={permissionOptions}
            onChange={(e) => setSelectedPermission(e.value)}
            placeholder="Sélectionner une permission"
            className="w-full"
            filter
            disabled={!selectedGroup}
          />
          {selectedGroup && availablePermissions.length === 0 && (
            <small className="text-orange-600">
              Toutes les permissions sont déjà assignées à ce groupe
            </small>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            inputId="granted"
            checked={granted}
            onChange={(e) => setGranted(e.checked || false)}
          />
          <label htmlFor="granted" className="text-sm">
            Permission accordée
          </label>
        </div>

        {selectedPermission && (
          <div className="bg-muted text-muted-foreground p-3 rounded-lg">
            <div className="text-sm">
              <div><strong>Ressource:</strong> {selectedPermission.resource}</div>
              <div><strong>Action:</strong> {selectedPermission.action}</div>
              {selectedPermission.description && (
                <div><strong>Description:</strong> {selectedPermission.description}</div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button
            label="Annuler"
            severity="secondary"
            onClick={onHide}
          />
          <Button
            label="Ajouter"
            onClick={handleSubmit}
            disabled={!isValid}
          />
        </div>
      </div>
    </Dialog>
  );
};

export default GroupPermissionDialog;
