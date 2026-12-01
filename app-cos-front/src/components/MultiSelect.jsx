import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import cx from "../lib/cx";
import Checkbox from "./Checkbox";
import Chip from "./Chip";
import Field from "./Field";

/**
 * MultiSelect — pick several options, shown as removable chips.
 *
 *   <MultiSelect
 *     options={warehouses}
 *     value={selected}
 *     onChange={(values) => setSelected(values)}
 *     placeholder="Warehouses"
 *   />
 *
 * Options are `{ label, value, disabled }` by default; pass `optionLabel` /
 * `optionValue` when the data uses other keys, exactly like Dropdown. The
 * `disabled` key is always read literally. `onChange` receives the raw value
 * array, then the toggled option. Controlled component: always pass `value` +
 * `onChange`.
 * Props: options, value, onChange, optionLabel, optionValue, placeholder,
 * searchable, maxSelected, disabled, invalid, size, fullWidth, clearable,
 * emptyMessage, hidden, className.
 */
const MultiSelect = ({
  options = [],
  value = [],
  onChange = null,
  optionLabel = "label",
  optionValue = "value",
  placeholder = "Select...",
  searchable = true,
  searchPlaceholder = "Search...",
  maxSelected = 0,
  disabled = false,
  invalid = false,
  size = "md",
  fullWidth = false,
  clearable = true,
  emptyMessage = "No options",
  label = null,
  error = null,
  required = false,
  hint = null,
  hidden = false,
  className = null,
  id,
  "aria-label": ariaLabel,
}) => {
  const isInvalid = invalid || Boolean(error);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const searchRef = useRef(null);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  /** Opens the panel with a clean search box. */
  const toggleOpen = useCallback(() => {
    setOpen((previous) => {
      if (!previous) setQuery("");
      return !previous;
    });
  }, []);

  const selectedOptions = useMemo(
    () => options.filter((option) => value.includes(option[optionValue])),
    [optionValue, options, value],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) =>
      String(option?.[optionLabel] ?? "")
        .toLowerCase()
        .includes(needle),
    );
  }, [optionLabel, options, query]);

  const atLimit = maxSelected > 0 && value.length >= maxSelected;

  const toggleOption = useCallback(
    (option) => {
      if (option.disabled) return;
      const optionId = option[optionValue];
      const isSelected = value.includes(optionId);
      if (!isSelected && atLimit) return;
      const next = isSelected
        ? value.filter((item) => item !== optionId)
        : [...value, optionId];
      onChange?.(next, option);
    },
    [atLimit, onChange, optionValue, value],
  );

  const removeValue = useCallback(
    (removedValue) => {
      onChange?.(value.filter((item) => item !== removedValue));
    },
    [onChange, value],
  );

  const control = (
    <div
      ref={rootRef}
      className={cx(
        "multiselect",
        size !== "md" && `multiselect-${size}`,
        open && "is-open",
        isInvalid && "is-invalid",
        disabled && "is-disabled",
        fullWidth && "input-block",
        className,
        hidden && "d-none",
      )}
    >
      <div
        className="multiselect-control"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={id ? `${id}-panel` : undefined}
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && toggleOpen()}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleOpen();
          }
          if (event.key === "Backspace" && value.length > 0) {
            removeValue(value[value.length - 1]);
          }
        }}
      >
        <div className="multiselect-values">
          {selectedOptions.length === 0 && (
            <span className="multiselect-placeholder">{placeholder}</span>
          )}
          {selectedOptions.map((option) => (
            <Chip
              key={String(option[optionValue])}
              label={option[optionLabel]}
              variant="neutral"
              onRemove={
                disabled
                  ? null
                  : (event) => {
                      event.stopPropagation();
                      removeValue(option[optionValue]);
                    }
              }
            />
          ))}
        </div>

        {clearable && value.length > 0 && !disabled && (
          <button
            type="button"
            className="multiselect-clear"
            aria-label="Clear selection"
            onClick={(event) => {
              event.stopPropagation();
              onChange?.([]);
            }}
          >
            <svg viewBox="0 0 16 16" width="10" height="10">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}

        <span className="multiselect-arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="10" height="10">
            <path
              d="M4 6l4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {open && (
        <div
          className="multiselect-panel"
          id={id ? `${id}-panel` : undefined}
          role="listbox"
          aria-multiselectable="true"
        >
          {searchable && (
            <div className="multiselect-search">
              <input
                ref={searchRef}
                type="text"
                className="input input-sm"
                placeholder={searchPlaceholder}
                value={query}
                aria-label="Search options"
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          )}

          <ul className="multiselect-options">
            {filtered.map((option) => {
              const optionId = option[optionValue];
              const isSelected = value.includes(optionId);
              return (
                <li
                  key={String(optionId)}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={cx(
                      "multiselect-option",
                      isSelected && "is-selected",
                      option.disabled && "is-disabled",
                    )}
                    disabled={option.disabled}
                    onClick={() => toggleOption(option)}
                  >
                    <Checkbox
                      size="sm"
                      checked={isSelected}
                      readOnly
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <span className="multiselect-option-label">
                      {option[optionLabel]}
                    </span>
                  </button>
                </li>
              );
            })}

            {filtered.length === 0 && (
              <li className="multiselect-empty">{emptyMessage}</li>
            )}
          </ul>

          {maxSelected > 0 && (
            <p className="multiselect-hint">
              {value.length}/{maxSelected} selected
            </p>
          )}
        </div>
      )}

      {ariaLabel && <span className="sr-only">{ariaLabel}</span>}
    </div>
  );

  if (!label && !error && !hint) return control;

  return (
    <Field
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
      hidden={hidden}
    >
      {control}
    </Field>
  );
};

export default MultiSelect;
