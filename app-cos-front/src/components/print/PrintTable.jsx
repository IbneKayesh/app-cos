import { Fragment, useContext } from "react";
import cx from "../../lib/cx";
import PrintPageBreak from "./PrintPageBreak";
import { PrintRowsContext } from "./printContext";

/** Splits `items` into consecutive chunks of at most `size`. */
const chunk = (items, size) => {
  const pages = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
};

/**
 * A column is either a key, or `{ key, header, align, body }`.
 */
const readColumns = (columns) => {
  const list =
    typeof columns === "string"
      ? columns.split(",").map((name) => name.trim()).filter(Boolean)
      : columns ?? [];

  return list.map((column) =>
    typeof column === "string"
      ? { key: column, header: column }
      : column ?? {},
  );
};

/**
 * A column that names a `width` keeps it: the width is set as the cell's
 * minimum as well, so the column holds the measurement it was given instead of
 * shrinking back to its content when the table makes room for another column.
 * A column without a width takes what is left of the sheet, or the width its
 * own content asks for.
 *
 * A column that asks to `wrap` names a share, not a floor: its width is set
 * without the matching minimum, so a value longer than the share breaks onto
 * the next line instead of holding the column open at its own full length.
 */
const cellStyle = (column) => {
  if (!column.width) return undefined;
  return column.wrap
    ? { width: column.width }
    : { width: column.width, minWidth: column.width };
};

/** The cell's own classes: where its text sits, and whether it may wrap. */
const cellClass = (column) =>
  cx(column.align === "right" && "is-right", column.wrap && "is-wrap") || null;

/**
 * PrintTable — the data grid of a printed document, the print counterpart of
 * `DataTable`. It renders from `columns` + `data`, or takes a hand-written
 * thead/tbody as children.
 *
 *   <PrintTable
 *     columns={[
 *       { key: "no", header: "#", body: (_row, index) => index + 1 },
 *       { key: "code", header: "Code" },
 *       { key: "amount", header: "Amount", align: "right", body: (r) => money(r.amount) },
 *     ]}
 *     data={items}
 *     maxRowsPerPages={15}
 *     repeat
 *   />
 *
 * A column is either a key (`columns="code, item, qty"`, or `["code", "item"]`)
 * or an object: `key`, `header`, `align` ("left" | "right") and
 * `body(row, index) => node`. Rows are keyed by `row.id` when present.
 *
 * `maxRowsPerPages` caps how many rows a printed page holds: the table is split
 * into one table per page, each separated by an explicit page break, so the
 * count in `PrintBottomBar` follows by itself. `#`-style columns keep their
 * numbering across the break because `body(row, index)` receives the row's
 * overall index (1…30, 31…). `rowsPerPage` is accepted as the older spelling.
 *
 * A table without a cap of its own takes the sheet's: `PrintCard`'s
 * `maxRowsPerPages` reaches every table on it through context — the default is
 * 30 rows on a portrait sheet and 15 on the shorter landscape one — so the
 * number is written once for the document instead of once per table. Name one
 * here when a table needs a cap of its own: a finer list, or rows taller than
 * a line.
 *
 * `repeat` keeps the column head on every printed page; the default (`false`)
 * prints it once, on the first page. A table whose rows all fit on one page —
 * the one-row `print-meta` block, say — comes out as the one table it always
 * was, cap or no cap.
 *
 * A column may also carry `footer: () => node` — the cell the table prints in
 * its foot:
 *
 *   { key: "amount", header: "Amount", align: "right", width: "6em",
 *     body: (r) => money(r.amount),
 *     footer: () => money(total) }
 *
 * The foot is one totals row closing the table. A capped table is one table per
 * page, and the foot is printed under the rows of the *last* one alone, so the
 * totals stand at the end of the list rather than being repeated on every page
 * the table splits into. Columns without a `footer` leave their cell empty.
 *
 * `width` is the column's own measurement, as any CSS length — `em` scales it
 * with the table's own type, which is what keeps the numbers on one line at any
 * size. A column that names one holds it: the width is a fixed one, kept on
 * every page of the table and whatever the columns beside it are doing, so the
 * figures stay in their columns. A column without a width is the one that takes
 * what is left of the sheet, or — when nothing is left — the width its own
 * content asks for. The table is the sheet's own width and keeps it while its
 * columns fit, so a short list still reads as a full-width table: no cell wraps,
 * so a column can never be squeezed below its content, and a table whose columns
 * together need more than the sheet has grows past it rather than folding a
 * value onto a second line.
 *
 * `wrap` is the exception to that, for a column holding prose rather than a
 * value: a specification, a purpose, a remark. Its cell breaks onto the lines
 * it needs and the column gives up its minimum, so a long note takes the room
 * the measured columns leave instead of running off the sheet — the table then
 * ends at the sheet's edge and the note is read over several lines.
 *
 *   { key: "remarks", header: "Remarks", wrap: true }
 *
 * A wrapping column may still name a `width`: it is then the share the value
 * breaks inside, not the floor it holds the column open at.
 *
 * Props: columns, data (rows), maxRowsPerPages (rowsPerPage), repeat, children,
 * hidden, className.
 */
const PrintTable = ({
  columns = null,
  data = null,
  rows = [],
  maxRowsPerPages = null,
  rowsPerPage = null,
  repeat = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => {
  // The sheet's cap is the fallback: a document that says nothing on the table
  // still gets one page-worth of rows, written once on the `PrintCard`. Read
  // before the early return below, so the hook is called on every render.
  const sheetRowsPerPage = useContext(PrintRowsContext);

  if (!columns) {
    return (
      <table className={cx("print-table", className, hidden && "d-none")} {...rest}>
        {children}
      </table>
    );
  }

  const requestedRows = Number(
    maxRowsPerPages ?? rowsPerPage ?? sheetRowsPerPage,
  );

  const list = data ?? rows;
  const limit = requestedRows > 0 ? requestedRows : null;
  const pages = limit ? chunk(list, limit) : [list];
  const tableColumns = readColumns(columns);
  const hasFooter = tableColumns.some((column) => typeof column.footer === "function");

  return pages.map((pageRows, pageIndex) => (
    <Fragment key={pageIndex}>
      {pageIndex > 0 && <PrintPageBreak />}

      <table className={cx("print-table", className, hidden && "d-none")} {...rest}>
        {(pageIndex === 0 || repeat) && (
          <thead>
            <tr>
              {tableColumns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={cellStyle(column)}
                  className={cellClass(column)}
                >
                  {column.header ?? column.key}
                </th>
              ))}
            </tr>
          </thead>
        )}

        <tbody>
          {pageRows.map((row, index) => {
            // Keep `#` numbering (and every other index-based cell) continuous
            // across the break instead of restarting at 1 on each page.
            const rowIndex = (pageIndex * (limit ?? 0)) + index;

            return (
              <tr key={row?.id ?? rowIndex}>
                {tableColumns.map((column) => (
                  <td
                    key={column.key}
                    style={cellStyle(column)}
                    className={cellClass(column)}
                  >
                    {column.body ? column.body(row, rowIndex) : row?.[column.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>

        {/* The last page of the table is the one the totals close: a foot built
            from the whole list would carry the same total onto every page. */}
        {hasFooter && pageIndex === pages.length - 1 && (
          <tfoot>
            <tr>
              {tableColumns.map((column) => (
                <td
                  key={column.key}
                  style={cellStyle(column)}
                  className={cellClass(column)}
                >
                  {column.footer ? column.footer() : null}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </Fragment>
  ));
};

export default PrintTable;
