import { useCallback, useMemo, useState } from "react";
import cx from "../lib/cx";
import Checkbox from "./Checkbox";
import Skeleton from "./Skeleton";
import EmptyState from "./EmptyState";
import Button from "./Button";
import InputText from "./InputText";
import { IconDownload } from "../icons";

const alignClass = (align) =>
  align && align !== "left" ? `is-${align}` : null;

/** A column renders unless it opts out with `visible: false`. */
const isVisible = (column) => column.visible !== false;

/** Maps a column's `wrap` option to its cell class. */
const wrapClass = (wrap) =>
  wrap === "wrap" ? "is-wrap" : wrap === "clamp" ? "is-clamp" : null;

/**
 * Presentational helper for a horizontal group of actions inside a cell, e.g.
 * `body: (row) => <Row><Button ... /></Row>`. Exported so pages no longer need
 * their own local `const Row = ({ children }) => <div className="row">`.
 */
export const Row = ({
  children,
  hidden = false,
  strong = false,
  className = null,
  style,
  ...rest
}) => (
  <div
    className={cx("row", className, hidden && "d-none")}
    style={{
      ...style,
      fontWeight: strong ? "bold" : undefined,
    }}
    {...rest}
  >
    {children}
  </div>
);

/** Reads a raw cell value for search/CSV, ignoring rendered nodes. */
const rawValue = (row, column) => {
  if (typeof column.csvValue === "function") return column.csvValue(row);
  if (typeof column.sortValue === "function") return column.sortValue(row);
  const value = row?.[column.key];
  return typeof value === "object" && value !== null ? "" : value;
};

const toCsvCell = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * DataTable — sortable, selectable, paginated table.
 *
 *   <DataTable
 *     columns={[
 *       { key: "code", header: "Code", sortable: true },
 *       { key: "qty", header: "Qty", align: "right" },
 *       { key: "actions", header: "", body: (row) => <Button label="Edit" text /> },
 *     ]}
 *     rows={rows}
 *     selectable
 *     pageSize={10}
 *     searchable
 *     exportable
 *   />
 *
 * Cells render through `column.body` (was `render`); `column.footer` (or the
 * `footer` prop) renders the summary row after the last item.
 *
 * Wrapping: by default cells stay on one line (`nowrap`). Set `wrap: "wrap"`
 * on a column for normal wrapping, or `wrap: "clamp"` to truncate to two lines.
 *
 * Visibility: columns render by default. Set `visible: false` on a column to
 * hide it from the table, the search index and the default CSV export, e.g.
 * `{ key: "ADD_CHARGES", header: "Add.Charge", visible: false }`. Hidden
 * columns can still be requested explicitly via `exportable.columns`.
 *
 * Export: `exportable` accepts `true` (CSV of every exportable column), an
 * object `{ columns, fileName, delimiter, handler }`, or a function that
 * receives `{ rows, columns, fileName }` for a fully custom export. `onExport`
 * overrides the built-in download. Columns opt out with `export: false` and may
 * supply `exportValue(row)` for the exported text.
 *
 * `Row` is exported alongside DataTable for the action-cell pattern:
 *
 *   import DataTable, { Row } from "@/components/DataTable";
 *   { key: "actions", header: "", body: (row) => <Row><Button ... /></Row> }
 *
 * Props: columns, rows, rowKey, loading, selectable, selectedKeys,
 * onSelectionChange, sortKey, sortDir, onSortChange, pageSize, page,
 * total, onPageChange, onRowClick, rowClassName, emptyTitle,
 * emptyDescription, dense, striped, pagination, searchable, exportable,
 * exportFileName, onExport, footer, hidden, className.
 *
 * `rowClassName` accepts a string or `(row, index) => string`, so a page can
 * tint individual rows without changing the table's shared styling.
 */
