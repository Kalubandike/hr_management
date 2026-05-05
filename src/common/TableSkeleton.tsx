import { Skeleton } from "primereact/skeleton";

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  /** Show a header bar above the rows. */
  showHeader?: boolean;
  className?: string;
}

/**
 * Standardized skeleton for DataTable loading states. Use while React Query
 * `isLoading` is true to avoid layout shifts.
 */
const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  columns = 4,
  showHeader = true,
  className = "",
}) => {
  return (
    <div className={`w-full ${className}`}>
      {showHeader && (
        <div className="flex gap-3 pb-3 mb-3 border-b border-border">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={`head-${i}`} height="1.25rem" width="100%" />
          ))}
        </div>
      )}
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={`row-${rowIdx}`} className="flex gap-3 py-2">
            {Array.from({ length: columns }).map((_, colIdx) => (
              <Skeleton
                key={`cell-${rowIdx}-${colIdx}`}
                height="1.5rem"
                width="100%"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableSkeleton;
