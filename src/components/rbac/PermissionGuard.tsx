import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';

interface PermissionGuardProps {
  resource: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL specified permissions
}

/**
 * Component that conditionally renders children based on user permissions
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  resource,
  action,
  children,
  fallback = null,
  requireAll = true,
}) => {
  const { hasPermission, isLoading } = usePermissions();

  if (isLoading) {
    return <div className="flex justify-center p-4">
      <i className="pi pi-spinner pi-spin text-2xl"></i>
    </div>;
  }

  const hasRequiredPermission = hasPermission(resource, action);

  if (!hasRequiredPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface MultiPermissionGuardProps {
  permissions: Array<{ resource: string; action: string }>;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL specified permissions
}

/**
 * Component that conditionally renders children based on multiple permissions
 */
export const MultiPermissionGuard: React.FC<MultiPermissionGuardProps> = ({
  permissions,
  children,
  fallback = null,
  requireAll = true,
}) => {
  const { hasPermission, isLoading } = usePermissions();

  if (isLoading) {
    return <div className="flex justify-center p-4">
      <i className="pi pi-spinner pi-spin text-2xl"></i>
    </div>;
  }

  const permissionResults = permissions.map(({ resource, action }) => 
    hasPermission(resource, action)
  );

  const hasRequiredPermissions = requireAll 
    ? permissionResults.every(result => result)
    : permissionResults.some(result => result);

  if (!hasRequiredPermissions) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface RoleGuardProps {
  roles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAll?: boolean;
}

/**
 * Component that conditionally renders children based on user roles/groups
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({
  roles,
  children,
  fallback = null,
  requireAll = false,
}) => {
  const { userGroups, isLoading } = usePermissions();

  if (isLoading) {
    return <div className="flex justify-center p-4">
      <i className="pi pi-spinner pi-spin text-2xl"></i>
    </div>;
  }

  const userRoles = userGroups.map(group => group.code);
  
  const hasRequiredRoles = requireAll
    ? roles.every(role => userRoles.includes(role))
    : roles.some(role => userRoles.includes(role));

  if (!hasRequiredRoles) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

/**
 * Higher-order component for permission-based access control
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  resource: string,
  action: string,
  fallback?: React.ComponentType
) {
  return function PermissionWrappedComponent(props: P) {
    const { hasPermission, isLoading } = usePermissions();

    if (isLoading) {
      return <div className="flex justify-center p-4">
        <i className="pi pi-spinner pi-spin text-2xl"></i>
      </div>;
    }

    if (!hasPermission(resource, action)) {
      if (fallback) {
        const FallbackComponent = fallback;
        return <FallbackComponent />;
      }
      return <div className="text-center p-4 text-muted-foreground/90">
        Accès non autorisé
      </div>;
    }

    return <WrappedComponent {...props} />;
  };
}

/**
 * Higher-order component for role-based access control
 */
export function withRole<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  roles: string[],
  requireAll: boolean = false,
  fallback?: React.ComponentType
) {
  return function RoleWrappedComponent(props: P) {
    const { userGroups, isLoading } = usePermissions();

    if (isLoading) {
      return <div className="flex justify-center p-4">
        <i className="pi pi-spinner pi-spin text-2xl"></i>
      </div>;
    }

    const userRoles = userGroups.map(group => group.code);
    const hasRequiredRoles = requireAll
      ? roles.every(role => userRoles.includes(role))
      : roles.some(role => userRoles.includes(role));

    if (!hasRequiredRoles) {
      if (fallback) {
        const FallbackComponent = fallback;
        return <FallbackComponent />;
      }
      return <div className="text-center p-4 text-muted-foreground/90">
        Accès non autorisé
      </div>;
    }

    return <WrappedComponent {...props} />;
  };
}

/**
 * Component for displaying unauthorized access message
 */
export const UnauthorizedAccess: React.FC<{ message?: string }> = ({ 
  message = "Vous n'avez pas les permissions nécessaires pour accéder à cette ressource." 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <i className="pi pi-lock text-6xl text-gray-400 mb-4"></i>
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Accès non autorisé</h2>
      <p className="text-muted-foreground/90 max-w-md">{message}</p>
    </div>
  );
};

export default PermissionGuard;