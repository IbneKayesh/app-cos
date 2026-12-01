import cx from "../lib/cx";

/**
 * SegmentedControl — compact group of mutually exclusive buttons, for view or
 * period switches (list/grid, day/week/month). Unlike `TabPage` it has no
 * panels and looks like a pill group, so it sits inside toolbars.
 *
 *   <SegmentedControl
 *     value={view}
 *     onChange={setView}
 *     options={[
 *       { label: "List", value: "list", icon: <IconMenu /> },
 *       { label: "Grid", value: "grid" },
 *     ]}
 *   />
 *
 * Options may be strings or objects. `onChange` receives the chosen value first,
 * then a `{ option }` descriptor. Props: options, value, onChange, optionLabel,
 * optionValue, size (sm|md|lg), fullWidth, disabled, hidden, className.
 */
const SegmentedControl = ({
  options = [],
  value = "",
  onChange = null,
  optionLabel = "label",
  optionValue = "value",
  size = "md",
  fullWidth = false,
  disabled = false,
  hidden = false,
  className = null,
  ...rest
}) => {
  const select = (optValue, optDisabled, option) => {
    if (disabled || optDisabled) return;
    onChange?.(optValue, { option });
  };

  return (
    <div
      role="radiogroup"
      className={cx(
        "segmented",
        size !== "md" && `segmented-${size}`,
        fullWidth && "is-full",
        disabled && "is-disabled",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {options.map((option, index) => {
        const isObject = option !== null && typeof option === "object";
        const optValue = isObject ? option[optionValue] : option;
        const optLabel = isObject ? option[optionLabel] : String(option);
        const optIcon = isObject ? option.icon : null;
        const optDisabled = disabled || Boolean(isObject && option.disabled);
        const selected = optValue === value;

        return (
          <button
            key={String(optValue ?? index)}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={optDisabled}
            className={cx("segmented-item", selected && "is-selected")}
            onClick={() => select(optValue, optDisabled, option)}
          >
            {optIcon && <span className="segmented-icon">{optIcon}</span>}
            <span className="segmented-label">{optLabel}</span>
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedControl;
