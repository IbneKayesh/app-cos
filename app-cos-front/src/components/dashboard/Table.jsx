import cx from "@/lib/cx";

const alignClass = (align) => (align && align !== "left" ? `is-${align}` : null);

/**
 * Table — compact, static table for dashboard cards (no sorting, paging or
 * selection — use `DataTable` when you need those). It reuses the shared
 * `.data-table` styling so it sits next to DataTable without a visual seam.
 *
 *   <Table
 *     columns={[
 *       { key: "supplier", header: "Supplier" },
 *       { key: "amount", header: "Spend", align: "right", body: (row) => money(row.amount) },
 *     ]}
 *     rows={rows}
 *     footer={(rows) => <span>Total: …</span>}
 *   />
 *
 * Columns are `{ key, header, align?, width?, body?(row, index), footer?(rows) }`.
 * Props: columns, rows, rowKey, dense, striped, footer, emptyMessage, hidden,
 * className.
 */
const Table = ({
  columns = [],
  rows = [],
  rowKey = "id",
  dense = false,
  striped = false,
  footer = null,
  emptyMessage = "No data",
  hidden = false,
  className = null,
  ...rest
}) => {
  const keyOf = (row, index) =>
    typeof rowKey === "function" ? rowKey(row, index) : (row?.[rowKey] ?? index);

  const valueOf = (row, column) =>
    column.body ? column.body(row) : (row?.[column.key] ?? null);

  const hasFooter = columns.some((column) => typeof column.footer === "function");

  return (
    <div
      className={cx(
        "data-table",
        "dashboard-table",
        dense && "is-dense",
        striped && "is-striped",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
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
                    alignClass(column.align),
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr key={keyOf(row, index)} className="data-table-row">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx("data-table-cell", alignClass(column.align))}
                  >
                    {valueOf(row, column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

          {(hasFooter || footer) && rows.length > 0 && (
            <tfoot className="data-table-foot">
              <tr>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx("data-table-cell", alignClass(column.align))}
                  >
                    {typeof column.footer === "function" ? column.footer(rows) : null}
                  </td>
                ))}
              </tr>
              {footer && (
                <tr>
                  <td className="data-table-cell" colSpan={columns.length}>
                    {typeof footer === "function" ? footer(rows) : footer}
                  </td>
                </tr>
              )}
            </tfoot>
          )}
        </table>

        {rows.length === 0 && <p className="data-table-empty">{emptyMessage}</p>}
      </div>
    </div>
  );
};

export default Table;
