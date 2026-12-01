import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import cx from "../lib/cx";
import Field from "./Field";
import InputText from "./InputText";
import {
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClose,
  IconSearch,
} from "../icons";

/* ------------------------------------------------------------ optionGrid --
 * `optionGrid` describes the columns to show for object options, e.g.
 *
 *   "code:Item, rate:Last Rate, stock:On hand"
 *
 * Each token is `key` or `key:Label`.
 * ------------------------------------------------------------------------ */

const PAGE_SIZE = 100;
const LOAD_MORE_THRESHOLD = 120;

const humanizeKey = (key) =>
  String(key)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase())
    .trim();

const parseOptionGrid = (grid) => {
  if (!grid) return [];

  return String(grid)
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const [key, ...labelParts] = token.split(":").map((part) => part.trim());

      return {
        key,
        label: labelParts.join(":") || humanizeKey(key),
      };
    });
};

export const formatCellValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "number") {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    });
  }

  return String(value);
};

/**
 * Dropdown
 *
 * Features:
 * - Searchable single-select
 * - Optional grid layout
 * - Lazy rendering in chunks of 100
 * - Handles 10,000+ options without rendering all DOM nodes
 * - Search resets to first 100 results
 * - Keyboard navigation
 *
 * Props:
 * options
 * value
 * onChange
 * optionLabel
 * optionValue
 * placeholder
 * searchable
 * searchPlaceholder
 * clearable
 * disabled
 * invalid
 * required
 * label
 * error
 * hint
 * size
 * fullWidth
 * dense
 * optionGrid
 * gridMinWidth
 * gridMaxHeight
 * emptyMessage
 * hidden
 * className
 */
