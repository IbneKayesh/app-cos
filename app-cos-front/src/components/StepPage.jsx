import cx from "../lib/cx";

/**
 * StepPage — wizard/stepper header with a content area for the active step.
 *
 *   <StepPage
 *     steps={[{ id: "po", title: "Purchase order" }, { id: "items", title: "Items" }]}
 *     activeIndex={step}
 *     onChange={setStep}
 *   >
 *     ...current step body...
 *   </StepPage>
 *
 * Props: steps, activeIndex, onChange, orientation (horizontal|vertical),
 * clickable, canNavigateTo(step, index) -> boolean, footer, hidden, className.
 */
const CheckMark = () => (
  <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
    <path
      d="M3 8.5l3.2 3.2L13 5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const StepPage = ({
  steps = [],
  activeIndex = 0,
  onChange = null,
  orientation = "horizontal",
  clickable = true,
  canNavigateTo = null,
  footer = null,
  hidden = false,
  className = null,
  children,
}) => {
  const lastIndex = steps.length - 1;

  return (
    <div
      className={cx(
        "stepper",
        `stepper-${orientation}`,
        className,
        hidden && "d-none",
      )}
    >
      <ol className="stepper-list">
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          const isComplete = index < activeIndex;
          const allowed = canNavigateTo ? canNavigateTo(step, index) : true;
          const isClickable = clickable && allowed && !isActive;

          return (
            <li
              key={step.id}
              className={cx(
                "stepper-item",
                isActive && "is-active",
                isComplete && "is-complete",
                !allowed && "is-locked",
              )}
              aria-current={isActive ? "step" : undefined}
            >
              <button
                type="button"
                className="stepper-trigger"
                disabled={!isClickable}
                onClick={() => isClickable && onChange?.(index, step)}
              >
                <span className="stepper-marker">
                  {isComplete ? <CheckMark /> : index + 1}
                </span>
                <span className="stepper-body">
                  <span className="stepper-title">{step.title}</span>
                  {step.description && (
                    <span className="stepper-description">{step.description}</span>
                  )}
                </span>
              </button>

              {index < lastIndex && (
                <span className="stepper-line" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>

      <div className="stepper-content">{children}</div>

      {footer && <div className="stepper-footer">{footer}</div>}
    </div>
  );
};

export default StepPage;
