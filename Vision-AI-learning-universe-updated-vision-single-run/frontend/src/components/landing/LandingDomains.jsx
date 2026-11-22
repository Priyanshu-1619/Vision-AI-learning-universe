import { useNavigate } from 'react-router-dom';
import { Database, Brain, Zap, ArrowRight, CheckCircle2, BookOpen, Target } from 'lucide-react';
import './LandingDomains.css';

const DOMAIN_CARDS = [
  {
    id: 'data-science',
    title: 'Data Science',
    icon: Database,
    accent: '#22D3EE', // Cyan
    glow: 'rgba(34, 211, 238, 0.15)',
    route: '/data-science',
    roadmapRoute: '/roadmaps/data-science',
    topicsCount: '152 Topics',
    tier: 'Foundations & Empirical Modeling',
    description:
      'Master the complete mathematical and computational foundations of data: exploratory analysis, probability distributions, matrix transformations, and feature engineering.',
    whatYouWillUnderstand:
      'How raw real-world data transforms into clean numerical vectors, probability densities, and actionable predictive insights without information leakage.',
    learningOutcomes: [
      'Derive statistical moments, variance, covariance, and standard error from first principles',
      'Build robust data imputation, normalization, and dimensional reduction (PCA) pipelines',
      'Analyze parametric and non-parametric distributions with hypothesis testing and p-values',
      'Detect multicollinearity, outliers, and dataset bias with rigorous diagnostic plots',
    ],
    cta: 'Explore Data Science',
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    icon: Brain,
    accent: '#38BDF8', // Bright Electric Blue
    glow: 'rgba(56, 189, 248, 0.15)',
    route: '/machine-learning',
    roadmapRoute: '/roadmaps/machine-learning',
    topicsCount: '85 Topics',
    tier: 'Supervised, Unsupervised & Ensembles',
    description:
      'Understand how algorithms learn patterns from empirical data. Dissect supervised regression and classification, clustering, hyperplanes, loss optimization, and decision boundaries.',
    whatYouWillUnderstand:
      'The exact mathematical machinery that updates weights to minimize loss functions, and how decision surfaces carve high-dimensional space into classes.',
    learningOutcomes: [
      'Train 13 live local models (OLS, Logistic, K-Means, KNN, SVM, Decision Trees, Naive Bayes)',
      'Optimize objective functions via analytical normal equations and iterative Gradient Descent',
      'Diagnose the bias-variance tradeoff, cross-validation metrics, and confusion matrices',
      'Execute 100% locally with pure NumPy and scikit-learn without any external API calls',
    ],
    cta: 'Explore Machine Learning',
  },
  {
    id: 'deep-learning',
    title: 'Deep Learning',
    icon: Zap,
    accent: '#818CF8', // Cosmic Indigo
    glow: 'rgba(129, 140, 248, 0.15)',
    route: '/deep-learning',
    roadmapRoute: '/roadmaps/deep-learning',
    topicsCount: '79 Topics',
    tier: 'Neural Architectures & Transformers',
    description:
      'Explore deep representation learning from single artificial neurons to multi-layer perceptrons, convolutional feature extractors, and self-attention transformers.',
    whatYouWillUnderstand:
      'How forward tensor propagation computes non-linear representations, and how reverse-mode backpropagation uses the multivariate chain rule to update synaptic weights.',
    learningOutcomes: [
      'Step through our 10-Stage Backpropagation visualizer with live synaptic weight edits',
      'Analyze activation dynamics: non-saturating ReLU, Sigmoid, Softmax, and vanishing gradients',
      'Convolve 2D spatial image filters with Sobel and edge kernels in the Neural Lab',
      'Inspect Transformer self-attention queries, keys, values, and multi-head projection tensors',
    ],
    cta: 'Explore Deep Learning',
  },
];

export default function LandingDomains() {
  const navigate = useNavigate();

  return (
    <section className="landing-domains" id="domains" aria-label="Learning Domains">
      <div className="landing-domains__container">
        {/* Section Header */}
        <div className="landing-domains__header">
          <span className="landing-domains__kicker">Curriculum Architecture</span>
          <h2 className="landing-domains__title">Three Independent Learning Domains</h2>
          <p className="landing-domains__desc">
            Explore three dedicated, self-contained educational domains. Each domain features structured roadmaps, mathematical walkthroughs, interactive visual labs, and hands-on coding sandboxes.
          </p>
        </div>

        {/* Three Separate Domain Cards Grid */}
        <div className="landing-domains__grid">
          {DOMAIN_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="landing-domain-card"
                style={{
                  '--domain-accent': card.accent,
                  '--domain-glow': card.glow,
                }}
              >
                {/* Header Cluster */}
                <div className="landing-domain-card__top">
                  <div className="landing-domain-card__icon-box">
                    <Icon size={24} style={{ color: card.accent }} />
                  </div>
                  <div className="landing-domain-card__meta">
                    <span className="landing-domain-card__badge">{card.topicsCount}</span>
                    <span className="landing-domain-card__tier">{card.tier}</span>
                  </div>
                </div>

                <h3 className="landing-domain-card__title">{card.title}</h3>
                <p className="landing-domain-card__desc">{card.description}</p>

                {/* What You Will Understand */}
                <div className="landing-domain-card__understanding">
                  <div className="landing-domain-card__subhead">
                    <BookOpen size={14} style={{ color: card.accent }} />
                    <span>What You Will Understand</span>
                  </div>
                  <p className="landing-domain-card__understanding-text">
                    {card.whatYouWillUnderstand}
                  </p>
                </div>

                {/* Important Learning Outcomes */}
                <div className="landing-domain-card__outcomes">
                  <div className="landing-domain-card__subhead">
                    <Target size={14} style={{ color: card.accent }} />
                    <span>Key Learning Outcomes</span>
                  </div>
                  <ul className="landing-domain-card__outcomes-list">
                    {card.learningOutcomes.map((outcome, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={14} className="outcome-check" style={{ color: card.accent }} />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action CTA */}
                <div className="landing-domain-card__footer">
                  <button
                    type="button"
                    className="landing-domain-card__btn"
                    onClick={() => navigate(card.route)}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="landing-domain-card__btn-subtle"
                    onClick={() => navigate(card.roadmapRoute)}
                  >
                    View Roadmap
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
