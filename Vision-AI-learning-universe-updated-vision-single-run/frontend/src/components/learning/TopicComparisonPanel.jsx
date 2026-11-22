import { GitCompare, Check, X as XIcon, HelpCircle, ArrowRight } from 'lucide-react';
import './TopicComparisonPanel.css';

/**
 * TopicComparisonPanel
 * Provides side-by-side comparison tables against related concepts
 * (e.g. CNN vs RNN, Linear vs Logistic, K-Means vs KNN, Variance vs Std Dev).
 */
export default function TopicComparisonPanel({
  title,
  comparisons = null,
}) {
  // Built-in curated comparisons for AI learning universe topics
  const defaultComparisons = {
    titleA: title,
    titleB: 'Alternative Algorithm / Metric',
    mainDifferences: [
      {
        feature: 'Model Objective',
        itemA: 'Continuous numerical regression or parametric boundary estimation',
        itemB: 'Discrete label classification or non-parametric cluster assignment',
      },
      {
        feature: 'Optimization Technique',
        itemA: 'Gradient Descent or Analytical OLS Normal Equation inversion',
        itemB: 'Expectation-Maximization, maximum-margin separation, or entropy splitting',
      },
      {
        feature: 'Computational Complexity',
        itemA: 'Scales linearly O(N·D) with mini-batch sample updates',
        itemB: 'O(N²) pairwise distance computations or deep recursive tree traversals',
      },
    ],
    similarities: [
      'Both aim to discover empirical patterns from multidimensional input feature distributions.',
      'Both require rigorous feature scaling and cross-validation to diagnose high variance.',
      'Both execute 100% locally in our AI Laboratory without cloud dependencies.',
    ],
    whenToUse: {
      useA: `Choose ${title} when interpretability, continuous gradient optimization, or linear relationships dominate.`,
      useB: `Choose the alternative when non-linear boundaries, discrete clustering, or non-parametric patterns emerge.`,
    },
  };

  const comp = comparisons || defaultComparisons;

  return (
    <div className="topic-comparison" aria-label={`Comparison for ${title}`}>
      <div className="topic-comparison__header">
        <div className="topic-comparison__icon">
          <GitCompare size={18} className="text-yellow" />
        </div>
        <div>
          <span className="topic-comparison__kicker">Compare &amp; Contrast</span>
          <h3 className="topic-comparison__title">
            {comp.titleA} <span className="text-muted">vs.</span> {comp.titleB}
          </h3>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="comparison-table-wrap">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>{comp.titleA}</th>
              <th>{comp.titleB}</th>
            </tr>
          </thead>
          <tbody>
            {comp.mainDifferences.map((diff, idx) => (
              <tr key={idx}>
                <td className="comp-dim">{diff.feature}</td>
                <td className="comp-val-a">{diff.itemA}</td>
                <td className="comp-val-b">{diff.itemB}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* When to use which */}
      <div className="comparison-when-grid">
        <div className="when-card when-card--a">
          <div className="when-card__head">
            <Check size={16} className="text-cyan" />
            <span>When to use {comp.titleA}</span>
          </div>
          <p className="when-card__text">{comp.whenToUse.useA}</p>
        </div>

        <div className="when-card when-card--b">
          <div className="when-card__head">
            <Check size={16} className="text-electric" />
            <span>When to use {comp.titleB}</span>
          </div>
          <p className="when-card__text">{comp.whenToUse.useB}</p>
        </div>
      </div>
    </div>
  );
}