const DataTable = ({
  columns = [],
  rows = [],
  rowKey = "id",
  loading = false,
  selectable = false,
  selectedKeys = null,
  onSelectionChange = null,
  sortKey = null,
  sortDir = null,
  onSortChange = null,
  pageSize = 0,
  page = null,
  total = null,
  onPageChange = null,
  onRowClick = null,
  rowClassName = null,
  emptyTitle = "No records found",
  emptyDescription = null,
  emptyAction = null,
  dense = false,
  striped = false,
  pagination = true,
  searchable = false,
  exportable = false,
  exportFileName = "export.csv",
  onExport = null,
  footer = null,
  hidden = false,
  className = null,
}) => {
  const [internalSelection, setInternalSelection] = useState([]);
  const [internalSort, setInternalSort] = useState({ key: null, dir: null });
  const [internalPage, setInternalPage] = useState(1);
  const [query, setQuery] = useState("");

  const controlledSelection = Array.isArray(selectedKeys);
  const selection = controlledSelection ? selectedKeys : internalSelection;
  const controlledSort = sortKey !== null;
  const activeSort = controlledSort
    ? { key: sortKey, dir: sortDir || "asc" }
    : internalSort;
  const controlledPage = typeof page === "number";
  const activePage = controlledPage ? page : internalPage;

  const keyOf = useCallback(
    (row, index) =>
      typeof rowKey === "function"
        ? rowKey(row, index)
        : (row?.[rowKey] ?? index),
    [rowKey],
  );

  const setSelection = useCallback(
    (next) => {
      if (!controlledSelection) setInternalSelection(next);
      onSelectionChange?.(next);
    },
    [controlledSelection, onSelectionChange],
  );

  const handleSort = useCallback(
    (column) => {
      if (!column.sortable) return;
      const nextDir =
        activeSort.key === column.key && activeSort.dir === "asc"
          ? "desc"
          : "asc";
      const next = { key: column.key, dir: nextDir };
      if (!controlledSort) setInternalSort(next);
      onSortChange?.(column.key, nextDir);
    },
    [activeSort.dir, activeSort.key, controlledSort, onSortChange],
  );

  /** Columns that actually render — those not marked `visible: false`. */
  const visibleColumns = useMemo(() => columns.filter(isVisible), [columns]);

  // Search filters the dataset before sorting/paging.
  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;

    return rows.filter((row) =>
      visibleColumns.some((column) =>
        String(rawValue(row, column) ?? "")
          .toLowerCase()
          .includes(needle),
      ),
    );
  }, [visibleColumns, query, rows]);

  const sortedRows = useMemo(() => {
    if (!activeSort.key || !activeSort.dir) return filteredRows;
    const column = columns.find((item) => item.key === activeSort.key);
    const read = column?.sortValue || ((row) => row?.[activeSort.key]);

    return [...filteredRows].sort((a, b) => {
      const left = read(a);
      const right = read(b);
      if (left === right) return 0;
      if (left === null || left === undefined) return 1;
      if (right === null || right === undefined) return -1;
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right), undefined, {
              numeric: true,
            });
      return activeSort.dir === "desc" ? -result : result;
    });
  }, [activeSort.dir, activeSort.key, columns, filteredRows]);

  const sortedRows_do_not_active_it_is_blocked_by_scm_10Nov26 = useMemo(() => {
    if (!query.trim()) {
      if (!activeSort.key || !activeSort.dir) return filteredRows;
    }

    const needle = query.trim().toLowerCase();

    const getRelevance = (row) => {
      const vendorName = String(row.VENDOR_NAME ?? "")
        .trim()
        .toLowerCase();

      if (vendorName === needle) return 0;
      if (vendorName.startsWith(needle)) return 1;
      if (vendorName.includes(needle)) return 2;

      return 3;
    };

    if (needle) {
      return [...filteredRows].sort((a, b) => {
        const relevance = getRelevance(a) - getRelevance(b);

        if (relevance !== 0) return relevance;

        return String(a.VENDOR_NAME ?? "").localeCompare(
          String(b.VENDOR_NAME ?? ""),
        );
      });
    }

    const column = columns.find((item) => item.key === activeSort.key);
    const read = column?.sortValue || ((row) => row?.[activeSort.key]);

    return [...filteredRows].sort((a, b) => {
      const left = read(a);
      const right = read(b);

      if (left === right) return 0;
      if (left == null) return 1;
      if (right == null) return -1;

      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right), undefined, {
              numeric: true,
            });

      return activeSort.dir === "desc" ? -result : result;
    });
  }, [query, filteredRows, activeSort.key, activeSort.dir, columns]);

  const clientPaging = pageSize > 0 && total === null;
  const pageCount = clientPaging
    ? Math.max(1, Math.ceil(sortedRows.length / pageSize))
    : 0;
  const visibleRows = clientPaging
    ? sortedRows.slice((activePage - 1) * pageSize, activePage * pageSize)
    : sortedRows;

  const goToPage = (next) => {
    if (!clientPaging) {
      onPageChange?.(next);
      return;
    }
    const bounded = Math.min(Math.max(next, 1), pageCount);
    if (!controlledPage) setInternalPage(bounded);
    onPageChange?.(bounded);
  };

  const visibleKeys = visibleRows.map((row, index) => keyOf(row, index));
  const allSelected =
    visibleKeys.length > 0 &&
    visibleKeys.every((key) => selection.includes(key));
  const someSelected =
    !allSelected && visibleKeys.some((key) => selection.includes(key));

  const toggleAll = () => {
    if (allSelected) {
      setSelection(selection.filter((key) => !visibleKeys.includes(key)));
    } else {
      setSelection([...new Set([...selection, ...visibleKeys])]);
    }
  };

  const toggleRow = (key) => {
    setSelection(
      selection.includes(key)
        ? selection.filter((item) => item !== key)
        : [...selection, key],
    );
  };

  // Paging shows only when the rows actually exceed the page size.
  const hasColumnFooter = visibleColumns.some(
    (column) => typeof column.footer === "function",
  );
  const showFooter = hasColumnFooter || footer !== null;
  const showPager =
    pagination &&
    !loading &&
    sortedRows.length > 0 &&
    (clientPaging ? sortedRows.length > pageSize : Boolean(onPageChange));

  const effectiveTotal = clientPaging
    ? sortedRows.length
    : (total ?? sortedRows.length);
  const effectivePageCount = clientPaging
    ? pageCount
    : Math.max(
        1,
        Math.ceil(effectiveTotal / (pageSize || effectiveTotal || 1)),
      );
  const rowsPerPage = pageSize > 0 ? pageSize : effectiveTotal || 1;
  const rangeStart =
    effectiveTotal === 0 ? 0 : (activePage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(activePage * rowsPerPage, effectiveTotal);

  // Windowed page numbers with first/last shortcuts.
  const pageNumbers = useMemo(() => {
    const count = Math.max(1, effectivePageCount);
    if (count <= 7)
      return Array.from({ length: count }, (_, index) => index + 1);
    const start = Math.min(Math.max(activePage - 2, 1), count - 4);
    return Array.from({ length: 5 }, (_, index) => start + index);
  }, [activePage, effectivePageCount]);

  /*
   * `exportable` may be:
   *   true                       -> CSV of every exportable column
   *   { columns, fileName, ... }  -> override the column set / file name / delimiter
   *   (context) => void           -> fully custom exporter (no download)
   */
  const exportConfig = useMemo(() => {
    if (!exportable) return null;
    if (typeof exportable === "function") return { handler: exportable };
    if (typeof exportable === "object") return exportable;
    return {};
  }, [exportable]);

  /** Columns eligible for export, honouring `column.export === false`. */
  const exportableColumns = useMemo(
    () =>
      visibleColumns.filter(
        (column) =>
          column.header && column.key !== "actions" && column.export !== false,
      ),
    [visibleColumns],
  );

  /** Exports the current (sorted) rows as CSV, or delegates to a custom hook. */
  const handleExport = () => {
    const resolvedColumns = exportConfig?.columns
      ? exportConfig.columns
          .map((key) => columns.find((column) => column.key === key))
          .filter(Boolean)
      : exportableColumns;
    const fileName = exportConfig?.fileName || exportFileName;
    const delimiter = exportConfig?.delimiter || ",";

    // A custom exporter gets the data and decides what to do with it.
    const custom = onExport || exportConfig?.handler;
    if (custom) {
      custom({ rows: sortedRows, columns: resolvedColumns, fileName });
      return;
    }

    const lines = [
      resolvedColumns.map((column) => toCsvCell(column.header)).join(delimiter),
      ...sortedRows.map((row) =>
        resolvedColumns
          .map((column) =>
            toCsvCell(
              typeof column.exportValue === "function"
                ? column.exportValue(row)
                : rawValue(row, column),
            ),
          )
          .join(delimiter),
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const stickyClass = "is-sticky";
  const cellSpan = visibleColumns.length + (selectable ? 1 : 0);

  return (
    <div
      className={cx(
        "data-table",
        dense && "is-dense",
        striped && "is-striped",
        className,
        hidden && "d-none",
      )}
    >
      {(searchable || exportable) && (
        <div className="data-table-toolbar">
          {searchable ? (
            <div className="data-table-search">
              <InputText
                type="search"
                size="sm"
                fullWidth
                clearable
                placeholder="Search..."
                value={query}
                aria-label="Search table"
                onChange={(value) => {
                  setQuery(value);
                  setInternalPage(1);
                }}
              />
            </div>
          ) : (
            <span />
          )}

          {exportable && (
            <Button
              label="Export CSV"
              icon={<IconDownload size={14} />}
              size="sm"
              variant="neutral"
              outlined
              onClick={handleExport}
            />
          )}
        </div>
      )}

      <div className="data-table-scroll">
        <table className="data-table-table">
          <thead>
            <tr>
              {selectable && (
                <th className={cx("data-table-cell is-check", stickyClass)}>
                  <Checkbox
                    size="sm"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {visibleColumns.map((column, columnIndex) => {
                const isSorted = activeSort.key === column.key;
                // Without a checkbox column the first data column sticks.
                const isSticky = !selectable && columnIndex === 0;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    className={cx(
                      "data-table-cell",
                      "data-table-head",
                      alignClass(column.align),
                      isSorted && `is-sorted is-sorted-${activeSort.dir}`,
                      column.sortable && "is-sortable",
                      isSticky && cx(stickyClass, "is-sticky-data"),
                    )}
                    aria-sort={
                      isSorted
                        ? activeSort.dir === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className="data-table-sort"
                        onClick={() => handleSort(column)}
                      >
                        <span>{column.header}</span>
                        <span
                          className="data-table-sort-icon"
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 16 16" width="9" height="9">
                            <path
                              d="M5 6l3-3 3 3M5 10l3 3 3-3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {loading &&
              Array.from({ length: 3 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="data-table-row">
                  {selectable && (
                    <td
                      className={cx("data-table-cell is-check", stickyClass)}
                    />
                  )}
                  {visibleColumns.map((column, columnIndex) => (
                    <td
                      key={column.key}
                      className={cx(
                        "data-table-cell",
                        !selectable && columnIndex === 0 && stickyClass,
                      )}
                    >
                      <Skeleton variant="text" width="70%" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              visibleRows.map((row, index) => {
                const key = keyOf(row, index);
                const isSelected = selection.includes(key);

                const extraRowClass =
                  typeof rowClassName === "function"
                    ? rowClassName(row, index)
                    : rowClassName;

                return (
                  <tr
                    key={key}
                    className={cx(
                      "data-table-row",
                      isSelected && "is-selected",
                      onRowClick && "is-clickable",
                      extraRowClass,
                    )}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {selectable && (
                      <td
                        className={cx("data-table-cell is-check", stickyClass)}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Checkbox
                          size="sm"
                          checked={isSelected}
                          onChange={() => toggleRow(key)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </td>
                    )}
                    {visibleColumns.map((column, columnIndex) => {
                      const content = column.body
                        ? column.body(row, index)
                        : column.render
                          ? column.render(row, index)
                          : (row?.[column.key] ?? null);

                      return (
                        <td
                          key={column.key}
                          className={cx(
                            "data-table-cell",
                            alignClass(column.align),
                            wrapClass(column.wrap),
                            column.className,
                            !selectable && columnIndex === 0 && stickyClass,
                          )}
                        >
                          {column.wrap === "clamp" ? (
                            <div className="data-table-cell-clamp">
                              {content}
                            </div>
                          ) : (
                            content
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
          </tbody>

          {showFooter && !loading && (
            <tfoot className="data-table-foot">
              <tr>
                {selectable && (
                  <td className={cx("data-table-cell is-check", stickyClass)} />
                )}
                {visibleColumns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    className={cx(
                      "data-table-cell",
                      alignClass(column.align),
                      !selectable && columnIndex === 0 && stickyClass,
                    )}
                  >
                    {typeof column.footer === "function"
                      ? column.footer(sortedRows)
                      : null}
                  </td>
                ))}
              </tr>
              {footer !== null && (
                <tr>
                  <td className="data-table-cell" colSpan={cellSpan}>
                    {typeof footer === "function" ? footer(sortedRows) : footer}
                  </td>
                </tr>
              )}
            </tfoot>
          )}
        </table>

        {!loading && sortedRows.length === 0 && (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
            size="sm"
          />
        )}
      </div>

      {showPager && (
        <div className="data-table-pager">
          <span className="data-table-pager-info">
            Showing {rangeStart}–{rangeEnd} of {effectiveTotal}
          </span>
          <div className="data-table-pager-actions">
            <Button
              label="Prev"
              size="sm"
              variant="neutral"
              outlined
              disabled={activePage <= 1}
              onClick={() => goToPage(activePage - 1)}
            />

            {pageNumbers[0] > 1 && (
              <>
                <button
                  type="button"
                  className="data-table-pager-btn"
                  onClick={() => goToPage(1)}
                >
                  1
                </button>
                {pageNumbers[0] > 2 && (
                  <span className="data-table-pager-gap" aria-hidden="true">
                    …
                  </span>
                )}
              </>
            )}

            {pageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                className={cx(
                  "data-table-pager-btn",
                  pageNumber === activePage && "is-active",
                )}
                aria-current={pageNumber === activePage ? "page" : undefined}
                aria-label={`Page ${pageNumber}`}
                onClick={() => goToPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            {pageNumbers[pageNumbers.length - 1] < effectivePageCount && (
              <>
                <span className="data-table-pager-gap" aria-hidden="true">
                  …
                </span>
                <button
                  type="button"
                  className="data-table-pager-btn"
                  onClick={() => goToPage(effectivePageCount)}
                >
                  {effectivePageCount}
                </button>
              </>
            )}

            <Button
              label="Next"
              size="sm"
              variant="neutral"
              outlined
              disabled={activePage >= effectivePageCount}
              onClick={() => goToPage(activePage + 1)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
