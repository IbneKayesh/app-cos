import { Fragment } from "react";
import cx from "../lib/cx";
import { IconChevronRight } from "../icons";

/**
 * PageCard — titled section container used to compose pages.
 *
 *   <PageCard
 *     title="Purchase requests"
 *     subtitle="July 2026"
 *     actions={<><Button label="Export" outlined /><Button label="New" icon={<IconPlus />} /></>}
 *     footer={<Button label="Save" />}
 *   >
 *     ...body...
 *   </PageCard>
 *
 * `actions` always sits at the top-right of the card header. For a custom
 * layout compose the parts yourself (they share the same classes):
 *
 *   <PageCard>
 *     <PageCardHeader>
 *       <PageCardTitle title="Supplier" subtitle="Step 1 of 3" />
 *       <PageCardActions><Button label="Refresh" /></PageCardActions>
 *     </PageCardHeader>
 *     <PageCardBody><PageSection title="General">...</PageSection></PageCardBody>
 *   </PageCard>
 *
 * A section title can also be a trail — pass an array and the labels are joined
 * with chevrons (the last one is the section you are in):
 *
 *   <PageSection title={["General", "Data Entry"]}>...</PageSection>
 *
 * The body is the card's scroll pane. It only scrolls once the card is capped
 * by its parent, e.g. a full-height page wrapper that gives the card
 * `height: 100%; min-height: 0` — then a long list or form scrolls under a
 * fixed header/footer instead of pushing them off screen.
 */

export const PageCardHeader = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("page-card-header", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

export const PageCardTitle = ({
  title = null,
  subtitle = null,
  titleStyle = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div
    className={cx("page-card-title-wrap", className, hidden && "d-none")}
    {...rest}
  >
    {title && (
      <h2 className="page-card-title" style={titleStyle}>
        {title}
      </h2>
    )}
    {subtitle && <p className="page-card-subtitle">{subtitle}</p>}
  </div>
);

export const PageCardActions = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("page-card-actions", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

export const PageCardBody = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("page-card-body", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

export const PageCardFooter = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("page-card-footer", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

/**
 * PageSection — titled divider that groups form fields inside a card, so long
 * data-entry screens stay scannable ("General / Address / Remarks").
 *
 * `title` is a single label or a trail of labels — `["General", "Data Entry"]`
 * renders as "General › Data Entry", so nested screens keep their path.
 *
 * `visible` takes the section out of the tree; `hidden` only takes it off the
 * screen (the `d-none` utility) — a section being shown and hidden keeps whatever
 * is inside it mounted.
 */
export const PageSection = ({
  title = null,
  actions = null,
  children,
  visible = true,
  hidden = false,
  className = null,
  ...rest
}) => {
  if (!visible) return null;
  // One heading, or a trail of them (blank entries are skipped).
  const labels = (Array.isArray(title) ? title : [title]).filter(
    (label) => label !== null && label !== undefined && label !== "",
  );

  return (
    <section className={cx("page-section", className, hidden && "d-none")} {...rest}>
      {(labels.length > 0 || actions) && (
        <div className="page-section-header">
          {labels.length > 0 && (
            <span className="page-section-title">
              {labels.map((label, index) => (
                <Fragment key={`${label}-${index}`}>
                  {index > 0 && <IconChevronRight size={12} />}
                  <span>{label}</span>
                </Fragment>
              ))}
            </span>
          )}
          <span className="page-section-line" aria-hidden="true" />
          {actions && <PageCardActions>{actions}</PageCardActions>}
        </div>
      )}
      {children}
    </section>
  );
};

/**
 * Props: title, subtitle, titleStyle, actions, footer, size (sm|md|lg),
 * bordered, padded, id, hidden, className.
 */
const PageCard = ({
  id = undefined,
  title = null,
  subtitle = null,
  titleStyle = null,
  actions = null,
  footer = null,
  size = "md",
  bordered = true,
  padded = true,
  hidden = false,
  className = null,
  children,
}) => {
  const hasHeader = Boolean(title || subtitle || actions);

  return (
    <section
      id={id}
      className={cx(
        "page-card",
        size !== "md" && `page-card-${size}`,
        bordered && "is-bordered",
        padded && "is-padded",
        className,
        hidden && "d-none",
      )}
    >
      {hasHeader && (
        <PageCardHeader>
          <PageCardTitle title={title} subtitle={subtitle} titleStyle={titleStyle} />
          {actions && <PageCardActions>{actions}</PageCardActions>}
        </PageCardHeader>
      )}

      <PageCardBody>{children}</PageCardBody>

      {footer && <PageCardFooter>{footer}</PageCardFooter>}
    </section>
  );
};

export default PageCard;
