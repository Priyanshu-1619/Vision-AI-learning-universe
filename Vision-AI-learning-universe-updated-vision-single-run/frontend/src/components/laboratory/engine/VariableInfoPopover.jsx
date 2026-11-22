import { useState, useRef, useCallback } from 'react';
import { Info, X, TrendingUp, TrendingDown, BookOpen, Sparkles } from 'lucide-react';
import { getVariableExplanation } from './variableExplanationData';
import './VariableInfoPopover.css';

/**
 * VariableInfoModal
 * Floating modal / popover detailing a graph variable:
 * - Non-technical definition
 * - Exact mathematical/geometric role
 * - Increase effect (↑)
 * - Decrease effect (↓)
 */
export function VariableInfoModal({
  isOpen,
  variableKey,
  label,
  onClose,
}) {
  if (!isOpen) return null;

  const info = getVariableExplanation(variableKey, label);
  if (!info) return null;

  return (
    <div className="var-info-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="var-info-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="var-info-header">
          <div className="var-info-header__left">
            <span className="var-info-category">{info.category || 'Hyperparameter'}</span>
            <div className="var-info-title-row">
              <h3 className="var-info-name">{info.name || label}</h3>
              {info.symbol && <span className="var-info-symbol">{info.symbol}</span>}
            </div>
          </div>
          <button
            type="button"
            className="btn-var-close"
            onClick={onClose}
            aria-label="Close variable info"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="var-info-body">
          {/* Definition */}
          <div className="var-info-section">
            <div className="var-section-label">
              <BookOpen size={13} className="text-cyan" />
              <span>What It Is</span>
            </div>
            <p className="var-section-text">{info.definition}</p>
          </div>

          {/* Role */}
          <div className="var-info-section">
            <div className="var-section-label">
              <Sparkles size={13} className="text-yellow" />
              <span>Role In This Graph &amp; Model</span>
            </div>
            <p className="var-section-text">{info.role}</p>
          </div>

          {/* Effects Grid */}
          <div className="var-effects-grid">
            <div className="var-effect-box var-effect-box--increase">
              <div className="effect-head text-green">
                <TrendingUp size={14} />
                <span>When You Increase (↑)</span>
              </div>
              <p className="effect-desc">{info.increaseEffect}</p>
            </div>

            <div className="var-effect-box var-effect-box--decrease">
              <div className="effect-head text-amber">
                <TrendingDown size={14} />
                <span>When You Decrease (↓)</span>
              </div>
              <p className="effect-desc">{info.decreaseEffect}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="var-info-footer">
          <span className="var-tip-hint">Tip: Double-click or hold any slider label to view this guide.</span>
          <button type="button" className="btn-var-done" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * VariableInfoWrapper
 * Wraps any variable control, chip, or label.
 * Supports:
 * - Double-click / double-tap
 * - Press-and-hold (long-press, ~500ms)
 * - Click on the info pill/icon
 */
export default function VariableInfoWrapper({
  variableKey,
  label,
  children,
  className = '',
  showInfoIcon = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timerRef = useRef(null);
  const isLongPressRef = useRef(false);

  const startPress = useCallback(() => {
    isLongPressRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      setIsOpen(true);
    }, 500);
  }, []);

  const endPress = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleDoubleClick = (e) => {
    e.preventDefault();
    setIsOpen(true);
  };

  return (
    <>
      <div
        className={`variable-interactive-wrapper ${className}`}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onTouchCancel={endPress}
        onDoubleClick={handleDoubleClick}
        title="Double-click or press-and-hold for variable explanation"
      >
        <div className="variable-interactive-content">{children}</div>
        {showInfoIcon && (
          <button
            type="button"
            className="btn-var-inline-info"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(true);
            }}
            title="Inspect variable role"
            aria-label={`Inspect ${label || variableKey}`}
          >
            <Info size={11} />
          </button>
        )}
      </div>

      <VariableInfoModal
        isOpen={isOpen}
        variableKey={variableKey}
        label={label}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
