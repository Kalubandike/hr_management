import React from 'react';
import { useRBAC } from '@/hooks/useRBAC';

interface CanProps {
  resource: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Component that conditionally renders children based on user permissions
 * Simpler alternative to PermissionGuard for inline permission checks
 */
export const Can: React.FC<CanProps> = ({
  resource,
  action,
  children,
  fallback = null,
}) => {
  const { hasPermission } = useRBAC();

  if (!hasPermission(resource, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default Can;
