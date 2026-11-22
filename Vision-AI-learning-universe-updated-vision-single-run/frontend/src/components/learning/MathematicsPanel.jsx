import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, ArrowRight, BookOpen, Sigma, Hash, Variable } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import KatexFormula from '../common/KatexFormula';
import './MathematicsPanel.css';

export default function MathematicsPanel({
  formulas = [],
  mathExplanation = '',
  mathWalkthrough = {},
  mathTopicId,
  topicTitle,
}) {
  const navigate = useNavigate();

  const hasFormulas = formulas && formulas.length > 0;
  const variables = mathWalkthrough?.variables || [];
  const steps = mathWalkthrough?.stepByStep || [];
  const reqConcepts = mathWalkthrough?.requiredConcepts || [];

  return (
    <section className="mathematics-panel-section" id="mathematics">
      <div className="math-panel__head">
        <div className="math-panel__kicker-wrap">
          <Calculator size={18} className="math-panel__kicker-icon" />
          <span className="math-panel__kicker">Formal Derivation</span>
        </div>
        <h2 className="math-panel__title">Mathematical Foundation</h2>
        <p className="math-panel__desc">
          Mathematical formulations, parameter definitions, and step-by-step numerical calculations underpinning {topicTitle}.
        </p>
      </div>

      <div className="math-panel__content-grid">
        {/* Core Formulas & Theoretical Explanation */}
        <Card hoverable={false} className="math-card math-card--equations">
          <div className="math-card__header">
            <Sigma size={18} className="math-card__header-icon" />
            <h3 className="math-card__title">Governing Equations</h3>
          </div>

          {hasFormulas ? (
            <div className="math-card__formula-list">
              {formulas.map((formula, idx) => (
                <div key={idx} className="math-formula-box">
                  <div className="math-formula-badge">Formula {idx + 1}</div>
                  <div className="math-formula-render">
                    <KatexFormula formula={formula} block={true} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="math-card__muted">
              Conceptual formulation utilizes empirical observation sets and discrete logic gates.
            </p>
          )}

          {mathExplanation && (
            <div className="math-card__explanation-block">
              <span className="math-card__explanation-label">Mathematical Rationale:</span>
              <p className="math-card__explanation-text">{mathExplanation}</p>
            </div>
          )}

          {/* Explore Required Mathematics CTA */}
          <div className="math-card__explore-cta">
            <Button
              icon={Calculator}
              onClick={() => {
                const target = mathTopicId ? `/mathematics?topic=${mathTopicId}` : '/mathematics';
                navigate(target);
              }}
              className="btn--sky"
            >
              Explore Required Mathematics
              <ArrowRight size={14} />
            </Button>
            <span className="math-explore-hint">
              Launch interactive calculus, linear algebra, and probability studio.
            </span>
          </div>
        </Card>

        {/* Variables Table */}
        {variables.length > 0 && (
          <Card hoverable={false} className="math-card math-card--variables">
            <div className="math-card__header">
              <Variable size={18} className="math-card__header-icon" />
              <h3 className="math-card__title">Variable Definitions</h3>
            </div>

            <div className="math-variables-table-wrap">
              <table className="math-variables-table">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Name</th>
                    <th>Interpretation</th>
                    <th>Unit / Type</th>
                  </tr>
                </thead>
                <tbody>
                  {variables.map((v, idx) => (
                    <tr key={idx}>
                      <td className="math-var-symbol">
                        <code>{v.symbol}</code>
                      </td>
                      <td className="math-var-name">{v.name}</td>
                      <td className="math-var-meaning">{v.meaning}</td>
                      <td className="math-var-unit">{v.unit || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Step-by-Step Numerical Example */}
        {steps.length > 0 && (
          <Card hoverable={false} className="math-card math-card--steps">
            <div className="math-card__header">
              <Hash size={18} className="math-card__header-icon" />
              <h3 className="math-card__title">Step-by-Step Numerical Calculation</h3>
            </div>

            <div className="math-steps-timeline">
              {steps.map((st, idx) => (
                <div key={idx} className="math-step-item">
                  <div className="math-step-indicator">
                    <span>{st.step || idx + 1}</span>
                  </div>
                  <div className="math-step-body">
                    <h4 className="math-step-title">{st.title}</h4>
                    <p className="math-step-detail">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Required Mathematical Concepts Pills */}
        {reqConcepts.length > 0 && (
          <div className="math-prereqs-box">
            <span className="math-prereqs-label">Required Mathematical Prerequisites:</span>
            <div className="math-prereqs-pills">
              {reqConcepts.map((item, idx) => (
                <span key={idx} className="math-prereq-pill">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
