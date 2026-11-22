import { Link } from 'react-router-dom';
import {
  FlaskConical,
  BarChart2,
  Cpu,
  Boxes,
  ArrowRight,
  Sparkles,
  Layers,
  Activity,
  CheckCircle2,
  Compass,
  ArrowLeft,
  Home,
} from 'lucide-react';
import './LabLandingView.css';

/**
 * LabLandingView
 * Cinematic Landing Page for Tools & AI Laboratory.
 * Follows the learning philosophy:
 * Understand → Visualize → Customize → Experiment → Break → Analyze → Learn
 * Isolates Data Science, Machine Learning, and Deep Learning into dedicated domains.
 */
export default function LabLandingView({
  onSelectDomain,
  progress = { ds: { completed: 0, total: 8 }, ml: { completed: 0, total: 10 }, dl: { completed: 0, total: 7 } },
}) {
  const domains = [
    {
      id: 'data-science',
      shortKey: 'ds',
      title: 'Data Science Laboratory',
      subtitle: 'Statistics, Probability, Regression & Mathematical Foundations',
      description:
        'Experiment with empirical distributions, observe how mean vs median diverge when outliers shift, explore Poisson and Normal curves, and visualize 3D MSE error bowls.',
      icon: BarChart2,
      accentColor: '#38BDF8',
      difficulty: 'Beginner to Intermediate',
      experiments: [
        'Statistics Playground (Mean, Median, Mode, Outlier Drag)',
        'Probability & Distribution Lab (Normal, Binomial, Poisson, CLT)',
        'Correlation & Matrix Heatmap (Pearson r, Collinearity)',
        'Polynomial & Regularization (Ridge vs Lasso, Underfitting)',
        'Mathematical Functions & Matrix Vector Spaces',
      ],
      defaultLab: 'statistics-playground',
      stats: progress['data-science'] || progress.ds || { completed: 0, total: 8 },
    },
    {
      id: 'machine-learning',
      shortKey: 'ml',
      title: 'Machine Learning Laboratory',
      subtitle: 'Supervised, Unsupervised & Reinforcement Learning Experiments',
      description:
        'Inspect live scikit-learn decision boundaries in real time, manipulate SVM margin support vectors, watch K-Means centroids migrate, and train Q-learning agents in a live Gridworld.',
      icon: Cpu,
      accentColor: '#2563EB',
      difficulty: 'Intermediate',
      experiments: [
        'Supervised Boundaries (Linear, Logistic, KNN, SVM, Decision Tree)',
        'Random Forest vs Single Tree Variance Reduction',
        'Unsupervised Clustering (K-Means Voronoi, DBSCAN Density)',
        'Dimensionality Reduction (PCA Scree Plot & 2D/3D Projection)',
        'Reinforcement Learning (Gridworld Q-Learning & Policy Heatmap)',
      ],
      defaultLab: 'linear-regression',
      stats: progress['machine-learning'] || progress.ml || { completed: 0, total: 10 },
    },
    {
      id: 'deep-learning',
      shortKey: 'dl',
      title: 'Deep Learning Laboratory',
      subtitle: 'Feedforward, Vision, Sequences, Transformers, GANs & GNNs',
      description:
        'Step through backpropagation derivatives layer-by-layer, slide 2D convolution kernels across image matrices, inspect multi-head attention heatmaps, and observe diffusion denoising.',
      icon: Boxes,
      accentColor: '#818CF8',
      difficulty: 'Advanced',
      experiments: [
        'Feedforward & Backprop Stepper (MLP Activation, Gradients)',
        'Computer Vision (Sliding Convolutions, Max Pooling, Feature Maps)',
        'Sequential Models (RNN, LSTM & GRU Gate Visualizer)',
        'Transformers & Attention (Q/K/V Dot-Product, Sentence Tokenizer)',
        'Generative Models (GAN Distributions, Diffusion Denoising)',
        'Graph Neural Networks (Message Passing, Neighbor Aggregation)',
      ],
      defaultLab: 'mlp-backprop',
      stats: progress['deep-learning'] || progress.dl || { completed: 0, total: 7 },
    },
  ];

  return (
    <div className="lab-landing-root fade-in">
      {/* Standalone Lab Top Navigation Bar */}
      <header className="lab-hub-topbar">
        <div className="lab-hub-topbar__inner">
          <div className="lab-hub-brand">
            <FlaskConical size={18} className="text-cyan" />
            <span className="lab-hub-brand-title">AI LEARNING UNIVERSE</span>
            <span className="lab-hub-brand-sep">|</span>
            <span className="lab-hub-brand-sub">Laboratory Hub</span>
          </div>

          <div className="lab-hub-top-actions">
            <Link to="/dashboard" className="btn-lab-hub-action">
              <Compass size={14} />
              <span>Study Workspace</span>
            </Link>
            <Link to="/" className="btn-lab-hub-action">
              <Home size={14} />
              <span>Main Portal</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Header Section */}
      <section className="lab-landing-hero">
        <div className="lab-landing-hero__content">
          <div className="lab-landing-badge">
            <FlaskConical size={14} className="text-cyan" />
            <span>Interactive Scientific Experimentation Studio</span>
          </div>

          <h1 className="lab-landing-title">
            Tools &amp; AI Laboratory
          </h1>

          <p className="lab-landing-tagline">
            Understand → Visualize → Customize → Experiment → Break → Analyze → Learn
          </p>

          <p className="lab-landing-description">
            A zero-cloud, 100% local scientific playground. Modify equations, drag outliers, inspect intermediate neural gradients, manipulate cluster centroids, and test algorithms from first principles without external API keys.
          </p>
        </div>
      </section>

      {/* Domain Selection Grid */}
      <section className="lab-domains-section">
        <div className="lab-domains-grid">
          {domains.map((dom) => {
            const Icon = dom.icon;
            const completedCount = dom.stats?.completed || 0;
            const totalCount = dom.stats?.total || dom.experiments.length;
            const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <div
                key={dom.id}
                className="lab-domain-card"
                style={{ '--accent-color': dom.accentColor }}
              >
                <div className="lab-domain-card__header">
                  <div className="lab-domain-icon-box">
                    <Icon size={24} style={{ color: dom.accentColor }} />
                  </div>
                  <span className="lab-domain-difficulty">{dom.difficulty}</span>
                </div>

                <h3 className="lab-domain-title">{dom.title}</h3>
                <h4 className="lab-domain-sub">{dom.subtitle}</h4>
                <p className="lab-domain-desc">{dom.description}</p>

                {/* Experiments list */}
                <div className="lab-domain-experiments">
                  <span className="experiments-heading">Featured Experiments:</span>
                  <ul className="experiments-list">
                    {dom.experiments.map((exp, idx) => (
                      <li key={idx} className="experiment-item">
                        <span className="experiment-dot" style={{ backgroundColor: dom.accentColor }} />
                        <span>{exp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Progress Bar */}
                <div className="lab-domain-progress-row">
                  <div className="progress-info">
                    <span>Laboratory Progress</span>
                    <span className="progress-numbers">
                      {completedCount} / {totalCount} Completed ({percent}%)
                    </span>
                  </div>
                  <div className="lab-progress-bar-track">
                    <div
                      className="lab-progress-bar-fill"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: dom.accentColor,
                      }}
                    />
                  </div>
                </div>

                {/* Explore Action CTA */}
                <button
                  type="button"
                  className="btn-explore-lab"
                  onClick={() => onSelectDomain(dom.id)}
                >
                  <span>Explore {dom.title}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
