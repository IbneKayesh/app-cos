/**
 * 12-column form layout.
 *
 *   <FormGrid>
 *     <FormColumn span={4}>...</FormColumn>
 *   </FormGrid>
 *
 * Columns without a span use the grid's default (6 columns).
 */
export default function FormGrid({ children, className = '' }) {
  return <div className={`form-grid ${className}`.trim()}>{children}</div>;
}

export function FormColumn({ span, children, className = '' }) {
  const width = Math.min(12, Math.max(1, Number(span) || 6));
  return <div className={`col-span-${width} ${className}`.trim()}>{children}</div>;
}