const Dropdown = forwardRef(function Dropdown(
  {
    label = null,
    options = [],
    value = "",
    onChange = null,
    optionLabel = "label",
    optionValue = "value",
    placeholder = "Select...",
    searchable = true,
    searchPlaceholder = "Search...",
    clearable = false,
    disabled = false,
    invalid = false,
    required = false,
    error = null,
    hint = null,
    size = "md",
    fullWidth = false,
    dense = false,
    hidden = false,
    className = null,
    optionGrid = null,
    gridMinWidth = 0,
    gridMaxHeight = 240,
    emptyMessage = "No results found",
    id,
    name,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [hoverIndex, setHoverIndex] = useState(-1);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const wrapRef = useRef(null);
  const searchRef = useRef(null);
  const scrollRef = useRef(null);

  const fallbackId = useId();

  const columns = useMemo(() => parseOptionGrid(optionGrid), [optionGrid]);

  const isGrid = columns.length > 0;
  const inputId = id || name || fallbackId;
  const isInvalid = invalid || Boolean(error);

  /*
   * Convert an option into its actual value.
   */
  const normalise = useCallback(
    (option) => (option ? option[optionValue] : ""),
    [optionValue],
  );

  /*
   * Currently selected option.
   */
  const selected = useMemo(
    () => options.find((option) => normalise(option) === value),
    [normalise, options, value],
  );

  /*
   * Filter options.
   *
   * IMPORTANT:
   * We filter the data but only render `visibleCount` items.
   *
   * So 10,000 options does NOT mean 10,000 DOM elements.
   */
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();

    if (!needle) {
      return options;
    }

    return options.filter((option) => {
      if (isGrid) {
        return columns.some((column) =>
          String(option?.[column.key] ?? "")
            .toLowerCase()
            .includes(needle),
        );
      }

      return String(option?.[optionLabel] ?? "")
        .toLowerCase()
        .includes(needle);
    });
  }, [columns, isGrid, optionLabel, options, search]);

  /*
   * Only render the currently loaded page.
   */
  const visibleOptions = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  const hasMore = visibleCount < filtered.length;

  /*
   * Load another 100 options.
   */
  const loadMore = useCallback(() => {
    setVisibleCount((current) => {
      if (current >= filtered.length) {
        return current;
      }

      return Math.min(current + PAGE_SIZE, filtered.length);
    });
  }, [filtered.length]);

  /*
   * Reset lazy loading whenever search changes.
   */
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setHoverIndex(-1);

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [search]);

  /*
   * Close dropdown.
   */
  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
    setHoverIndex(-1);
    setVisibleCount(PAGE_SIZE);
  }, []);

  /*
   * Open dropdown.
   */
  const openMenu = useCallback(() => {
    if (disabled) return;

    setSearch("");
    setHoverIndex(-1);
    setVisibleCount(PAGE_SIZE);
    setOpen(true);
  }, [disabled]);

  /*
   * Toggle dropdown.
   */
  const toggleOpen = useCallback(() => {
    if (disabled) return;

    if (open) {
      close();
    } else {
      openMenu();
    }
  }, [close, disabled, open, openMenu]);

  /*
   * Select option.
   */
  const commit = useCallback(
    (option) => {
      if (!option || option?.disabled) {
        return;
      }

      close();

      onChange?.(normalise(option), {
        name,
        option,
      });
    },
    [close, name, normalise, onChange],
  );

  /*
   * Clear selection.
   */
  const clear = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();

      onChange?.("", {
        name,
        option: null,
      });
    },
    [name, onChange],
  );

  /*
   * Close when clicking outside the entire dropdown.
   *
   * Since the search input is inside wrapRef, clicking or typing
   * inside the search box will NOT trigger this.
   */
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!wrapRef.current?.contains(event.target)) {
        close();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [close, open]);

  /*
   * Focus search box after dropdown opens.
   */
  useEffect(() => {
    if (!open || !searchable) {
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      searchRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [open, searchable]);

  /*
   * Infinite/lazy loading.
   *
   * When the user gets close to the bottom, load another 100.
   */
  const handleScroll = useCallback(
    (event) => {
      const element = event.currentTarget;

      const distanceFromBottom =
        element.scrollHeight - element.scrollTop - element.clientHeight;

      if (distanceFromBottom <= LOAD_MORE_THRESHOLD && hasMore) {
        loadMore();
      }
    },
    [hasMore, loadMore],
  );

  /*
   * Trigger keyboard handling.
   */
  const handleKeyDown = useCallback(
    (event) => {
      if (disabled) return;

      /*
       * Escape
       */
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      /*
       * Open dropdown.
       */
      if (!open) {
        if (
          event.key === "Enter" ||
          event.key === " " ||
          event.key === "ArrowDown"
        ) {
          event.preventDefault();
          openMenu();
        }

        return;
      }

      /*
       * Arrow Down
       */
      if (event.key === "ArrowDown") {
        event.preventDefault();

        setHoverIndex((previous) => {
          const next = Math.min(previous + 1, filtered.length - 1);

          /*
           * If keyboard reaches the end of loaded rows,
           * load another 100.
           */
          if (next >= visibleCount - 1 && next < filtered.length - 1) {
            setVisibleCount((current) =>
              Math.min(current + PAGE_SIZE, filtered.length),
            );
          }

          return next;
        });

        return;
      }

      /*
       * Arrow Up
       */
      if (event.key === "ArrowUp") {
        event.preventDefault();

        setHoverIndex((previous) => Math.max(previous - 1, 0));

        return;
      }

      /*
       * Enter
       */
      if (event.key === "Enter") {
        event.preventDefault();

        if (hoverIndex >= 0 && hoverIndex < filtered.length) {
          commit(filtered[hoverIndex]);
        }
      }
    },
    [
      close,
      commit,
      disabled,
      filtered,
      hoverIndex,
      open,
      openMenu,
      visibleCount,
    ],
  );

  /*
   * Search keyboard handling.
   *
   * IMPORTANT:
   * This is separate from the trigger's handleKeyDown.
   *
   * InputText sends:
   *
   *   onKeyDown(event)
   *
   * so we receive the normal keyboard event here.
   */
  const handleSearchKeyDown = useCallback(
    (event) => {
      /*
       * Prevent the dropdown trigger from receiving
       * keyboard events originating inside search.
       */
      event.stopPropagation();

      /*
       * Escape closes the dropdown.
       */
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      /*
       * Arrow Down
       */
      if (event.key === "ArrowDown") {
        event.preventDefault();

        setHoverIndex((previous) => {
          const next = Math.min(previous + 1, filtered.length - 1);

          if (next >= visibleCount - 1 && next < filtered.length - 1) {
            setVisibleCount((current) =>
              Math.min(current + PAGE_SIZE, filtered.length),
            );
          }

          return next;
        });

        return;
      }

      /*
       * Arrow Up
       */
      if (event.key === "ArrowUp") {
        event.preventDefault();

        setHoverIndex((previous) => Math.max(previous - 1, 0));

        return;
      }

      /*
       * Enter selects the highlighted option.
       */
      if (event.key === "Enter") {
        event.preventDefault();

        if (hoverIndex >= 0 && hoverIndex < filtered.length) {
          commit(filtered[hoverIndex]);
        }
      }
    },
    [close, commit, filtered, hoverIndex, visibleCount],
  );

  /*
   * IMPORTANT:
   *
   * InputText does NOT send a DOM event as the first
   * onChange argument.
   *
   * InputText does:
   *
   *   onChange(nextValue, descriptor)
   *
   * Therefore this function receives `nextValue`
   * directly.
   */
  const handleSearchChange = useCallback((nextValue) => {
    setSearch(nextValue);
    setHoverIndex(-1);
    setVisibleCount(PAGE_SIZE);

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, []);

  const gridTemplate = columns.map(() => "max-content").join(" ");

  const displayText = selected?.[optionLabel] ?? "";

  const control = (
    <div
      ref={wrapRef}
      className={cx(
        "dropdown",
        open && "is-open",
        isInvalid && "is-invalid",
        disabled && "is-disabled",
        dense && "is-dense",
        fullWidth && "input-block",
        className,
        hidden && "d-none",
      )}
    >
      {/* ------------------------------------------------ trigger */}

      <div
        ref={ref}
        id={inputId}
        className={cx("dropdown-trigger", size !== "md" && `dropdown-${size}`)}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? `${inputId}-menu` : undefined}
        aria-label={ariaLabel}
        aria-invalid={isInvalid || undefined}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        <span className={cx("dropdown-value", !selected && "is-placeholder")}>
          {displayText || placeholder}
        </span>

        <span className="dropdown-actions">
          {clearable && value !== "" && value !== null && !disabled && (
            <button
              type="button"
              className="dropdown-clear"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={clear}
            >
              <IconClose size={12} />
            </button>
          )}

          <span className="dropdown-arrow" aria-hidden="true">
            {open ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
          </span>
        </span>
      </div>

      {/* ------------------------------------------------ menu */}

      {open && (
        <div className="dropdown-menu" id={`${inputId}-menu`} role="listbox">
          {/* -------------------------------------------- search */}

          {searchable && (
            <div
              className="dropdown-search"
              /*
               * Keep the search area completely isolated
               * from the trigger.
               */
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
              }}
            >
              <span className="dropdown-search-icon" aria-hidden="true">
                <IconSearch size={12} />
              </span>

              <InputText
                ref={searchRef}
                type="text"
                className="dropdown-search-input"
                placeholder={searchPlaceholder}
                value={search}
                aria-label="Search options"
                autoComplete="off"
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                onClick={(event) => {
                  event.stopPropagation();
                }}
                onMouseDown={(event) => {
                  event.stopPropagation();
                }}
              />
            </div>
          )}

          {/* ================================================= GRID */}

          {isGrid ? (
            <div
              ref={scrollRef}
              className="dropdown-grid-scroll"
              style={{
                maxHeight: gridMaxHeight,
              }}
              onScroll={handleScroll}
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
              }}
            >
              <div
                className="dropdown-grid"
                style={{
                  gridTemplateColumns: gridTemplate,
                  minWidth: gridMinWidth || undefined,
                }}
              >
                {/* Headers */}

                {columns.map((column) => (
                  <div
                    key={column.key}
                    className="dropdown-grid-header"
                    role="presentation"
                  >
                    {column.label}
                  </div>
                ))}

                {/* Rows */}

                {visibleOptions.length > 0 ? (
                  visibleOptions.map((option, index) => {
                    const rowValue = normalise(option);

                    const isSelected = rowValue === value;

                    const rowKey =
                      rowValue !== null &&
                      rowValue !== undefined &&
                      rowValue !== ""
                        ? rowValue
                        : index;

                    return (
                      <div
                        key={rowKey}
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={0}
                        className={cx(
                          "dropdown-grid-row",
                          isSelected && "is-selected",
                          hoverIndex === index && "is-hover",
                        )}
                        onMouseEnter={() => setHoverIndex(index)}
                        onMouseLeave={() => setHoverIndex(-1)}
                        onClick={() => commit(option)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            commit(option);
                          }
                        }}
                      >
                        {columns.map((column, columnIndex) => {
                          const cellValue = option?.[column.key];

                          const isNumber = typeof cellValue === "number";

                          return (
                            <div
                              key={`${rowKey}-${column.key}`}
                              className={cx(
                                "dropdown-grid-cell",
                                columnIndex === 0 && "is-first",
                                isNumber && "is-number",
                              )}
                              title={formatCellValue(cellValue)}
                            >
                              {columnIndex === 0 && (
                                <span
                                  className="dropdown-check"
                                  aria-hidden="true"
                                >
                                  {isSelected && <IconCheck size={12} />}
                                </span>
                              )}

                              <span className="dropdown-grid-text">
                                {formatCellValue(cellValue)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })
                ) : (
                  <div className="dropdown-empty">{emptyMessage}</div>
                )}

                {hasMore && (
                  <div
                    className="dropdown-loading-more"
                    role="status"
                    aria-live="polite"
                  >
                    Scroll for more...
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ======================================= NORMAL LIST */

            <div
              ref={scrollRef}
              className="dropdown-options"
              onScroll={handleScroll}
              onMouseDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
              }}
            >
              {visibleOptions.length > 0 ? (
                visibleOptions.map((option, index) => {
                  const isSelected = normalise(option) === value;

                  return (
                    <button
                      key={normalise(option) ?? index}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={cx(
                        "dropdown-option",
                        isSelected && "is-selected",
                        option?.disabled && "is-disabled",
                        hoverIndex === index && "is-hover",
                      )}
                      disabled={option?.disabled}
                      onMouseEnter={() => setHoverIndex(index)}
                      onClick={() => commit(option)}
                      title={option?.[optionLabel] ?? ""}
                    >
                      <span className="dropdown-check" aria-hidden="true">
                        {isSelected && <IconCheck size={13} />}
                      </span>

                      {option?.icon && (
                        <span className="dropdown-option-icon">
                          {option.icon}
                        </span>
                      )}

                      <span className="dropdown-option-label">
                        {option?.[optionLabel] ?? ""}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="dropdown-empty">{emptyMessage}</div>
              )}

              {hasMore && (
                <div
                  className="dropdown-loading-more"
                  role="status"
                  aria-live="polite"
                >
                  Scroll for more...
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!label && !error && !hint) {
    return control;
  }

  return (
    <Field
      label={label}
      htmlFor={inputId}
      required={required}
      hint={hint}
      error={error}
      hidden={hidden}
    >
      {control}
    </Field>
  );
});

Dropdown.displayName = "Dropdown";

export default Dropdown;
