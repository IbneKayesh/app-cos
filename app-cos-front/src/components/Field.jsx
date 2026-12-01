import cx from "../lib/cx";

/**
 * Field — shared label / required / hint / error wrapper used internally by
 * every input control, so `label` and `error` behave identically everywhere
 * (see todo item 10). Not usually rendered directly.
 *
 *   <Field label="Warehouse" required error="Warehouse is required">
 *     <input className="input is-invalid" />
 *   </Field>
 *
 * `hidden` takes the whole field off the screen — the label, the hint and the
 * error with the control. Every input hands its own `hidden` down to this
 * wrapper for that reason: hiding the control alone would leave its label
 * standing over an empty row.
 *
 * Props: label, htmlFor, required, hint, error, size, inline, hidden, className.
 */
const Field = ({
  label = null,
  htmlFor = undefined,
  required = false,
  hint = null,
  error = null,
  size = "md",
  inline = false,
  hidden = false,
  className = null,
  children,
}) => (
  <div
    className={cx(
      "field",
      inline && "field-inline",
      size !== "md" && `field-${size}`,
      error && "field-has-error",
      className,
      hidden && "d-none",
    )}
  >
    {label && (
      <label className="field-label" htmlFor={htmlFor}>
        {label}
        {required && (
          <span className="field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>
    )}

    <div className="field-control">{children}</div>

    {hint && !error && <p className="field-hint">{hint}</p>}
    {error && (
      <p className="field-error" role="alert">
        {error}
      </p>
    )}
  </div>
);

export default Field;
