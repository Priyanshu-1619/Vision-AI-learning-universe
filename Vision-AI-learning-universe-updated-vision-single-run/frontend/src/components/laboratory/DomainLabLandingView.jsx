import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FlaskConical,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Sparkles,
  BarChart2,
  Cpu,
  Boxes,
  Compass,
  Play,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { getLabsByDomain } from './labConfig';
import './DomainLabLandingView.css';

const DOMAIN_METADATA = {
  'data-science': {
    id: 'data-science',
    paramKey: 'data-science',
    shortKey: 'ds',
    title: 'Data Science Laboratory',
    tagline: 'Understand the math behind empirical distributions, regression curves, and outlier leverage.',
    description:
      'A hands-on experimental playground for statistical intuition and mathematical modeling. Manipulate central tendency points, drag outliers to observe mean/median resistance, compute probability mass and density functions, and inspect convex MSE loss surfaces.',
    accentColor: '#38BDF8',
    icon: BarChart2,
    categories: [
      'Statistics & Exploration',
      'Probability & Distributions',
      'Regression & Optimization',
    ],
  },
  'machine-learning': {
    id: 'machine-learning',
    paramKey: 'machine-learning',
    shortKey: 'ml',
    title: 'Machine Learning Laboratory',
    tagline: 'Train algorithms locally, inspect live decision surfaces, and observe variance reduction.',
    description:
      'Execute real scikit-learn models on interactive 2D/3D manifolds. Test linear and non-linear classification boundaries, tune KNN neighborhood distances, build recursive decision tree splits, watch K-Means centroids migrate, and train Q-learning agents in a live Gridworld.',
    accentColor: '#2563EB',
    icon: Cpu,
    categories: [
      'Supervised Learning',
      'Unsupervised Learning',
      'Reinforcement Learning',
      'Optimization',
    ],
  },
  'deep-learning': {
    id: 'deep-learning',
    paramKey: 'deep-learning',
    shortKey: 'dl',
    title: 'Deep Learning Laboratory',
    tagline: 'Demystify neural mechanics: backpropagation derivatives, sliding spatial kernels, and self-attention.',
    description:
      'Step through forward activation passes and calculus chain rule backpropagation, slide 2D edge-detection kernels across image patches, compress data through narrow autoencoder bottlenecks, and inspect multi-head scaled dot-product attention score heatmaps.',
    accentColor: '#818CF8',
    icon: Boxes,
    categories: [
      'Feedforward & Foundations',
      'Computer Vision',
      'Transformers & LLMs',
      'Generative & Compression',
    ],
  },
};

/**
 * DomainLabLandingView
 * Dedicated landing page for each of the three independent laboratory domains.
 * Categorizes all available experiments, shows progress, and provides functional Start Experiment navigation.
 */
