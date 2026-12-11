/**
 * Page container:
 *
 *   <PageCard>
 *     <PageCardHeader title="Members" subtitle="..." actions={<Button />} />
 *     <PageCardBody>anything — DataTable, inputs, sections</PageCardBody>
 *     <PageCardFooter left={<Button />} right={<Button />} />
 *   </PageCard>
 *
 * The shorthand form (<PageCard title actions footer>) is also supported.
 */

export function PageCardHeader({ title, subtitle, actions, children, className = '' }) {
  if (!title && !actions && !children) return null;

  return (
    <header className={`page-card-header ${className}`.trim()}>
      <div className="page-card-heading">
        {title && <h2>{title}</h2>}
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="page-card-actions">{actions}</div>}
    </header>
  );
}

export function PageCardBody({ children, className = '' }) {
  return (
    <div className={`page-card-body page-card-body-content ${className}`.trim()}>
      {children}
    </div>
  );
}

export function PageCardFooter({ left, right, children, className = '' }) {
  if (!left && !right && !children) return null;

  return (
    <footer className={`page-card-footer ${className}`.trim()}>
      <div className="page-card-footer-left">{left ?? children}</div>
      {right && <div className="page-card-footer-right">{right}</div>}
    </footer>
  );
}

export default function PageCard({
  title,
  subtitle,
  actions,
  footer,
  children,
  className = '',
}) {
  return (
    <section className={`page-card ${className}`.trim()}>
      <PageCardHeader title={title} subtitle={subtitle} actions={actions} />
      {children}
      <PageCardFooter>{footer}</PageCardFooter>
    </section>
  );
}
