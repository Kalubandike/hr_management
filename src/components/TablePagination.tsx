/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { DataTable } from "primereact/datatable";
import { Column, ColumnBodyOptions } from "primereact/column";
import { Paginator, PaginatorPageChangeEvent } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { Skeleton } from "primereact/skeleton";

interface TableColumn {
  field?: string;
  header: string;
  sortable?: boolean;
  body?: (rowData: any, column: ColumnBodyOptions) => React.ReactNode;
  frozen?: boolean;
  alignFrozen?: "left" | "right";
  width?: string;
}

interface TablePaginationProps {
  value: any[];
  columns: TableColumn[];
  loading: boolean;
  first: number;
  rows: number;
  totalRecords: number;
  onPageChange: (event: PaginatorPageChangeEvent) => void;
  skeletonRowCount?: number;
}

const TablePagination: React.FC<TablePaginationProps> = ({
  value,
  columns,
  loading,
  first,
  rows,
  totalRecords,
  onPageChange,
  skeletonRowCount = 5,
}) => {
  const { t } = useTranslation();

  const preparedColumns = columns.map((col, index) => ({
    ...col,
    ...(index === 0 ? { frozen: true, alignFrozen: "left" as const } : {}),
  }));

  // Generate skeleton data for loading state
  const skeletonData = loading ? Array(skeletonRowCount).fill({}) : [];

  return (
    <div>
      <DataTable
        value={loading ? skeletonData : value}
        loading={false} // We're handling loading state manually with skeletons
        rows={rows}
        emptyMessage={loading ? null : t("pagination.notfound")}
        scrollable
        selectionMode="single"
        sortMode="multiple"
        removableSort
        size="small"
        resizableColumns
        stripedRows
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
      <Paginator
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPageChange={onPageChange}
        template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate={`${t("pagination.from")} {first} ${t(
          "pagination.to"
        )} {last} ${t("pagination.of")} {totalRecords} ${t(
          "pagination.elements"
        )}`}
        rowsPerPageOptions={[5, 10, 20, 50, 100]}
      />
    </div>
  );
};

export default TablePagination;
