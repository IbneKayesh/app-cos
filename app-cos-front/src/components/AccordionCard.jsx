import {
  Children,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import cx from "../lib/cx";
import { IconChevronDown } from "../icons";

const AccordionCardContext = createContext(null);

/**
 * AccordionCard — stacked, collapsible sections.
 *
 *   <AccordionCard
 *     defaultActiveKeys={["details"]}
 *     multipleExpand          // any number of sections open at once
 *     cardBodyCount={2}
 *   >
 *     <AccordionCardBody id="details" title="Details" subtitle="2 of 4">
 *       ...anything...
 *     </AccordionCardBody>
 *     <AccordionCardBody id="terms" title="Terms" badge="3" disabled>
 *       ...
 *     </AccordionCardBody>
 *   </AccordionCard>
 *
 * Props: defaultActiveKeys, multipleExpand, cardBodyCount, className, hidden,
 * children.
 *
 * - `defaultActiveKeys` is only read on mount; later changes are ignored (use
 *   a `key` to remount when the initial state must follow a prop).
 * - `multipleExpand` (default false) allows more than one open body; with false
 *   opening a body closes the others.
 * - `cardBodyCount` is an optional declared number of bodies. It is only used
 *   for the `data-body-count` attribute; the component works it out from the
 *   children when omitted.
 */
const AccordionCard = ({
  defaultActiveKeys = [],
  multipleExpand = false,
  cardBodyCount = null,
  className = null,
  hidden = false,
  children,
}) => {
  const [openKeys, setOpenKeys] = useState(() => [...defaultActiveKeys]);

  const toggle = useCallback(
    (id) =>
      setOpenKeys((current) => {
        const isOpen = current.includes(id);

        if (multipleExpand) {
          return isOpen
            ? current.filter((key) => key !== id)
            : [...current, id];
        }

        return isOpen ? [] : [id];
      }),
    [multipleExpand],
  );

  const detectedCount = Children.toArray(children).filter(
    (child) => child?.type === AccordionCardBody,
  ).length;

  const contextValue = useMemo(
    () => ({ openKeys, toggle }),
    [openKeys, toggle],
  );

  return (
    <AccordionCardContext.Provider value={contextValue}>
      <div
        className={cx("accordion", className, hidden && "d-none")}
        data-body-count={cardBodyCount ?? detectedCount}
      >
        {children}
      </div>
    </AccordionCardContext.Provider>
  );
};

/**
 * AccordionCardBody — one section of an AccordionCard.
 *
 * Props: id (required), title, subtitle, badge, disabled, onExpand, className,
 * hidden, children.
 *
 * `onExpand(nextOpen, id)` fires after a click, with the state the section is
 * moving to (`true` when it opens, `false` when it closes).
 *
 * Children stay mounted while collapsed, so a section remembers its state
 * (scroll position, form input) when reopened. Use `onExpand` to fetch data the
 * first time a section opens.
 */
export const AccordionCardBody = ({
  id,
  title = null,
  subtitle = null,
  badge = null,
  disabled = false,
  onExpand = null,
  className = null,
  hidden = false,
  children,
}) => {
  const accordion = useContext(AccordionCardContext);

  if (!accordion) {
    throw new Error(
      "AccordionCardBody must be rendered inside an AccordionCard.",
    );
  }

  const { openKeys, toggle } = accordion;
  const isOpen = openKeys.includes(id);
  const triggerId = `accordion-trigger-${id}`;
  const panelId = `accordion-panel-${id}`;
  const hasBadge = badge !== null && badge !== undefined && badge !== "";

  const handleToggle = () => {
    toggle(id);
    onExpand?.(!isOpen, id);
  };

  return (
    <div
      className={cx(
        "accordion-item",
        isOpen && "is-open",
        disabled && "is-disabled",
        className,
        hidden && "d-none",
      )}
    >
      <h3 className="accordion-heading">
        <button
          id={triggerId}
          type="button"
          className="accordion-trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          disabled={disabled}
          onClick={handleToggle}
        >
          <span className="accordion-heading-text">
            <span className="accordion-title">{title}</span>
            {subtitle && (
              <span className="accordion-subtitle">{subtitle}</span>
            )}
          </span>
          {hasBadge && <span className="accordion-badge">{badge}</span>}
          <span className="accordion-caret" aria-hidden="true">
            <IconChevronDown size={12} />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        className="accordion-panel"
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="accordion-panel-inner">{children}</div>
      </div>
    </div>
  );
};

export default AccordionCard;
