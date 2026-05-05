/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { DataTable } from "primereact/datatable";
import { Column, ColumnBodyOptions } from "primereact/column";
import { useTranslation } from "react-i18next";
import { Skeleton } from "primereact/skeleton";

interface TableColumn {
  field?: string;
  header: string;
  sortable?: boolean;
  body?: (data: any, options: ColumnBodyOptions) => React.ReactNode;
  frozen?: boolean;
  alignFrozen?: "left" | "right";
  width?: string;
}

// Props for the Table component
interface TableProps {
  value: any[];
  columns: TableColumn[];
  loading: boolean;
  skeletonRowCount?: number;
}

const Table = ({
  value,
  columns,
  loading,
  skeletonRowCount = 5,
}: TableProps) => {
  const { t } = useTranslation();

  // Prepare columns with frozen property for the first column
  const preparedColumns = columns.map((col, index) => ({
    ...col,
    ...(index === 0 ? { frozen: true, alignFrozen: "left" as const } : {}),
  }));

  // Generate skeleton data for loading state
  const skeletonData = loading ? Array(skeletonRowCount).fill({}) : [];

  return (
    <DataTable
      value={loading ? skeletonData : value}
      paginator
      stripedRows
      rows={5}
      rowsPerPageOptions={[5, 10, 25, 50, 100]}
      paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      currentPageReportTemplate={`${t("pagination-from")} {first} ${t(
        "pagination-to"
      )} {last} ${t("pagination-of")} {totalRecords} ${t(
        "pagination-elements"
      )}`}
      emptyMessage={loading ? null : t("pagination-notfound")}
      loading={false} // We're handling loading state manually with skeletons
      paginatorClassName="justify-content-center"
      scrollable
      selectionMode="single"
      sortMode="multiple"
      removableSort
      size="small"
      resizableColumns
      className={loading ? "p-skeleton-table" : ""}
    >
      {loading
        ? // Show skeleton columns when loading
          preparedColumns.map((col, index) => (
            <Column
              key={index}
              field={col.field}
              header={col.header}
              frozen={col.frozen}
              alignFrozen={col.alignFrozen}
              body={() => (
                <Skeleton
                  width={col.width || "100%"}
                  height="1.5rem"
                  borderRadius="16px"
                />
              )}
            />
          ))
        : // Show normal columns when not loading
          preparedColumns.map((col, index) => (
            <Column
              key={index}
              field={col.field}
              header={col.header}
              sortable={col.sortable}
              frozen={col.frozen}
              alignFrozen={col.alignFrozen}
              {...(col.body ? { body: col.body } : {})}
            />
          ))}
    </DataTable>
  );
};

export default Table;
