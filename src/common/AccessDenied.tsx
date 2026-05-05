import { useTranslation } from "react-i18next";
import ErrorState from "./ErrorState";

interface AccessDeniedProps {
  /** Optional override for the main title. Defaults to i18n `errors.access_denied`. */
  title?: string;
  /** Explanation for why the user cannot access this page. */
  description?: string;
  /** If provided, renders fullscreen (h-screen). Otherwise renders inline. */
  fullScreen?: boolean;
  /** Extra content (e.g. a "Retour" button) rendered below the message. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared access-denied state rendered when `useRBAC` returns no `read`
 * permission for the current module. Centralizes the pattern that was
 * previously duplicated in ~15 list/detail pages.
 *
 * Uses `ErrorState` under the hood to stay consistent with the design system.
 */
const AccessDenied: React.FC<AccessDeniedProps> = ({
  title,
  description,
  fullScreen = true,
  children,
  className = "",
}) => {
  const { t } = useTranslation();

  const state = (
    <ErrorState
      icon="pi pi-lock"
      title={title ?? t("errors.access_denied", "Accès refusé")}
      description={
        description ??
        t(
          "errors.no_permission_default",
          "Vous n'avez pas les permissions nécessaires pour accéder à cette page."
        )
      }
      className={className}
    >
      {children}
    </ErrorState>
  );

  if (!fullScreen) return state;

  return (
    <div className="flex items-center justify-center h-screen">{state}</div>
  );
};

export default AccessDenied;
