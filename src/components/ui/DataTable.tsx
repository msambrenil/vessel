"use client";

import React, { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number | Date;
  align?: "left" | "right" | "center";
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T, index: number) => string;
  caption?: string;
  ariaLabel?: string;
  responsiveStack?: boolean;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  emptyState?: React.ReactNode;
  className?: string;
  testId?: string;
}

/**
 * Accessible Responsive DataTable (modern-web-guidance: responsive-table & sortable-table).
 * Supports sticky headers, keyboard-focusable scrollable region (tabIndex={0}), column sorting,
 * and automatic CSS @container (< 640px) stacked mobile card layout via data-label attributes.
 */
export function DataTable<T>({
  data,
  columns,
  rowKey,
  caption,
  ariaLabel = "Tabla de datos",
  responsiveStack = true,
  onRowClick,
  rowClassName,
  emptyState,
  className = "",
  testId,
}: DataTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    dir: "asc" | "desc";
  } | null>(null);

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    if (!col?.sortValue) return data;
    const getter = col.sortValue;
    return data.toSorted((a, b) => {
      const va = getter(a);
      const vb = getter(b);
      const cmp =
        typeof va === "number" && typeof vb === "number"
          ? va - vb
          : va instanceof Date && vb instanceof Date
          ? va.getTime() - vb.getTime()
          : String(va).localeCompare(String(vb), undefined, { numeric: true });
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
  }, [data, columns, sortConfig]);

  const toggleSort = (key: string) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  };

  if (data.length === 0 && emptyState) {
    return <div data-testid={testId}>{emptyState}</div>;
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption || ariaLabel}
      data-testid={testId}
      className={`m3e-table-wrapper rounded-2xl satin-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`.trim()}
    >
      <table
        data-responsive-stack={responsiveStack ? "true" : "false"}
        className="m3e-data-table text-left font-sans text-xs sm:text-sm"
      >
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-glass-surface border-b border-glass-rim">
            {columns.map((col) => {
              const isSorted = sortConfig?.key === col.key;
              const alignCls =
                col.align === "right"
                  ? "text-right justify-end"
                  : col.align === "center"
                  ? "text-center justify-center"
                  : "text-left justify-start";

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={
                    isSorted
                      ? sortConfig.dir === "asc"
                        ? "ascending"
                        : "descending"
                      : col.sortValue
                      ? "none"
                      : undefined
                  }
                  className={`px-4 py-3 text-[11px] font-sans font-semibold text-glass-muted tracking-wide whitespace-nowrap border-b border-glass-rim ${
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                  } ${col.headerClassName || ""}`.trim()}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 min-h-[32px] hover:text-glass-primary transition-colors cursor-pointer bg-transparent border-0 ${alignCls}`}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortConfig.dir === "asc" ? (
                          <ArrowUp className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-electricViolet-glow" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-50" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-glass-rim/60">
          {sortedData.map((row, idx) => (
            <tr
              key={rowKey(row, idx)}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      const target = e.target as HTMLElement | null;
                      if (
                        target &&
                        target !== e.currentTarget &&
                        target.closest("button, a, input, select, textarea")
                      ) {
                        return;
                      }
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              className={`transition-colors ${
                onRowClick
                  ? "cursor-pointer hover:bg-obsidian-hover/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  : "hover:bg-obsidian-hover/25"
              } ${rowClassName?.(row) || ""}`.trim()}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  data-label={col.header}
                  className={`px-4 py-3 text-glass-primary align-middle ${
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                  } ${col.cellClassName || ""}`.trim()}
                >
                  {col.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
