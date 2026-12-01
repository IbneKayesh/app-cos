import cx from "../lib/cx";
import Field from "./Field";

/**
 * InputLabel — read-only value display that looks like a disabled textbox.
 * It is not editable; use it for derived/echoed values (MRQ ID, company, …).
 *
 *   <InputLabel label="MRQ ID" value={formData.MRQ_ID} />
 *
 * The box matches InputText exactly (28px tall, same padding and text size,
 * with `size="sm"|"lg"` variants), so read-only and editable fields line up
 * in a grid row.
 * Props: label, value, placeholder, required, hint, error, id, size, inline,
 * hidden, className.
 */
const InputLabel = ({
  label = null,
  value = null,
  placeholder = "—",
  required = false,
  hint = null,
  error = null,
  id = undefined,
  size = "md",
  inline = false,
  hidden = false,
  className = null,
}) => {
  const isEmpty = value === null || value === undefined || value === "";

  return (
    <Field
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
      size={size}
      inline={inline}
      hidden={hidden}
      className={className}
    >
      <div
        id={id}
        className={cx(
          "field-value",
          size !== "md" && `field-value-${size}`,
          isEmpty && "is-placeholder",
        )}
        aria-readonly="true"
      >
        {isEmpty ? placeholder : value}
      </div>
    </Field>
  );
};

export default InputLabel;
