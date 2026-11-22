import './LabMetricsStrip.css';

/**
 * LabMetricsStrip
 * Standardized scientific metrics display.
 * Renders real calculated numbers (MSE, Accuracy, R², Loss, WCSS, etc.) with formula notations.
 */
export default function LabMetricsStrip({ metrics = [] }) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div className="lab-metrics-strip" role="region" aria-label="Computed Metrics">
      {metrics.map((item, idx) => (
        <div key={idx} className="metric-pill-card">
          <div className="metric-pill-header">
            <span className="metric-pill-label">{item.label}</span>
            {item.symbol && <span className="metric-pill-symbol">{item.symbol}</span>}
          </div>
          <div className="metric-pill-value" style={{ color: item.color || '#38BDF8' }}>
            {item.value !== null && item.value !== undefined ? String(item.value) : '—'}
          </div>
          {item.sub && <span className="metric-pill-sub">{item.sub}</span>}
        </div>
      ))}
    </div>
  );
}
