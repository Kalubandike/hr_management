import { Button } from "primereact/button";

interface EmptyStateProps {
  /** PrimeIcons class, e.g. "pi pi-inbox" */
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Additional content rendered below the CTA (e.g. secondary button). */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Standardized empty state. Use inside Card or directly in pages to signal
 * "no data yet" situations. Follows the existing design system
 * (PrimeReact + Tailwind tokens).
 */
const EmptyState: React.FC<EmptyStateProps> = ({
  icon = "pi pi-inbox",
  title,
  description,
  actionLabel,
  onAction,
  children,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}
    >
      <div className="h-16 w-16 rounded-full bg-muted/60 flex items-center justify-center mb-4">
        <i className={`${icon} text-3xl text-muted-foreground`} />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-md mb-4">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          icon="pi pi-plus"
          onClick={onAction}
          className="p-button-primary"
        />
      )}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
};

export default EmptyState;
