import { useCallback, useMemo, useState } from "react";
import InputText from "./InputText";
import cx from "../lib/cx";

const getRowKey = (node, rowKey) => {
  if (!node) return undefined;
  const value = node[rowKey];
  return value !== undefined && value !== null ? value : node.id;
};

/** Collects searchable text from a node (all fields except the children array). */
const collectSearchText = (node, childrenKey) => {
  const parts = [];

  const walk = (value, depth = 0) => {
    if (value == null || depth > 4) return;
    if (Array.isArray(value)) {
      value.forEach((entry) => walk(entry, depth + 1));
      return;
    }
    if (typeof value === "object") {
      Object.entries(value).forEach(([key, nested]) => {
        if (key === childrenKey) return;
        walk(nested, depth + 1);
      });
      return;
    }
    parts.push(String(value));
  };

  walk(node);
  return parts.join(" ").toLowerCase();
};

const filterTreeNodes = (list, query, childrenKey) => {
  const trimmed = query.trim();
  if (!trimmed) return list;

  const q = trimmed.toLowerCase();

  const filterList = (nodes) => {
    const result = [];

    for (const node of nodes) {
      const children = node[childrenKey] || [];
      const filteredChildren = children.length ? filterList(children) : [];
      const matches = collectSearchText(node, childrenKey).includes(q);

      if (matches) {
        result.push({ ...node, [childrenKey]: children });
      } else if (filteredChildren.length) {
        result.push({ ...node, [childrenKey]: filteredChildren });
      }
    }

    return result;
  };

  return filterList(list);
};

const collectBranchKeys = (list, childrenKey, rowKey, keys = []) => {
  for (const node of list) {
    const children = node[childrenKey] || [];
    if (children.length) {
      keys.push(getRowKey(node, rowKey));
      collectBranchKeys(children, childrenKey, rowKey, keys);
    }
  }
  return keys;
};

/** Labels from the root down to the node identified by `key`. */
const findPath = (list, key, rowKey, childrenKey, trail = []) => {
  for (const node of list) {
    const nodeKey = getRowKey(node, rowKey);
    const nextTrail = [...trail, node.label];

    if (String(nodeKey) === String(key)) return nextTrail;

    const found = findPath(node[childrenKey] || [], key, rowKey, childrenKey, nextTrail);
    if (found) return found;
  }
  return null;
};

/**
 * TreeView — nested list for hierarchical data (e.g. the pending-PR tree built
 * by `useLocalPO.handleGetPendingPR`).
 *
 *   <TreeView nodes={treeNodes} rowKey="id" searchable onSelect={(row) => …} />
 *
 * Only the last row of each branch is selectable; every other row is a
 * toggle-only branch. When `searchable`, a clearable search box sits top-right
 * and the current path of the selected node shows top-left.
 *
 * Props: nodes, rowKey, searchable, onSelect, childrenKey, expandedKeys,
 * defaultExpandedKeys, onToggle, selectedId, defaultSelectedId, hidden,
 * className.
 */
const TreeView = ({
  nodes = [],
  rowKey = "id",
  searchable = false,
  onSelect = null,
  childrenKey = "children",
  expandedKeys = null,
  defaultExpandedKeys = [],
  onToggle = null,
  selectedId = null,
  defaultSelectedId = null,
  hidden = false,
  className = null,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const expandedControlled = Array.isArray(expandedKeys);
  const [internalExpanded, setInternalExpanded] = useState(defaultExpandedKeys);
  const expanded = expandedControlled ? expandedKeys : internalExpanded;

  const selectedControlled = selectedId !== null && selectedId !== undefined;
  const [internalSelected, setInternalSelected] = useState(defaultSelectedId);
  const current = selectedControlled ? selectedId : internalSelected;

  // Search filters (and resets) the visible nodes.
  const displayNodes = useMemo(
    () => (searchable ? filterTreeNodes(nodes, searchQuery, childrenKey) : nodes),
    [childrenKey, nodes, searchQuery, searchable],
  );

  const searchExpandedKeys = useMemo(() => {
    if (!searchable || !searchQuery.trim()) return null;
    return collectBranchKeys(displayNodes, childrenKey, rowKey);
  }, [childrenKey, displayNodes, rowKey, searchQuery, searchable]);

  const activeExpanded = searchExpandedKeys ?? expanded;

  const path = useMemo(() => {
    if (current === null || current === undefined) return null;
    return findPath(displayNodes, current, rowKey, childrenKey);
  }, [childrenKey, current, displayNodes, rowKey]);

  const toggle = useCallback(
    (key) => {
      const isOpen = activeExpanded.includes(key);
      const next = isOpen
        ? activeExpanded.filter((item) => item !== key)
        : [...activeExpanded, key];
      if (!expandedControlled) setInternalExpanded(next);
      onToggle?.(key, !isOpen);
    },
    [activeExpanded, expandedControlled, onToggle],
  );

  const select = useCallback(
    (node) => {
      if (node.disabled) return;
      const key = getRowKey(node, rowKey);
      if (!selectedControlled) setInternalSelected(key);
      onSelect?.(node);
    },
    [onSelect, rowKey, selectedControlled],
  );

  const renderNodes = (list, level) => (
    <ul className={cx("tree-list", level > 0 && "tree-children")} role="group">
      {list.map((node) => {
        const nodeKey = getRowKey(node, rowKey);
        const children = node[childrenKey] || [];
        const hasChildren = children.length > 0;
        const isExpanded = hasChildren && activeExpanded.includes(nodeKey);
        const isSelected = current === nodeKey;

        return (
          <li
            key={String(nodeKey)}
            className={cx(
              "tree-node",
              isExpanded && "is-expanded",
              isSelected && "is-selected",
              node.disabled && "is-disabled",
            )}
          >
            <div className="tree-node-row">
              {hasChildren ? (
                <button
                  type="button"
                  className={cx("tree-toggle", isExpanded && "is-expanded")}
                  aria-expanded={isExpanded}
                  aria-label={isExpanded ? "Collapse" : "Expand"}
                  onClick={() => toggle(nodeKey)}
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
                <span className="tree-toggle tree-toggle-spacer" aria-hidden="true" />
              )}

              <button
                type="button"
                className="tree-label"
                aria-current={isSelected ? "true" : undefined}
                aria-expanded={hasChildren ? isExpanded : undefined}
                disabled={node.disabled}
                // Branch rows toggle only; leaves are the only selectable rows.
                onClick={() => (hasChildren ? toggle(nodeKey) : select(node))}
              >
                {node.icon && <span className="tree-icon">{node.icon}</span>}
                <span className="tree-text">{node.label}</span>
                {node.badge !== undefined && node.badge !== null && (
                  <span className="tree-badge">{node.badge}</span>
                )}
              </button>
            </div>

            {hasChildren && isExpanded && renderNodes(children, level + 1)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className={cx("tree", className, hidden && "d-none")}>
      {(searchable || path) && (
        <div className="row row-between">
          <span className="tree-path" title={path ? path.join(" / ") : undefined}>
            {path ? path.join(" / ") : ""}
          </span>
          {searchable && (
            <div className="tree-search">
              <InputText
                type="search"
                size="sm"
                fullWidth
                clearable
                placeholder="Search tree..."
                value={searchQuery}
                aria-label="Search tree"
                onChange={(value) => setSearchQuery(value)}
              />
            </div>
          )}
        </div>
      )}
      {displayNodes.length > 0 ? (
        renderNodes(displayNodes, 0)
      ) : (
        <p className="field-hint">No matching nodes.</p>
      )}
    </div>
  );
};

export default TreeView;
