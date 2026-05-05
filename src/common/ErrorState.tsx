import { Button } from "primereact/button";

interface ErrorStateProps {
  title?: string;
  description?: string;
  /** Raw error message to surface to the user. */
  detail?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** PrimeIcons class for the action button icon. Defaults to a refresh. */
  retryIcon?: string;
  /** PrimeIcons class for the main icon. Defaults to a warning triangle. */
  icon?: string;
  /** Optional extra content rendered below the action button. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Standardized error state. Pair with React Query's `error`/`isError`.
 * Follows the existing design system (PrimeReact + Tailwind tokens).
 */
const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Impossible de charger les données",
  description = "Une erreur est survenue lors du chargement. Réessayez dans quelques instants.",
  detail,
  onRetry,
  retryLabel = "Réessayer",
  retryIcon = "pi pi-refresh",
  icon = "pi pi-exclamation-triangle",
  children,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}
    >
      <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
        <i className={`${icon} text-3xl text-destructive`} />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-3">
        {description}
      </p>
      {detail && (
        <pre className="text-xs text-destructive/80 bg-muted/50 border border-border rounded p-2 mb-4 max-w-md text-left whitespace-pre-wrap break-words">
          {detail}
        </pre>
      )}
      {onRetry && (
        <Button
          label={retryLabel}
          icon={retryIcon}
          onClick={onRetry}
          className="p-button-primary"
        />
      )}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
};

export default ErrorState;