export default function DomainLabLandingView({
  domainKey = 'data-science',
  labStatusMap = {},
  onToggleLabStatus,
}) {
  const navigate = useNavigate();

  // Normalize domain key
  const normalizedKey =
    domainKey === 'ds' || domainKey === 'data-science'
      ? 'data-science'
      : domainKey === 'dl' || domainKey === 'deep-learning'
        ? 'deep-learning'
        : 'machine-learning';

  const meta = DOMAIN_METADATA[normalizedKey] || DOMAIN_METADATA['machine-learning'];
  const Icon = meta.icon;

  const domainLabs = useMemo(() => {
    return getLabsByDomain(normalizedKey);
  }, [normalizedKey]);

  // Compute progress for this domain
  const totalCount = domainLabs.length;
  const completedCount = domainLabs.filter((l) => labStatusMap[l.id] === 'completed').length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Group experiments by category
  const categorizedLabs = useMemo(() => {
    const map = {};
    for (const cat of meta.categories) {
      map[cat] = [];
    }
    for (const lab of domainLabs) {
      const cat = lab.category || 'General Experiments';
      if (!map[cat]) map[cat] = [];
      map[cat].push(lab);
    }
    return map;
  }, [domainLabs, meta.categories]);

  const handleStartExperiment = (labId) => {
    navigate(`/laboratory/${meta.paramKey}/${labId}`);
  };

  return (
    <div className="domain-lab-root fade-in" style={{ '--domain-accent': meta.accentColor }}>
      {/* Top Navigation & Breadcrumbs */}
      <header className="domain-lab-header">
        <div className="domain-lab-header__container">
          <div className="domain-lab-breadcrumbs">
            <Link to="/laboratory" className="breadcrumb-link">
              <FlaskConical size={14} className="text-cyan" />
              <span>Laboratory Hub</span>
            </Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{meta.title}</span>
          </div>

          <div className="domain-lab-actions">
            <Link to="/laboratory" className="btn-domain-nav">
              <ArrowLeft size={14} />
              <span>All Laboratories</span>
            </Link>
            <Link to="/dashboard" className="btn-domain-nav btn-domain-nav--dashboard">
              <Compass size={14} />
              <span>Study Workspace</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="domain-lab-hero">
        <div className="domain-lab-hero__container">
          <div className="domain-lab-hero__badge">
            <Icon size={16} style={{ color: meta.accentColor }} />
            <span>Interactive Scientific Laboratory</span>
          </div>

          <h1 className="domain-lab-hero__title">{meta.title}</h1>
          <p className="domain-lab-hero__tagline">{meta.tagline}</p>
          <p className="domain-lab-hero__desc">{meta.description}</p>

          {/* Progress Tracker Strip */}
          <div className="domain-lab-progress-strip">
            <div className="progress-strip-header">
              <span className="progress-strip-title">Curriculum Exploration Progress</span>
              <span className="progress-strip-stats">
                {completedCount} of {totalCount} Experiments Completed ({progressPercent}%)
              </span>
            </div>
            <div className="progress-strip-track">
              <div
                className="progress-strip-fill"
                style={{ width: `${progressPercent}%`, backgroundColor: meta.accentColor }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Experiment Cards */}
      <main className="domain-lab-content">
        <div className="domain-lab-content__container">
          {Object.entries(categorizedLabs).map(([category, labs]) => {
            if (!labs || labs.length === 0) return null;

            return (
              <section key={category} className="domain-category-block">
                <div className="category-block-header">
                  <div className="category-block-bullet" style={{ backgroundColor: meta.accentColor }} />
                  <h2 className="category-block-title">{category}</h2>
                  <span className="category-block-count">{labs.length} {labs.length === 1 ? 'Experiment' : 'Experiments'}</span>
                </div>

                <div className="experiments-cards-grid">
                  {labs.map((lab) => {
                    const isCompleted = labStatusMap[lab.id] === 'completed';

                    return (
                      <div
                        key={lab.id}
                        className={`experiment-card ${isCompleted ? 'experiment-card--completed' : ''}`}
                      >
                        <div className="experiment-card__top">
                          <div className="experiment-card__icon-box">
                            <span className="experiment-card__icon">{lab.icon || '🧪'}</span>
                          </div>

                          <div className="experiment-card__status-badges">
                            <span className="card-difficulty-badge">
                              {lab.badge?.split('·')[0]?.trim() || 'Interactive'}
                            </span>
                            <span className="card-available-badge">Available Local</span>
                          </div>
                        </div>

                        <div className="experiment-card__body">
                          <h3 className="experiment-card__title">{lab.title}</h3>
                          <p className="experiment-card__desc">{lab.description}</p>

                          {/* Steps preview */}
                          {lab.steps && lab.steps.length > 0 && (
                            <div className="experiment-steps-preview">
                              <span className="steps-label">What You Will Test:</span>
                              <ul className="steps-list">
                                {lab.steps.slice(0, 2).map((st, sIdx) => (
                                  <li key={sIdx} className="step-item">
                                    <span className="step-bullet" />
                                    <span>{st}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="experiment-card__footer">
                          {/* Completion Toggle */}
                          <button
                            type="button"
                            className="btn-mark-status"
                            onClick={() => onToggleLabStatus && onToggleLabStatus(lab.id)}
                            title={isCompleted ? 'Mark as In Progress' : 'Mark as Completed'}
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle2 size={16} className="text-cyan" />
                                <span>Completed</span>
                              </>
                            ) : (
                              <>
                                <Circle size={16} className="text-muted" />
                                <span>Mark Done</span>
                              </>
                            )}
                          </button>

                          {/* Primary Start Experiment Button */}
                          <button
                            type="button"
                            className="btn-start-experiment"
                            onClick={() => handleStartExperiment(lab.id)}
                          >
                            <span>Start Experiment</span>
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
