import { useCallback, useMemo, useState } from "react";
import cx from "../lib/cx";
import EmptyState from "./EmptyState";
import Skeleton from "./Skeleton";

/**
 * TreeDataTable — table whose first column expands into a hierarchy.
 *
 *   <TreeDataTable
 *     columns={[{ key: "label", header: "Account" }, { key: "balance", header: "Balance", align: "right" }]}
 *     rows={[{ id: "1", label: "Assets", balance: 1200, children: [...] }]}
 *   />
 *
 * Rows are `{ ...data, children: [] }`. Controlled usage: pass `expandedKeys`
 * + `onToggle(id, isExpanded)`.
 * Props: columns, rows, rowKey, childrenKey, expandedKeys, defaultExpandedKeys,
 * onToggle, onRowClick, loading, hidden, className.
 */
const TreeDataTable = ({
  columns = [],
  rows = [],
  rowKey = "id",
  childrenKey = "children",
  expandedKeys = null,
  defaultExpandedKeys = [],
  onToggle = null,
  onRowClick = null,
  loading = false,
  emptyTitle = "No records found",
  hidden = false,
  className = null,
}) => {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpandedKeys);
  const controlled = Array.isArray(expandedKeys);
  const expanded = controlled ? expandedKeys : internalExpanded;

  const keyOf = useCallback(
    (row, index) => (typeof rowKey === "function" ? rowKey(row, index) : row?.[rowKey] ?? index),
    [rowKey],
  );

  const toggle = useCallback(
    (key) => {
      const isOpen = expanded.includes(key);
      const next = isOpen
        ? expanded.filter((item) => item !== key)
        : [...expanded, key];
      if (!controlled) setInternalExpanded(next);
      onToggle?.(key, !isOpen);
    },
    [controlled, expanded, onToggle],
  );

  // Depth-first walk that only emits rows whose ancestors are expanded.
  const flatRows = useMemo(() => {
    const output = [];

    const walk = (nodes, level) => {
      nodes.forEach((node, index) => {
        const key = keyOf(node, index);
        const children = node[childrenKey] || [];
        const hasChildren = children.length > 0;
        const isExpanded = hasChildren && expanded.includes(key);

        output.push({ node, key, level, hasChildren, isExpanded });
        if (isExpanded) walk(children, level + 1);
      });
    };

    walk(rows, 0);
    return output;
  }, [childrenKey, expanded, keyOf, rows]);

  const [labelColumn, ...restColumns] = columns;

  return (
    <div className={cx("data-table", "tree-table", className, hidden && "d-none")}>
      <div className="data-table-scroll">
        <table className="data-table-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={column.width ? { width: column.width } : undefined}
                  className={cx(
                    "data-table-cell",
                    "data-table-head",
                    column.align && column.align !== "left" && `is-${column.align}`,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading &&
              Array.from({ length: 3 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="data-table-row">
                  {columns.map((column) => (
                    <td key={column.key} className="data-table-cell">
                      <Skeleton variant="text" width="60%" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              flatRows.map(({ node, key, level, hasChildren, isExpanded }) => (
                <tr
                  key={key}
                  className={cx("data-table-row", onRowClick && "is-clickable")}
                  onClick={onRowClick ? () => onRowClick(node) : undefined}
                >
                  <td
                    className={cx(
                      "data-table-cell",
                      "tree-table-cell",
                      labelColumn?.align && labelColumn.align !== "left" && `is-${labelColumn.align}`,
                    )}
                    style={{ paddingLeft: `${level * 1.1 + 0.55}rem` }}
                  >
                    <span className="tree-table-tree">
                      {hasChildren ? (
                        <button
                          type="button"
                          className={cx("tree-table-toggle", isExpanded && "is-expanded")}
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? "Collapse" : "Expand"}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggle(key);
                          }}
                        >
                          <svg viewBox="0 0 16 16" width="10" height="10">
                            <path
                              d="M6 4l4 4-4 4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      ) : (
                        <span className="tree-table-spacer" aria-hidden="true" />
                      )}
                      {labelColumn?.render
                        ? labelColumn.render(node, key)
                        : node?.[labelColumn?.key]}
                    </span>
                  </td>
                  {restColumns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(
                        "data-table-cell",
                        column.align && column.align !== "left" && `is-${column.align}`,
                        column.className,
                      )}
                    >
                      {column.render ? column.render(node, key) : node?.[column.key] ?? null}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>

        {!loading && flatRows.length === 0 && (
          <EmptyState title={emptyTitle} size="sm" />
        )}
      </div>
    </div>
  );
};

export default TreeDataTable;
