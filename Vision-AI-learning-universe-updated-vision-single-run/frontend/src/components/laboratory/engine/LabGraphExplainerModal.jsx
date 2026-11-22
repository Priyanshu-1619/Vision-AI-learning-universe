import { useState } from 'react';
import { HelpCircle, X, Compass, Layers, Info, CheckCircle2, Languages } from 'lucide-react';
import { getGraphExplanation } from './graphExplanationData';
import './LabGraphExplainerModal.css';

/**
 * LabGraphExplainerModal
 * Comprehensive, beginner-friendly explainer modal for any laboratory graph.
 * Covers:
 * - Graph Purpose (what problem it solves)
 * - X-Axis, Y-Axis, and Z-Axis (3D) explanation
 * - Visual elements breakdown (dots, lines, residuals, centroids, intercepts)
 * - English / Hinglish toggle
 */
export default function LabGraphExplainerModal({
  isOpen,
  onClose,
  labId,
  title,
}) {
  const [lang, setLang] = useState('en'); // 'en' | 'hi'

  if (!isOpen) return null;

  const exp = getGraphExplanation(labId, title);

  return (
    <div className="lab-explainer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="lab-explainer-modal" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="lab-explainer-header">
          <div className="lab-explainer-header__left">
            <div className="explainer-icon-badge">
              <Compass size={18} className="text-cyan" />
            </div>
            <div>
              <span className="explainer-kicker">Beginner-Friendly Graph Guide</span>
              <h2 className="explainer-title">{exp.title || title || 'Graph Overview'}</h2>
            </div>
          </div>

          <div className="lab-explainer-header__right">
            {/* Language Toggle */}
            <div className="explainer-lang-pills">
              <button
                type="button"
                className={`lang-pill ${lang === 'en' ? 'lang-pill--active' : ''}`}
                onClick={() => setLang('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`lang-pill ${lang === 'hi' ? 'lang-pill--active' : ''}`}
                onClick={() => setLang('hi')}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              className="btn-explainer-close"
              onClick={onClose}
              aria-label="Close explainer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="lab-explainer-body">
          {/* Section 1: Purpose */}
          <div className="explainer-card explainer-card--purpose">
            <div className="explainer-card__head">
              <Info size={16} className="text-cyan" />
              <h3>{lang === 'hi' ? 'Yeh Graph Kya Kaam Karta Hai? (Purpose)' : 'What Purpose Does This Graph Serve?'}</h3>
            </div>
            <p className="explainer-card__text">
              {lang === 'hi' && labId === 'linear-regression'
                ? 'Yeh graph do continuous variables ke beech ka linear relationship dhoondhta hai. Best-fit line (y = mx + b) residuals (vertical distances) ke square ka sum minimum karti hai.'
                : exp.purpose}
            </p>
          </div>

          {/* Section 2: Axes Breakdown */}
          <div className="explainer-axes-grid">
            {exp.xAxis && (
              <div className="explainer-axis-box explainer-axis-box--x">
                <div className="axis-badge text-cyan">X-Axis (Horizontal)</div>
                <h4 className="axis-heading">{exp.xAxis.name}</h4>
                <p className="axis-desc">{exp.xAxis.meaning}</p>
                {exp.xAxis.range && <span className="axis-sub">Range: {exp.xAxis.range}</span>}
              </div>
            )}

            {exp.yAxis && (
              <div className="explainer-axis-box explainer-axis-box--y">
                <div className="axis-badge text-green">Y-Axis (Vertical)</div>
                <h4 className="axis-heading">{exp.yAxis.name}</h4>
                <p className="axis-desc">{exp.yAxis.meaning}</p>
              </div>
            )}

            {exp.zAxis && (
              <div className="explainer-axis-box explainer-axis-box--z">
                <div className="axis-badge text-amber">Z-Axis (3D Depth)</div>
                <h4 className="axis-heading">{exp.zAxis.name}</h4>
                <p className="axis-desc">{exp.zAxis.meaning}</p>
              </div>
            )}
          </div>

          {/* Section 3: Visual Elements */}
          {exp.visualElements && exp.visualElements.length > 0 && (
            <div className="explainer-elements-section">
              <div className="explainer-section-head">
                <Layers size={16} className="text-yellow" />
                <h3>{lang === 'hi' ? 'Visual Elements Ka Matlab (Dots, Lines, Curves)' : 'Visual Elements Meaning (What You See)'}</h3>
              </div>

              <div className="explainer-elements-list">
                {exp.visualElements.map((el, idx) => (
                  <div key={idx} className="element-row">
                    <div className="element-badge">
                      <span className="element-dot" />
                      <span className="element-name">{el.name}</span>
                    </div>
                    <div className="element-desc">{el.meaning}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Beginner Tip */}
          <div className="explainer-tip-banner">
            <span className="tip-star">💡</span>
            <div className="tip-content">
              <strong>{lang === 'hi' ? 'Student Tip:' : 'Beginner Tip:'}</strong>{' '}
              {lang === 'hi'
                ? 'Kisi bhi parameter ko samajhne ke liye uske slider ko double-tap karein ya daba kar rakhein (long-press) — detail popup khul jayega!'
                : 'Double-click or press-and-hold (long-press for ~500ms) on any variable slider or label on this page to open its interactive explanation popup!'}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="lab-explainer-footer">
          <button type="button" className="btn-explainer-dismiss" onClick={onClose}>
            <span>Got It, Back to Experiment</span>
            <CheckCircle2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
