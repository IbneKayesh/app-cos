import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";
import InputText from "./InputText";
import { IconSearch } from "../icons";

/**
 * SearchInput — text field with a leading search icon, built on `InputText` so
 * it shares the control styling. `onSearch` fires on Enter.
 *
 *   <SearchInput
 *     label="Search"
 *     value={query}
 *     onChange={(value) => setQuery(value)}
 *     onSearch={(value) => run(value)}
 *   />
 *
 * `onChange` receives the string value first, then a `{ name, id, event }`
 * descriptor — same shape as Dropdown.
 * Props: label, value, onChange (value, meta), onSearch (value, event),
 * placeholder, clearable (default true), disabled, invalid, error, required,
 * hint, size (sm|md|lg), fullWidth, hidden, className.
 */
const SearchInput = forwardRef(function SearchInput(
  {
    label = null,
    value = "",
    onChange = null,
    onSearch = null,
    placeholder = "Search...",
    clearable = true,
    disabled = false,
    invalid = false,
    required = false,
    error = null,
    hint = null,
    size = "md",
    fullWidth = false,
    hidden = false,
    className = null,
    id,
    name,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);

  const control = (
    <div
      className={cx(
        "search-input",
        size !== "md" && `search-input-${size}`,
        fullWidth && "is-full",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <span className="search-input-icon" aria-hidden="true">
        <IconSearch size={13} />
      </span>

      <InputText
        ref={ref}
        id={id}
        name={name}
        value={value}
        disabled={disabled}
        clearable={clearable}
        className="search-input-field"
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        onChange={onChange}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSearch?.(value, event);
        }}
        {...rest}
      />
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
});

SearchInput.displayName = "SearchInput";

export default SearchInput;
