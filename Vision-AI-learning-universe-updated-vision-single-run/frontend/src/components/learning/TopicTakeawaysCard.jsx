import { CheckCircle2, Bookmark } from 'lucide-react';
import './TopicTakeawaysCard.css';

/**
 * TopicTakeawaysCard
 * 3-5 concise bullet points highlighting the core mechanism, formulas, and practical significance.
 */
export default function TopicTakeawaysCard({ title, takeaways = [] }) {
  const defaultPoints = [
    `Foundational mechanism: Dissects complex patterns into deterministic, optimized mathematical operations.`,
    `Governing objective: Minimizes prediction residue or maximizes likelihood across high-dimensional feature dimensions.`,
    `Computational tradeoff: Balances inductive bias with variance to safeguard against overfitting.`,
    `Practical significance: Empirically proven building block deployed in production machine intelligence pipelines.`,
  ];

  const points = takeaways && takeaways.length > 0 ? takeaways : defaultPoints;

  return (
    <section className="topic-takeaways-card" aria-label={`Key Takeaways for ${title}`}>
      <div className="topic-takeaways-card__head">
        <div className="topic-takeaways-card__icon-box">
          <Bookmark size={18} className="text-electric" />
        </div>
        <div>
          <span className="topic-takeaways-card__kicker">Quick Revision • TL;DR</span>
          <h3 className="topic-takeaways-card__title">Essential Takeaways</h3>
        </div>
      </div>

      <ul className="topic-takeaways-list">
        {points.map((pt, idx) => (
          <li key={idx} className="topic-takeaways-item">
            <CheckCircle2 size={16} className="text-cyan topic-takeaway-check" />
            <span className="topic-takeaways-text">{pt}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
