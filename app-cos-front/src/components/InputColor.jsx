import { forwardRef, useEffect, useState } from "react";
import cx from "../lib/cx";
import Field from "./Field";

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

const normalise = (raw) => {
  if (!raw) return "";
  const value = String(raw).trim();
  if (!HEX_PATTERN.test(value)) return null;
  return value.startsWith("#") ? value.toLowerCase() : `#${value.toLowerCase()}`;
};

/**
 * InputColor — colour swatch with hex entry and optional presets.
 *
 *   <InputColor label="Accent" value={color}
 *     onChange={(hex) => setColor(hex)} presets={["#2563eb", "#dc2626"]} />
 *
 * `onChange` receives the hex string first, then the original event.
 * Props: label, error, required, hint, value, onChange, presets, showText,
 * size (sm|md|lg), disabled, invalid, hidden, className.
 */
const InputColor = forwardRef(function InputColor(
  {
    value = "#2563eb",
    onChange = null,
    presets = null,
    showText = true,
    size = "md",
    disabled = false,
    invalid = false,
    label = null,
    error = null,
    required = false,
    hint = null,
    hidden = false,
    className = null,
    id,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  // React warns when a controlled input gets `null`; treat it as empty hex.
  const safeValue = value ?? "";
  const [draft, setDraft] = useState(safeValue);

  useEffect(() => setDraft(safeValue), [safeValue]);

  const commit = (next, event) => {
    const hex = normalise(next);
    setDraft(hex ?? next);
    if (hex) onChange?.(hex, event);
  };

  const control = (
    <div
      className={cx(
        "color-input",
        size !== "md" && `color-input-${size}`,
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <div className="color-input-row">
        <label className="color-input-swatch" style={{ backgroundColor: value }}>
          <input
            ref={ref}
            id={id}
            type="color"
            className="color-input-native"
            value={normalise(value) || "#000000"}
            disabled={disabled}
            aria-label="Pick a colour"
            onChange={(event) => commit(event.target.value, event)}
            {...rest}
          />
        </label>

        {showText && (
          <input
            type="text"
            className="input color-input-text"
            value={draft}
            disabled={disabled}
            spellCheck="false"
            aria-label="Colour hex value"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={(event) => commit(event.target.value, event)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commit(event.currentTarget.value, event);
              }
            }}
          />
        )}
      </div>

      {presets && presets.length > 0 && (
        <div className="color-input-presets">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={cx(
                "color-input-preset",
                preset.toLowerCase() === String(value).toLowerCase() && "is-selected",
              )}
              style={{ backgroundColor: preset }}
              title={preset}
              aria-label={`Use ${preset}`}
              disabled={disabled}
              onClick={(event) => commit(preset, event)}
            />
          ))}
        </div>
      )}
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

InputColor.displayName = "InputColor";

export default InputColor;
