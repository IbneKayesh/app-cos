import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

const StarIcon = () => (
  <svg viewBox="0 0 20 20" width="100%" height="100%" aria-hidden="true">
    <path
      d="M10 2.5l2.35 4.76 5.25.77-3.8 3.7.9 5.23L10 14.5l-4.7 2.46.9-5.23-3.8-3.7 5.25-.77z"
      fill="currentColor"
    />
  </svg>
);

/**
 * InputRating — star rating.
 *
 *   <InputRating label="Score" error={errors.score} value={score}
 *     onChange={(value) => setScore(value)} max={5} />
 *
 * `onChange` receives the number first, then the original event.
 * Props: label, error, required, hint, value, onChange, max, readOnly,
 * size (sm|md|lg), showValue, allowClear, labels, hidden, className.
 */
const InputRating = forwardRef(function InputRating(
  {
    value = 0,
    onChange = null,
    max = 5,
    readOnly = false,
    size = "md",
    showValue = false,
    allowClear = true,
    disabled = false,
    label = null,
    error = null,
    required = false,
    hint = null,
    hidden = false,
    className = null,
    "aria-label": ariaLabel = "Rating",
    ...rest
  },
  ref,
) {
  const numeric = Number(value) || 0;

  const setValue = (next, event) => {
    if (readOnly || disabled) return;
    const finalValue = allowClear && next === numeric ? 0 : next;
    onChange?.(finalValue, event);
  };

  const control = (
    <div
      ref={ref}
      className={cx(
        "rating",
        `rating-${size}`,
        readOnly && "is-readonly",
        disabled && "is-disabled",
        error && "is-invalid",
        className,
        hidden && "d-none",
      )}
      role="radiogroup"
      aria-label={ariaLabel}
      {...rest}
    >
      {Array.from({ length: max }).map((_, index) => {
        const starValue = index + 1;
        const isActive = starValue <= numeric;

        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={numeric === starValue}
            aria-label={`${starValue} of ${max}`}
            className={cx("rating-star", isActive && "is-active")}
            disabled={disabled || readOnly}
            onClick={(event) => setValue(starValue, event)}
          >
            <StarIcon />
          </button>
        );
      })}

      {showValue && <span className="rating-value">{numeric || "-"}</span>}
    </div>
  );

  if (!label && !error && !hint) return control;

  return (
    <Field
      label={label}
      required={required}
      hint={hint}
      error={error}
      hidden={hidden}
    >
      {control}
    </Field>
  );
});

InputRating.displayName = "InputRating";

export default InputRating;
