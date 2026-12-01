import { forwardRef, useEffect, useRef, useState } from "react";
import cx from "../lib/cx";
import Field from "./Field";

const formatValue = (value, decimals, locale) => {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  if (!Number.isFinite(number)) return "";

  return number.toLocaleString(locale || undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/** Strips grouping/currency characters and keeps a single decimal point. */
const parseValue = (text) => {
  const cleaned = String(text)
    .replace(/[^0-9.-]/g, "")
    .replace(/(?!^)-/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") {
    return "";
  }
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : "";
};

/**
 * CurrencyInput — money entry: `onChange` reports a number, the field shows it
 * grouped on blur (ERP amounts — PO/PR/invoice lines).
 *
 *   <CurrencyInput label="Amount" currency="LKR" value={amount}
 *     onChange={(value) => setAmount(value)} min={0} decimals={2} />
 *
 * Props: label, value, onChange, currency, decimals, locale, min, max, disabled,
 * invalid, error, required, hint, placeholder, size (sm|md|lg), hidden,
 * className.
 */
const CurrencyInput = forwardRef(function CurrencyInput(
  {
    label = null,
    value = "",
    onChange = null,
    currency = "",
    decimals = 2,
    locale = undefined,
    min = null,
    max = null,
    disabled = false,
    invalid = false,
    required = false,
    error = null,
    hint = null,
    placeholder = "0.00",
    size = "md",
    hidden = false,
    className = null,
    id,
    name,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const [text, setText] = useState(() => formatValue(value, decimals, locale));
  const focused = useRef(false);

  // Follow external changes, but never while the user is typing.
  useEffect(() => {
    if (focused.current) return;
    setText(formatValue(value, decimals, locale));
  }, [value, decimals, locale]);

  const clamp = (number) => {
    let next = number;
    if (min !== null && min !== "" && next < Number(min)) next = Number(min);
    if (max !== null && max !== "" && next > Number(max)) next = Number(max);
    return next;
  };

  const emit = (raw) => {
    const parsed = parseValue(raw);
    onChange?.(parsed === "" ? "" : clamp(parsed));
    return parsed;
  };

  const control = (
    <div
      className={cx(
        "currency-input",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      {currency && (
        <span className="currency-input-symbol" aria-hidden="true">
          {currency}
        </span>
      )}
      <input
        ref={ref}
        id={id}
        name={name}
        type="text"
        inputMode="decimal"
        className={cx(
          "input",
          "currency-input-field",
          size !== "md" && `input-${size}`,
          isInvalid && "is-invalid",
        )}
        value={text}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(event) => {
          setText(event.target.value);
          emit(event.target.value);
        }}
        onBlur={(event) => {
          focused.current = false;
          const parsed = parseValue(text);
          const next = parsed === "" ? "" : clamp(parsed);
          setText(formatValue(next, decimals, locale));
          onChange?.(next, event);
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

CurrencyInput.displayName = "CurrencyInput";

export default CurrencyInput;
