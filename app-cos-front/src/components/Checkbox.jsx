import { forwardRef, useEffect, useRef } from "react";
import cx from "../lib/cx";

/**
 * Checkbox — styled checkbox with an optional inline label.
 *
 *   <Checkbox checked={posted} onChange={(checked) => setPosted(checked)} label="Posted" />
 *   <Checkbox indeterminate={someChecked} label="Select all" />
 *
 * `onChange` receives the boolean state first, then a
 * `{ name, id, checked, event }` descriptor — same value-first shape as
 * Dropdown.
 * Props: label, checked, indeterminate, invalid, size (sm|md|lg), disabled,
 * hidden, className.
 */
const Checkbox = forwardRef(function Checkbox(
  {
    label = null,
    invalid = false,
    indeterminate = false,
    size = "md",
    hidden = false,
    className = null,
    id,
    name,
    onChange = null,
    checked = undefined,
    ...rest
  },
  ref,
) {
  const inputRef = useRef(null);

  // React warns when a controlled input gets `null`; undefined stays
  // uncontrolled (for `defaultChecked` usage).
  const checkedProp = checked === null ? false : checked;

  // `indeterminate` is a DOM property, not an attribute — set it directly.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  const assignRefs = (node) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <label
      className={cx(
        "checkbox",
        size !== "md" && `checkbox-${size}`,
        invalid && "is-invalid",
        rest.disabled && "is-disabled",
        className,
        hidden && "d-none",
      )}
    >
      <input
        ref={assignRefs}
        type="checkbox"
        className="checkbox-input"
        checked={checkedProp}
        aria-invalid={invalid || undefined}
        onChange={
          onChange
            ? (event) =>
                onChange(event.target.checked, {
                  name: name ?? undefined,
                  id: id ?? undefined,
                  checked: event.target.checked,
                  event,
                })
            : undefined
        }
        {...rest}
      />
      <span className="checkbox-box" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="11" height="11">
          <path
            d="M3 8.5l3.2 3.2L13 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {label && <span className="checkbox-label">{label}</span>}
    </label>
  );
});

Checkbox.displayName = "Checkbox";

export default Checkbox;
