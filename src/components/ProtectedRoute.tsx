import React, { ReactNode } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router';
import { useRBAC } from '@/hooks/useRBAC';
import { Message } from 'primereact/message';
import { Button } from 'primereact/button';

interface ProtectedRouteProps {
  children: ReactNode;
  
  // Permission-based protection
  requiredPermission?: {
    resource: string;
    action: string;
  };
  
  // Multiple permissions (any or all)
  requiredPermissions?: Array<{ resource: string; action: string }>;
  requireAllPermissions?: boolean; // true = all, false = any (default: false)
  
  // Group-based protection
  requiredGroup?: string;
  requiredGroups?: string[];
  requireAllGroups?: boolean; // true = all, false = any (default: false)
  
  // Role-based protection
  requireSuperAdmin?: boolean;
  requireStaff?: boolean;
  
  // Custom check function
  customCheck?: () => boolean;
  
  // Redirect paths
  redirectTo?: string;
  unauthorizedPath?: string;
  
  // Fallback component
  fallback?: ReactNode;
}

/**
 * ProtectedRoute Component
 * Protects routes based on permissions, groups, or custom logic
 * 
 * Usage Examples:
 * 
 * 1. Single permission:
 *    <ProtectedRoute requiredPermission={{ resource: 'employee', action: 'read' }}>
 * 
 * 2. Multiple permissions (any):
 *    <ProtectedRoute requiredPermissions={[
 *      { resource: 'employee', action: 'read' },
 *      { resource: 'employee', action: 'create' }
 *    ]}>
 * 
 * 3. Multiple permissions (all):
 *    <ProtectedRoute 
 *      requiredPermissions={[...]} 
 *      requireAllPermissions={true}
 *    >
 * 
 * 4. Group-based:
 *    <ProtectedRoute requiredGroup="HR_MANAGER">
 *    <ProtectedRoute requiredGroups={['HR_MANAGER', 'ADMIN']}>
 * 
 * 5. SuperAdmin only:
 *    <ProtectedRoute requireSuperAdmin={true}>
 * 
 * 6. Custom check:
 *    <ProtectedRoute customCheck={() => user.department === 'HR'}>
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermission,
  requiredPermissions,
  requireAllPermissions = false,
  requiredGroup,
  requiredGroups,
  requireAllGroups = false,
  requireSuperAdmin = false,
  requireStaff = false,
  customCheck,
  redirectTo,
  unauthorizedPath = '/unauthorized',
  fallback,
}) => {
  const location = useLocation();
  const {
    isAuthenticated,
    isSuperAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasGroup,
    hasAnyGroup,
    hasAllGroups,
  } = useRBAC();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // SuperAdmin bypasses all checks
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  // Check SuperAdmin requirement
  if (requireSuperAdmin) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to={unauthorizedPath} state={{ from: location }} replace />;
  }

  // Check Staff requirement (removed - not available in useRBAC)
  if (requireStaff) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to={unauthorizedPath} state={{ from: location }} replace />;
  }

  // Check single permission
  if (requiredPermission) {
    const { resource, action } = requiredPermission;
    if (!hasPermission(resource, action)) {
      if (fallback) {
        return <>{fallback}</>;
      }
      return <Navigate to={redirectTo || unauthorizedPath} state={{ from: location }} replace />;
    }
  }

  // Check multiple permissions
  if (requiredPermissions && requiredPermissions.length > 0) {
    const hasAccess = requireAllPermissions
      ? hasAllPermissions(requiredPermissions)
      : hasAnyPermission(requiredPermissions);

    if (!hasAccess) {
      if (fallback) {
        return <>{fallback}</>;
      }
      return <Navigate to={redirectTo || unauthorizedPath} state={{ from: location }} replace />;
    }
  }

  // Check single group
  if (requiredGroup && !hasGroup(requiredGroup)) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to={redirectTo || unauthorizedPath} state={{ from: location }} replace />;
  }

  // Check multiple groups
  if (requiredGroups && requiredGroups.length > 0) {
    const hasAccess = requireAllGroups
      ? hasAllGroups(requiredGroups)
      : hasAnyGroup(requiredGroups);

    if (!hasAccess) {
      if (fallback) {
        return <>{fallback}</>;
      }
      return <Navigate to={redirectTo || unauthorizedPath} state={{ from: location }} replace />;
    }
  }

  // Custom check
  if (customCheck && !customCheck()) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to={redirectTo || unauthorizedPath} state={{ from: location }} replace />;
  }

  // All checks passed
  return <>{children}</>;
};

/**
 * Unauthorized Page Component
 * Displayed when user doesn't have required permissions
 */
export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  return (
    <div className="flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="text-center" style={{ maxWidth: '600px' }}>
        <i className="pi pi-lock" style={{ fontSize: '5rem', color: 'var(--red-500)' }} />
        
        <h1 className="text-5xl font-bold mt-4 mb-2">403</h1>
        <h2 className="text-2xl font-semibold mb-3">Accès Non Autorisé</h2>
        
        <Message
          severity="error"
          text="Vous n'avez pas les permissions nécessaires pour accéder à cette page."
          className="mb-4"
          style={{ justifyContent: 'center' }}
        />
        
        <p className="text-600 mb-4">
          Si vous pensez que c'est une erreur, veuillez contacter votre administrateur système.
        </p>
        
        <div className="flex gap-2 justify-content-center">
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            onClick={() => navigate(-1)}
            className="p-button-outlined"
          />
          <Button
            label="Accueil"
            icon="pi pi-home"
            onClick={() => navigate('/')}
          />
        </div>
        
        {from !== '/' && (
          <p className="text-sm text-500 mt-4">
            Tentative d'accès à: <code>{from}</code>
          </p>
        )}
      </div>
    </div>
  );
};

export default ProtectedRoute;
