/**
 * Range slider.
 *
 *   <InputSlider label="Rate" min={0} max={100} value={rate} onChange={...} />
 *
 * Shows the current value on the right of the label unless `showValue` is false.
 */
export default function InputSlider({
  label,
  value = '',
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
  showValue = true,
  disabled = false,
  required = false,
  error = '',
  wide = false,
  className = '',
  onChange,
  ...props
}) {
  return (
    <label
      className={`field slider-field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      {label && (
        <span className="slider-head">
          <span>
            {label}
            {required && <em className="required">*</em>}
          </span>
          {showValue && (
            <strong className="slider-value">
              {value}
              {suffix}
            </strong>
          )}
        </span>
      )}

      <input
        type="range"
        className={`slider-input ${error ? 'input-error' : ''}`.trim()}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        onChange={onChange}
        {...props}
      />

      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
