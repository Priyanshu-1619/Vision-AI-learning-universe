import { AlertTriangle, Bug, Wrench, ShieldAlert } from 'lucide-react';
import './TopicMistakesPanel.css';

/**
 * TopicMistakesPanel
 * Highlights frequent conceptual pitfalls, mathematical misunderstandings, and debugging tips.
 */
export default function TopicMistakesPanel({
  title,
  mistakes = [],
}) {
  const defaultMistakes = [
    {
      type: 'Conceptual Pitfall',
      mistake: `Assuming correlation implies direct causality without controlling for confounding features.`,
      correction: `Always verify feature interactions, test for multicollinearity, and examine residual diagnostics.`,
    },
    {
      type: 'Mathematical Trap',
      mistake: `Ignoring feature magnitude scaling before calculating squared euclidean distances or gradient updates.`,
      correction: `Normalize features using StandardScaler (z-score) so one dominant dimension does not distort the loss surface.`,
    },
    {
      type: 'Implementation Bug',
      mistake: `Evaluating training accuracy on the same split used to fit weights, leading to severe unseen test degradation.`,
      correction: `Enforce stratified k-fold cross-validation or holdout evaluation sets with zero data leakage.`,
    },
    {
      type: 'Edge Case Alert',
      mistake: `Passing zero or infinite values to logarithm/inversion terms, creating NaN floating point crashes.`,
      correction: `Add a numerical epsilon clamp (e.g. 1e-12) to ensure stability during gradient updates.`,
    },
  ];

  const items = mistakes && mistakes.length > 0 ? mistakes : defaultMistakes;

  return (
    <div className="topic-mistakes" aria-label={`Common Mistakes for ${title}`}>
      <div className="topic-mistakes__head">
        <div className="topic-mistakes__icon">
          <AlertTriangle size={18} className="text-red" />
        </div>
        <div>
          <span className="topic-mistakes__kicker">Debugging &amp; Pitfalls</span>
          <h3 className="topic-mistakes__title">Common Mistakes &amp; Edge Cases</h3>
        </div>
      </div>

      <div className="topic-mistakes__grid">
        {items.map((item, idx) => (
          <div key={idx} className="mistake-card">
            <div className="mistake-card__header">
              <span className="mistake-badge">{item.type}</span>
            </div>

            <div className="mistake-row mistake-row--bad">
              <div className="mistake-row__label">
                <ShieldAlert size={14} className="text-red" />
                <span>Mistake:</span>
              </div>
              <p className="mistake-row__text">{item.mistake}</p>
            </div>

            <div className="mistake-row mistake-row--fix">
              <div className="mistake-row__label">
                <Wrench size={14} className="text-cyan" />
                <span>How to Fix:</span>
              </div>
              <p className="mistake-row__text">{item.correction}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
