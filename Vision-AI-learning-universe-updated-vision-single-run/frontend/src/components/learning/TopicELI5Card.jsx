import { Sparkles, Lightbulb, Compass, HelpCircle } from 'lucide-react';
import './TopicELI5Card.css';

/**
 * TopicELI5Card
 * Provides a clear, friendly, analogy-driven introduction before the learner encounters formulas.
 */
export default function TopicELI5Card({
  title,
  eli5,
  coreIntuition,
  analogy,
  whyItExists,
  problemSolved,
}) {
  return (
    <section className="topic-eli5-card" aria-label={`Core Intuition for ${title}`}>
      <div className="topic-eli5-card__head">
        <div className="topic-eli5-card__icon-box">
          <Lightbulb size={20} className="text-yellow" />
        </div>
        <div>
          <span className="topic-eli5-card__kicker">Core Intuition &amp; Plain English</span>
          <h2 className="topic-eli5-card__title">Understand The Big Picture First</h2>
        </div>
      </div>

      <div className="topic-eli5-card__content">
        {/* Main ELI5 Intuition text */}
        <p className="topic-eli5-card__lead">
          {eli5 ||
            `Think of ${title} as an essential mechanism that bridges raw data and intelligent pattern extraction. Before getting into equations, understand the core intuition.`}
        </p>

        {/* Structured 3-block Intuition Breakdown */}
        <div className="topic-eli5-card__grid">
          {/* Why does it exist? */}
          <div className="eli5-grid-item">
            <div className="eli5-grid-item__head">
              <Compass size={15} className="text-cyan" />
              <span>Why Does It Exist?</span>
            </div>
            <p className="eli5-grid-item__text">
              {whyItExists ||
                `It exists to quantify patterns systematically, moving from guesswork to rigorous empirical models.`}
            </p>
          </div>

          {/* What problem does it solve? */}
          <div className="eli5-grid-item">
            <div className="eli5-grid-item__head">
              <HelpCircle size={15} className="text-electric" />
              <span>What Problem Does It Solve?</span>
            </div>
            <p className="eli5-grid-item__text">
              {problemSolved ||
                `It minimizes uncertainty and residual error when making decisions from noisy, complex observations.`}
            </p>
          </div>

          {/* Real-World Analogy */}
          <div className="eli5-grid-item eli5-grid-item--analogy">
            <div className="eli5-grid-item__head">
              <Sparkles size={15} className="text-yellow" />
              <span>Real-World Analogy</span>
            </div>
            <p className="eli5-grid-item__text">
              {analogy ||
                `Like adjusting telescope lenses: tweaking parameters until the blurred celestial object snaps into sharp focus.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
