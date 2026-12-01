
/**
 * Menu formatting helpers.
 *
 * Supports both API formats:
 *
 * NEW:
 * MODULE_NAME -> SUB_MODULE_NAME -> MENUS_MNAME
 *
 * OLD:
 * MENUS_MODUL -> MENUS_PARNT -> MENUS_MNAME
 *
 * The output is a recursive tree compatible with Sidebar.jsx.
 */

/** Reads a row value as trimmed text. */
const text = (value) =>
  value === null || value === undefined ? "" : String(value).trim();

/** MENUS_ACTVE defaults to active. */
const isActive = (row) => {
  const flag = row?.MENUS_ACTVE;

  if (flag === null || flag === undefined || flag === "") return true;

  return Number(flag) !== 0;
};

/** Normalised link. */
const rowLink = (row) => text(row?.MENUS_LINKS) || null;

/** Exclude Components link. */
const isComponentsLink = (link) => {
  if (!link) return false;

  return link.split("#")[0].replace(/\/+$/, "") === "/components";
};

/** Sorting helper. */
const byOrderThenLabel = (a, b) =>
  a.order - b.order || a.label.localeCompare(b.label);

/**
 * Converts flat API rows into a three-level menu tree.
 */
export const formatParentChild = (rows = []) => {
  const modules = new Map();

  (Array.isArray(rows) ? rows : []).forEach((row, index) => {
    if (!row || !isActive(row)) return;

    const link = rowLink(row);

    if (isComponentsLink(link)) return;

    // Detect new or old API format.
    const isNewFormat =
      row.MODULE_NAME !== undefined &&
      row.MODULE_NAME !== null &&
      text(row.MODULE_NAME) !== "";

    // Level 1: Module
    const moduleName = isNewFormat
      ? text(row.MODULE_NAME)
      : text(row.MENUS_MODUL) || "General";

    // Level 2: Sub Module / Parent
    const subModuleName = isNewFormat
      ? text(row.SUB_MODULE_NAME) || "General"
      : text(row.MENUS_PARNT) || moduleName;

    const menuOrder = Number(row.MENUS_ORDER ?? 0) || 0;

    // Create module if it doesn't exist.
    if (!modules.has(moduleName)) {
      modules.set(moduleName, {
        id: `module-${moduleName}`,
        label: moduleName,
        iconName: text(
          isNewFormat ? row.MODULE_ICONS : ""
        ) || null,
        order: menuOrder,
        items: [],
        _subModules: new Map(),
      });
    }

    const module = modules.get(moduleName);

    module.order = Math.min(module.order, menuOrder);

    // Create sub-module if it doesn't exist.
    if (!module._subModules.has(subModuleName)) {
      const subModule = {
        id: `module-${moduleName}-sub-${subModuleName}`,
        label: subModuleName,
        iconName: null,
        order: menuOrder,
        items: [],
      };

      module._subModules.set(subModuleName, subModule);

      module.items.push(subModule);
    }

    const subModule = module._subModules.get(subModuleName);

    subModule.order = Math.min(subModule.order, menuOrder);

    // Level 3: Actual menu item.
    subModule.items.push({
      id: String(row.MENUS_ID ?? `${moduleName}-${subModuleName}-${index}`),
      label: text(row.MENUS_MNAME) || "(Untitled)",
      link,
      iconName: text(row.MENUS_ICONS) || null,
      order: menuOrder,
    });
  });

  // Convert Maps into a clean recursive tree.
  return [...modules.values()]
    .sort(byOrderThenLabel)
    .map((module) => {
      delete module._subModules;

      module.items.sort(byOrderThenLabel);

      module.items.forEach((subModule) => {
        subModule.items.sort(byOrderThenLabel);
      });

      return module;
    });
};

/**
 * Collects all menu links recursively.
 * Used by RequireMenuAccess.jsx.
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
