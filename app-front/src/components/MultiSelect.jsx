import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconChevronDown } from '@/icons/index.jsx';

/**
 * Dropdown with checkboxes for many values.
 *
 *   <MultiSelect
 *     label="Branches"
 *     options={[{ value, label }]}
 *     value={['main', 'north']}
 *     onChange={({ target }) => setBranches(target.value)}
 *   />
 *
 * `value` is an array. `onChange` gets `{ target: { value: array, name } }`,
 * the same shape the other inputs use.
 */
export default function MultiSelect({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = 'Select...',
  searchable = true,
  required = false,
  error = '',
  wide = false,
  className = '',
  disabled = false,
  name,
  maxChips = 2,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const items = useMemo(
    () =>
      options.map((option) => {
        const row = option && typeof option === 'object' ? option : { value: option };
        return {
          value: row.value,
          label: String(row.label ?? row.value ?? ''),
        };
      }),
    [options],
  );

  const selected = useMemo(
    () => value.map((entry) => String(entry)),
    [value],
  );

  const selectedItems = items.filter((item) => selected.includes(String(item.value)));

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => item.label.toLowerCase().includes(needle));
  }, [items, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const place = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const height = Math.min(280, spaceBelow > 160 ? spaceBelow : spaceAbove);
    setPosition({
      left: Math.min(rect.left, window.innerWidth - Math.max(rect.width, 200) - 8),
      top: spaceBelow > 160 ? rect.bottom + 4 : undefined,
      bottom: spaceBelow > 160 ? undefined : window.innerHeight - rect.top + 4,
      width: Math.max(rect.width, 200),
      maxHeight: height,
    });
  };

  const openPanel = () => {
    if (disabled) return;
    place();
    setOpen(true);
  };

  const toggleValue = (optionValue) => {
    const key = String(optionValue);
    const next = selected.includes(key)
      ? selected.filter((entry) => entry !== key)
      : [...selected, key];
    onChange?.({ target: { value: next, name } });
  };

  const removeValue = (optionValue) => {
    const key = String(optionValue);
    onChange?.({ target: { value: selected.filter((entry) => entry !== key), name } });
  };

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (
        !triggerRef.current?.contains(event.target) &&
        !panelRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    const onScroll = (event) => {
      if (!panelRef.current?.contains(event.target)) close();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const trigger = (
    <div className={`dropdown multiselect ${className}`.trim()}>
      <div
        ref={triggerRef}
        role="button"
        tabIndex={disabled ? -1 : 0}
        className={`input dropdown-trigger ${error ? 'input-error' : ''} ${disabled ? 'is-disabled' : ''}`.trim()}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else openPanel();
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (open) close();
            else openPanel();
          }
        }}
      >
        <span className="multiselect-chips">
          {selectedItems.length === 0 && (
            <span className="dropdown-placeholder">{placeholder}</span>
          )}

          {selectedItems.slice(0, maxChips).map((item) => (
            <span className="multiselect-chip" key={String(item.value)}>
              {item.label}
              <em
                role="button"
                tabIndex={0}
                aria-label={`Remove ${item.label}`}
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  removeValue(item.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    removeValue(item.value);
                  }
                }}
              >
                ×
              </em>
            </span>
          ))}

          {selectedItems.length > maxChips && (
            <span className="multiselect-more">+{selectedItems.length - maxChips}</span>
          )}
        </span>

        <IconChevronDown size={13} />
      </div>

      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className="dropdown-panel"
            style={position}
            role="listbox"
            aria-multiselectable="true"
            aria-label={label || placeholder}
          >
            {searchable && (
              <input
                className="input dropdown-search"
                placeholder="Search..."
                value={query}
                autoFocus
                onChange={(event) => setQuery(event.target.value)}
              />
            )}

            <div className="dropdown-list">
              {filteredItems.map((item) => {
                const isSelected = selected.includes(String(item.value));
                return (
                  <button
                    key={String(item.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`dropdown-option ${isSelected ? 'is-selected' : ''}`.trim()}
                    onClick={() => toggleValue(item.value)}
                  >
                    <span className="multiselect-check">{isSelected ? '✓' : ''}</span>
                    {item.label}
                  </button>
                );
              })}

              {filteredItems.length === 0 && (
                <p className="dropdown-empty">No matches found</p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );

  if (!label) return trigger;

  return (
    <label
      className={`field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''}`.trim()}
    >
      <span>
        {label}
        {required && <em className="required">*</em>}
      </span>
      {trigger}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
