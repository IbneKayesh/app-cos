import { useEffect, useMemo, useState } from 'react';
import Button from '@/components/Button.jsx';
import InputText from '@/components/InputText.jsx';
import { formatCell, statusClass } from '@/lib/format.js';

function downloadCsv(columns, rows, fileName) {
  const escape = (value) =>
    `"${(value === null || value === undefined ? '' : String(value)).replace(/"/g, '""')}"`;

  const csv = [
    columns.map((column) => escape(column.label)).join(','),
    ...rows.map((row) => columns.map((column) => escape(row[column.key])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${fileName || 'table'}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function compareRows(a, b, key, type, direction) {
  const first = a[key];
  const second = b[key];
  const factor = direction === 'desc' ? -1 : 1;

  if (first === null || first === undefined || first === '') return 1;
  if (second === null || second === undefined || second === '') return -1;

  if (type === 'money' || type === 'number') {
    return (Number(first) - Number(second)) * factor;
  }

  return (
    String(first).localeCompare(String(second), undefined, {
      numeric: true,
      sensitivity: 'base',
    }) * factor
  );
}

/**
 * Table with its own top bar (search left, export right), sortable headers,
 * and footer (record count, page count, prev/next).
 *
 * Search, sorting and paging act on every row passed in. Search and paging
 * can also be server-controlled by passing `onSearchChange` / `onPageChange`.
 *
 * columns: [{ key, label, type, badge, align, sortable }]
 */
export default function DataTable({
  columns,
  rows = [],
  loading = false,
  emptyText = 'No records found',
  onRowClick,
  renderActions,
  footer,
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  searchable = true,
  sortable = true,
  page,
  pages,
  onPageChange,
  total,
  pageSize = 10,
  paginate = true,
  exportFileName,
  exportable = true,
}) {
  const searchControlled = typeof onSearchChange === 'function';
  const pagingControlled = typeof onPageChange === 'function';

  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sort, setSort] = useState(null);

  const searchValue = searchControlled ? search ?? '' : query;

  const filteredRows = useMemo(() => {
    // With a server-controlled search the rows are already filtered.
    if (searchControlled || !searchValue.trim()) return rows;

    const term = searchValue.trim().toLowerCase();
    return rows.filter((row) =>
      columns.some((column) => String(row[column.key] ?? '').toLowerCase().includes(term)),
    );
  }, [rows, columns, searchValue, searchControlled]);

  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows;
    const column = columns.find((item) => item.key === sort.key);
    return [...filteredRows].sort((a, b) =>
      compareRows(a, b, sort.key, column?.type, sort.direction),
    );
  }, [filteredRows, sort, columns]);

  const pageCount = pagingControlled
    ? Math.max(1, Number(pages) || 1)
    : Math.max(1, Math.ceil(sortedRows.length / Math.max(1, pageSize)));

  const activePage = Math.min(
    Math.max(1, pagingControlled ? Number(page) || 1 : currentPage),
    pageCount,
  );

  const visibleRows = !paginate
    ? sortedRows
    : pagingControlled
      ? sortedRows
      : sortedRows.slice((activePage - 1) * pageSize, activePage * pageSize);

  const recordCount = pagingControlled ? Number(total ?? rows.length) : sortedRows.length;

  // A new search starts again from the first page.
  useEffect(() => {
    if (!pagingControlled) setCurrentPage(1);
  }, [searchValue, pagingControlled]);

  const handleSearch = (event) => {
    if (searchControlled) onSearchChange(event.target.value);
    else setQuery(event.target.value);
  };

  const toggleSort = (key) => {
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: 'asc' };
      if (current.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
    if (!pagingControlled) setCurrentPage(1);
  };

  const goToPage = (next) => {
    const clamped = Math.min(Math.max(1, next), pageCount);
    if (pagingControlled) onPageChange(clamped);
    else setCurrentPage(clamped);
  };

  const columnCount = columns.length + (renderActions ? 1 : 0);

  return (
    <div className="data-table">
      {(searchable || exportable) && (
        <div className="data-table-toolbar">
          {searchable ? (
            <InputText
              className="data-table-search"
              type="search"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={handleSearch}
            />
          ) : (
            <span />
          )}

          {exportable && (
            <Button
              variant="secondary"
              size="sm"
              disabled={!sortedRows.length}
              onClick={() => downloadCsv(columns, sortedRows, exportFileName)}
            >
              Export
            </Button>
          )}
        </div>
      )}

      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              {columns.map((column) => {
                const canSort = sortable && column.sortable !== false;
                const active = sort?.key === column.key;

                return (
                  <th
                    key={column.key}
                    className={column.align === 'right' ? 'align-right' : undefined}
                    aria-sort={
                      active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                    }
                  >
                    {canSort ? (
                      <button
                        type="button"
                        className="th-sort"
                        onClick={() => toggleSort(column.key)}
                      >
                        {column.label}
                        <span className={`sort-indicator ${active ? 'is-active' : ''}`}>
                          {active ? (sort.direction === 'asc' ? '▲' : '▼') : '↕'}
                        </span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
              {renderActions && <th className="actions-col">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={columnCount} className="empty">
                  Loading...
                </td>
              </tr>
            )}

            {!loading && visibleRows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="empty">
                  {emptyText}
                </td>
              </tr>
            )}

            {!loading &&
              visibleRows.map((row) => (
                <tr
                  key={row.id}
                  className={onRowClick ? 'clickable' : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.align === 'right' ? 'align-right' : undefined}
                    >
                      {column.badge ? (
                        <span className={statusClass(row[column.key])}>
                          {formatCell(row[column.key])}
                        </span>
                      ) : (
                        formatCell(row[column.key], column.type)
                      )}
                    </td>
                  ))}

                  {renderActions && (
                    <td className="actions-col" onClick={(event) => event.stopPropagation()}>
                      {renderActions(row)}
                    </td>
                  )}
                </tr>
              ))}
          </tbody>

          {footer && <tfoot>{footer}</tfoot>}
        </table>
      </div>

      {paginate && (
        <div className="data-table-footer">
          <span>{recordCount} record(s)</span>

          <div className="pager">
            <Button
              variant="secondary"
              size="sm"
              disabled={loading || activePage <= 1}
              onClick={() => goToPage(activePage - 1)}
            >
              Prev
            </Button>
            <span>
              Page {activePage} of {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={loading || activePage >= pageCount}
              onClick={() => goToPage(activePage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
