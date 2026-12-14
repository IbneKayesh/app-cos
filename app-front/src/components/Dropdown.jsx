import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconChevronDown } from '@/icons/index.jsx';

/**
 * Searchable dropdown.
 *
 * Legacy shape: `options` is [{ value, label }].
 *
 * Raw-row shape: pass rows plus the column names to read from each row:
 *   optionValue="id" optionLabel="name_en"
 *   optionGrid="code:Code,name_en:Name,opening_date:Date"
 *
 * Items are sorted by label and filtered from the search box inside the panel.
 * Pass `sort={false}` to keep the order of `options`.
 * Selecting an option calls `onChange({ target: { value, name } })` with the
 * value as a string, matching the native <select> contract.
 */
export default function Dropdown({
  label,
  required = false,
  options = [],
  optionValue = 'value',
  optionLabel = 'label',
  optionGrid = '',
  sort = false,
  placeholder = 'Select...',
  wide = false,
  error = '',
  className = '',
  value = '',
  onChange,
  disabled = false,
  name,
  ...props
}) {
  const autoId = useId();
  const errorId = error ? `${autoId}-error` : undefined;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const gridColumns = useMemo(() => {
    if (!optionGrid) return [];
    return optionGrid
      .split(',')
      .map((column) => {
        const [key, ...rest] = column.split(':');
        return {
          key: key.trim(),
          label: rest.join(':').trim() || key.trim(),
        };
      })
      .filter((column) => column.key);
  }, [optionGrid]);

  const items = useMemo(
    () =>
      options.map((option) => {
        const row = option && typeof option === 'object' ? option : { value: option };
        return {
          value: row[optionValue],
          label: String(row[optionLabel] ?? ''),
          row,
        };
      }),
    [options, optionValue, optionLabel],
  );

  const sortedItems = useMemo(
    () =>
      sort
        ? [...items].sort((a, b) =>
            a.label.localeCompare(b.label, undefined, {
              numeric: true,
              sensitivity: 'base',
            }),
          )
        : items,
    [items, sort],
  );

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sortedItems;
    return sortedItems.filter((item) => {
      const haystack = [
        item.label,
        ...gridColumns.map((column) => item.row[column.key]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [sortedItems, gridColumns, query]);

  const selectedOption = sortedItems.find(
    (item) => String(item.value) === String(value ?? ''),
  );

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
    const preferred = 280;
    const width = Math.max(rect.width, gridColumns.length ? 340 : 180);
    const left = Math.min(rect.left, window.innerWidth - width - 8);
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    setPosition(
      openUp
        ? {
            left,
            width,
            bottom: window.innerHeight - rect.top + 4,
            maxHeight: Math.min(preferred, spaceAbove),
          }
        : {
            left,
            width,
            top: rect.bottom + 4,
            maxHeight: Math.min(preferred, spaceBelow),
          },
    );
  };

  const openPanel = () => {
    if (disabled) return;
    setActiveIndex(0);
    place();
    setOpen(true);
  };

  const select = (optionValueToSet) => {
    // Native <select> always reports strings; keep the same event contract.
    onChange?.({ target: { value: String(optionValueToSet), name } });
    close();
    triggerRef.current?.focus();
  };

  // Close on outside click, Escape, window resize, or page scroll.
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

  const onSearchKeyDown = (event) => {
    const count = filteredItems.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (count ? (index + 1) % count : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (count ? (index - 1 + count) % count : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = filteredItems[activeIndex];
      if (option) select(option.value);
    }
  };

  const onTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) close();
      else openPanel();
    }
  };

  const gridStyle = {
    gridTemplateColumns: `repeat(${gridColumns.length}, minmax(0, 1fr))`,
  };

  const trigger = (
    <div className={`dropdown ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className={`input dropdown-trigger ${error ? 'input-error' : ''}`.trim()}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
        disabled={disabled}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={onTriggerKeyDown}
        {...props}
      >
        <span className={selectedOption ? 'dropdown-value' : 'dropdown-placeholder'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <IconChevronDown size={13} />
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className="dropdown-panel"
            style={position}
            role="listbox"
            aria-label={label || placeholder}
          >
            <input
              className="input dropdown-search"
              placeholder="Search..."
              value={query}
              autoFocus
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onSearchKeyDown}
            />

            {gridColumns.length > 0 && (
              <div className="dropdown-grid-head" style={gridStyle}>
                {gridColumns.map((column) => (
                  <span key={column.key}>{column.label}</span>
                ))}
              </div>
            )}

            <div className="dropdown-list">
              <button
                type="button"
                className={`dropdown-option ${value === '' ? 'is-selected' : ''}`.trim()}
                onClick={() => select('')}
              >
                {placeholder}
              </button>
              {filteredItems.map((item, index) => (
                <button
                  key={String(item.value)}
                  type="button"
                  role="option"
                  aria-selected={String(item.value) === String(value ?? '')}
                  className={[
                    'dropdown-option',
                    String(item.value) === String(value ?? '') ? 'is-selected' : '',
                    index === activeIndex ? 'is-active' : '',
                  ]
                    .join(' ')
                    .trim()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(item.value)}
                >
                  {gridColumns.length > 0 ? (
                    <span className="dropdown-option-cells" style={gridStyle}>
                      {gridColumns.map((column) => (
                        <span key={column.key}>{String(item.row[column.key] ?? '')}</span>
                      ))}
                    </span>
                  ) : (
                    item.label
                  )}
                </button>
              ))}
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
      {error && (
        <small className="field-error" id={errorId}>
          {error}
        </small>
      )}
    </label>
  );
}
