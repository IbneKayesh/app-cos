/**
 * Menu formatting helpers.
 *
 * The Menus API returns a FLAT list where `MENUS_PARNT` is not an id but the
 * parent/group **label name** (e.g. "Local Purchase", "Import Purchase",
 * "RFQ", "Reports"). There is no row for the group itself — it only exists as
 * the distinct set of `MENUS_PARNT` values.
 *
 * `formatParentChild` turns that flat list into the parent/child shape the
 * Sidebar renders:
 *
 *   [{ id, label: "Local Purchase", iconName: null, order, items: [
 *        { id, label: "PO", link: "/scm/local-po/", iconName: "pi pi-shopping-cart", order },
 *        …
 *   ]}, …]
 *
 * Row fields used: MENUS_ID, MENUS_MODUL, MENUS_PARNT, MENUS_MNAME,
 * MENUS_LINKS, MENUS_ICONS, MENUS_ORDER, MENUS_ACTVE.
 */

/** Reads a row value as trimmed text ("" when absent). */
const text = (value) => (value === null || value === undefined ? "" : String(value).trim());

/** `MENUS_ACTVE` defaults to on; only an explicit 0/false hides a row. */
const isActive = (row) => {
  const flag = row?.MENUS_ACTVE;
  if (flag === null || flag === undefined || flag === "") return true;
  return Number(flag) !== 0;
};

/** Parent/group label, falling back to the module name, then "General". */
const parentLabel = (row) => {
  const parent = text(row?.MENUS_PARNT);
  if (parent && parent !== "0") return parent;
  return text(row?.MENUS_MODUL) || "General";
};

/** Normalised link (null when the row is a group/branch with no URL). */
const rowLink = (row) => text(row?.MENUS_LINKS) || null;

/** The ExamplePage entry is kept out of the rail but stays URL-reachable. */
const isComponentsLink = (link) => {
  if (!link) return false;
  return link.split("#")[0].replace(/\/+$/, "") === "/components";
};

/**
 * Formats flat menu rows into parent (group) -> child (menu) nodes.
 * Groups and children are ordered by `MENUS_ORDER`, then by label.
 */
export const formatParentChild = (rows = []) => {
  const groups = new Map();

  (Array.isArray(rows) ? rows : []).forEach((row, index) => {
    if (!row || !isActive(row)) return;

    const link = rowLink(row);
    if (isComponentsLink(link)) return;

    const label = parentLabel(row);
    const order = Number(row.MENUS_ORDER ?? 0) || 0;

    if (!groups.has(label)) {
      groups.set(label, {
        id: `group-${label}`,
        label,
        iconName: null,
        order,
        items: [],
      });
    }

    const group = groups.get(label);
    group.order = Math.min(group.order, order);
    group.items.push({
      id: String(row.MENUS_ID ?? `${group.id}-${index}`),
      label: text(row.MENUS_MNAME) || "(Untitled)",
      link,
      iconName: text(row.MENUS_ICONS) || null,
      order,
    });
  });

  const byOrderThenLabel = (a, b) => a.order - b.order || a.label.localeCompare(b.label);

  return [...groups.values()]
    .sort(byOrderThenLabel)
    .map((group) => ({ ...group, items: group.items.sort(byOrderThenLabel) }));
};

/**
 * Every link in a formatted tree (groups and children), as raw `MENUS_LINKS`
 * values — used by the route guard (routes/RequireMenuAccess.jsx) to decide
 * which URLs this login is allowed to open.
 */
export const collectMenuLinks = (tree = []) => {
  const links = [];

  const walk = (nodes) => {
    (Array.isArray(nodes) ? nodes : []).forEach((node) => {
      if (node?.link) links.push(node.link);
      if (node?.items) walk(node.items);
    });
  };

  walk(tree);
  return links;
};

export default formatParentChild;
