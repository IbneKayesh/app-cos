import { compactNumber } from '@/components/chartUtils.js';
import { IconArrowUp, IconArrowDown } from '@/icons/index.jsx';

/**
 * Small summary card for a dashboard.
 *
 *   <StatCard label="Members" value={1240} icon={<IconUser />} change={4.2} />
 *
 * `change` is a percent. A positive number shows green with an up arrow, a
 * negative number shows red with a down arrow. Leave it out to hide the trend.
 * `tone` sets the icon color: primary, info, success, warning, danger or help.
 */
export default function StatCard({
  label,
  value,
  icon,
  change,
  tone = 'primary',
  hint,
  formatValue = compactNumber,
  className = '',
}) {
  const hasChange = typeof change === 'number' && Number.isFinite(change);
  const up = hasChange && change >= 0;

  return (
    <div className={`metric-card ${className}`.trim()}>
      {icon && <span className={`metric-icon ${tone}`}>{icon}</span>}

      <div className="metric-body">
        <small className="metric-label">{label}</small>
        <strong className="metric-value">
          {typeof value === 'number' ? formatValue(value) : value}
        </strong>

        {(hasChange || hint) && (
          <span className="metric-foot">
            {hasChange && (
              <em className={up ? 'metric-change is-up' : 'metric-change is-down'}>
                {up ? <IconArrowUp size={12} /> : <IconArrowDown size={12} />}
                {Math.abs(change)}%
              </em>
            )}
            {hint && <small className="metric-hint">{hint}</small>}
          </span>
        )}
      </div>
    </div>
  );
}
