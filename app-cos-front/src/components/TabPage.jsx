import { useCallback, useState } from "react";
import cx from "../lib/cx";

/**
 * TabPage — tab strip + panel.
 *
 *   <TabPage tabs={[{ id: "open", label: "Open", badge: 4, content: <Table /> }]} />
 *
 * Controlled usage: pass `activeId` + `onChange(id)`.
 * Props: tabs, activeId, defaultActiveId, onChange, size, fullWidth, hidden,
 * className.
 */
const TabPage = ({
  tabs = [],
  activeId = null,
  defaultActiveId = null,
  onChange = null,
  size = "md",
  fullWidth = false,
  hidden = false,
  className = null,
}) => {
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.id ?? null;
  const controlled = activeId !== null;
  const [internalId, setInternalId] = useState(defaultActiveId ?? firstEnabled);
  const currentId = controlled ? activeId : internalId;
  const current = tabs.find((tab) => tab.id === currentId) || tabs[0] || null;

  const select = useCallback(
    (id, disabled) => {
      if (disabled || id === currentId) return;
      if (!controlled) setInternalId(id);
      onChange?.(id);
    },
    [controlled, currentId, onChange],
  );

  if (tabs.length === 0) return null;

  return (
    <div
      className={cx(
        "tabs",
        size !== "md" && `tabs-${size}`,
        className,
        hidden && "d-none",
      )}
    >
      <div className="tabs-list" role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === current?.id;
          const panelId = `tab-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              className={cx(
                "tab",
                isActive && "is-active",
                tab.disabled && "is-disabled",
                fullWidth && "is-flex",
              )}
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => select(tab.id, tab.disabled)}
            >
              {tab.icon && <span className="tab-icon">{tab.icon}</span>}
              <span className="tab-label">{tab.label}</span>
              {tab.badge !== undefined && tab.badge !== null && (
                <span className="tab-badge">{tab.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      {current && (
        <div
          className="tabs-panel"
          role="tabpanel"
          id={`tab-panel-${current.id}`}
          aria-labelledby={`tab-${current.id}`}
          tabIndex={-1}
        >
          {current.content}
        </div>
      )}
    </div>
  );
};

export default TabPage;
