import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Sigma, Activity, Sparkles } from 'lucide-react';
import './DualEquationBar.css';

/**
 * DualEquationBar
 * Displays the textbook Base Equation alongside the dynamically updating Live Equation
 * with currently substituted parameters.
 */
export default function DualEquationBar({
  defaultEquation = '\\hat{y} = m \\cdot x + b',
  liveEquation = '\\hat{y} = 0.85 \\cdot x + 0.35',
  defaultLabel = 'Standard Theoretical Formula',
  liveLabel = 'Live Parameter Model',
  note = '',
  className = '',
}) {
  const renderedDefault = useMemo(() => {
    if (!defaultEquation) return '';
    try {
      return katex.renderToString(defaultEquation, {
        throwOnError: false,
        displayMode: true,
      });
    } catch {
      return defaultEquation;
    }
  }, [defaultEquation]);

  const renderedLive = useMemo(() => {
    if (!liveEquation) return '';
    try {
      return katex.renderToString(liveEquation, {
        throwOnError: false,
        displayMode: true,
      });
    } catch {
      return liveEquation;
    }
  }, [liveEquation]);

  return (
    <div className={`dual-equation-bar ${className}`}>
      <div className="dual-eq-header">
        <div className="dual-eq-header__title">
          <Sigma size={15} className="text-cyan" />
          <span>Dual Equation Formulation</span>
        </div>
        <div className="dual-eq-live-indicator">
          <span className="live-dot" />
          <span className="live-text">Real-Time Substitution</span>
        </div>
      </div>

      <div className="dual-eq-cards-grid">
        {/* 1. Base Default Equation */}
        <div className="dual-eq-card dual-eq-card--default">
          <div className="eq-card-badge">
            <span className="badge-bullet badge-bullet--cyan" />
            <span>{defaultLabel}</span>
          </div>
          <div
            className="eq-card-math-box"
            dangerouslySetInnerHTML={{ __html: renderedDefault }}
          />
        </div>

        {/* 2. Live Dynamic Equation */}
        <div className="dual-eq-card dual-eq-card--live">
          <div className="eq-card-badge">
            <span className="badge-bullet badge-bullet--emerald" />
            <span>{liveLabel}</span>
          </div>
          <div
            className="eq-card-math-box eq-card-math-box--live"
            dangerouslySetInnerHTML={{ __html: renderedLive }}
          />
        </div>
      </div>

      {note && (
        <div className="dual-eq-note">
          <Sparkles size={12} className="text-yellow" />
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}
