import { formatNumber } from '@/components/chartUtils.js';

/**
 * Single progress bar with a label and a value on the right.
 *
 *   <ProgressBar label="Loan recovery" value={78} />
 *
 * `value` is out of `max` (100 by default). `tone` sets the color:
 * primary, info, success, warning, danger or help.
 */
export default function ProgressBar({
  label,
  value = 0,
  max = 100,
  tone = 'primary',
  showValue = true,
  formatValue = (number) => `${Math.round(number)}%`,
  className = '',
}) {
  const percent = max ? Math.min(Math.max((Number(value) / max) * 100, 0), 100) : 0;

  return (
    <div className={`progress ${className}`.trim()}>
      {(label || showValue) && (
        <div className="progress-head">
          {label && <span>{label}</span>}
          {showValue && <strong>{formatValue(value)}</strong>}
        </div>
      )}
      <div className="progress-track">
        <div className={`progress-fill ${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
