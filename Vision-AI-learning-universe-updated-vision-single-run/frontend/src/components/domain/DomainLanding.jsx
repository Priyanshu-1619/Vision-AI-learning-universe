import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Map,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Calculator,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  Trophy,
  FlaskConical,
  BookOpen,
} from 'lucide-react';
import { fetchConcepts } from '../../api/client';
import { useConcepts } from '../../hooks/useConcepts';
import {
  getExploredIds,
  isConceptExplored,
  EXPLORED_UPDATED_EVENT,
} from '../../concept-engine/ConceptEngine';
import {
  readStorage,
  computeProgressMetrics,
  PROGRESS_UPDATED_EVENT,
} from '../../services/roadmapProgressService';
import { getMathTopicsForDomain } from '../../data/mathematicsData';
import VisualizationEngine from '../visualization/VisualizationEngine';
import { getVisualizationsForDomain } from '../visualization/visualizationRegistry';
import ConceptCard from '../common/ConceptCard';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Loading from '../common/Loading';
import './DomainLanding.css';

const LEVELS = [
  {
    id: 'basic',
    name: 'Beginner Level',
    label: 'Beginner',
    description: 'Foundational principles, definitions, geometric interpretations, and baseline intuition.',
    icon: '🌱',
  },
  {
    id: 'intermediate',
    name: 'Intermediate Level',
    label: 'Intermediate',
    description: 'Algorithmic mechanics, mathematical formulations, optimization, and parameter tuning.',
    icon: '⚡',
  },
  {
    id: 'advanced',
    name: 'Advanced Level',
    label: 'Advanced',
    description: 'Complex architectures, proofs, convergence dynamics, and cutting-edge paradigms.',
    icon: '🚀',
  },
];

export default function DomainLanding({
  domainId,
  domainTitle,
  domainDescription,
  accentColor = '#10B981',
  glowColor = 'rgba(16, 185, 129, 0.12)',
  icon: DomainIcon,
  toolLinks = [],
}) {
  const navigate = useNavigate();
  const { concepts: allConcepts } = useConcepts();
  const [selectedLevel, setSelectedLevel] = useState('basic');
  const [levelConcepts, setLevelConcepts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progressTick, setProgressTick] = useState(0);

  // Filter domain concepts from full set
  const domainConcepts = useMemo(() => {
    return allConcepts.filter((c) => {
      if (c.domain) return c.domain === domainId;
      if (domainId === 'data-science') {
        return ['Foundations', 'Mathematics', 'Data Science'].includes(c.category);
      }
      if (domainId === 'deep-learning') {
        return c.category === 'Deep Learning';
      }
      return !['Foundations', 'Mathematics', 'Data Science', 'Deep Learning'].includes(c.category);
    });
  }, [allConcepts, domainId]);

  // Concept counts per level
  const countsByLevel = useMemo(() => {
    const counts = { basic: 0, intermediate: 0, advanced: 0 };
    for (const c of domainConcepts) {
      const lvl =
        c.level ||
        (c.difficulty === 'Beginner' ? 'basic' : c.difficulty === 'Advanced' ? 'advanced' : 'intermediate');
      if (counts[lvl] !== undefined) counts[lvl]++;
    }
    return counts;
  }, [domainConcepts]);

  // Fetch or filter concepts for selected domain + level
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchConcepts(domainId, selectedLevel)
      .then((data) => {
        if (!cancelled) {
          if (Array.isArray(data) && data.length > 0) {
            setLevelConcepts(data);
          } else {
            const filtered = domainConcepts.filter((c) => {
              const lvl =
                c.level ||
                (c.difficulty === 'Beginner' ? 'basic' : c.difficulty === 'Advanced' ? 'advanced' : 'intermediate');
              return lvl === selectedLevel;
            });
            setLevelConcepts(filtered);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          const filtered = domainConcepts.filter((c) => {
            const lvl =
              c.level ||
              (c.difficulty === 'Beginner' ? 'basic' : c.difficulty === 'Advanced' ? 'advanced' : 'intermediate');
            return lvl === selectedLevel;
          });
          setLevelConcepts(filtered);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [domainId, selectedLevel, domainConcepts]);

  // Track progress updates
  useEffect(() => {
    const onExplored = () => setProgressTick((t) => t + 1);
    window.addEventListener(EXPLORED_UPDATED_EVENT, onExplored);
    window.addEventListener(PROGRESS_UPDATED_EVENT, onExplored);
    window.addEventListener('storage', onExplored);
    return () => {
      window.removeEventListener(EXPLORED_UPDATED_EVENT, onExplored);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, onExplored);
      window.removeEventListener('storage', onExplored);
    };
  }, []);

  // Overall Domain Progress
  const domainProgress = useMemo(() => {
    const explored = new Set(getExploredIds());
    const total = domainConcepts.length;
    let completed = 0;
    for (const c of domainConcepts) {
      if (explored.has(c.id)) completed++;
    }
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainConcepts, progressTick]);

  // Level specific progress
  const levelProgress = useMemo(() => {
    const explored = new Set(getExploredIds());
    const total = levelConcepts.length;
    let completed = 0;
    for (const c of levelConcepts) {
      if (explored.has(c.id)) completed++;
    }
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelConcepts, progressTick]);

  // Recommended next topic (first uncompleted)
  const nextLesson = useMemo(() => {
    const explored = new Set(getExploredIds());
    const candidate = levelConcepts.find((c) => !explored.has(c.id));
    if (candidate) return candidate;
    return domainConcepts.find((c) => !explored.has(c.id)) || levelConcepts[0] || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelConcepts, domainConcepts, progressTick]);

  // Group concepts by category within current level
  const groupedConcepts = useMemo(() => {
    const groups = {};
    for (const c of levelConcepts) {
      const cat = c.category || 'Core Concepts';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(c);
    }
    return groups;
  }, [levelConcepts]);

  // Domain Mathematics Requirements
  const domainMathTopics = useMemo(() => {
    return getMathTopicsForDomain(domainId);
  }, [domainId]);

  // Available interactive visualizations for this domain
  const domainVisualizations = useMemo(() => {
    return getVisualizationsForDomain(domainId);
  }, [domainId]);

  const [activeVizTopicId, setActiveVizTopicId] = useState(() => {
    const list = getVisualizationsForDomain(domainId);
    return list[0]?.id || null;
  });

  useEffect(() => {
    if (domainVisualizations.length > 0 && !domainVisualizations.some((v) => v.id === activeVizTopicId)) {
      setActiveVizTopicId(domainVisualizations[0].id);
    }
  }, [domainId, domainVisualizations, activeVizTopicId]);

  return (
    <div
      className="domain-landing fade-in"
      style={{
        '--dom-accent': accentColor,
        '--dom-glow': glowColor,
      }}
    >
      {/* 1. DOMAIN HEADER & OVERVIEW */}
      <section className="domain-landing__header">
        <div className="domain-landing__header-content">
          <div className="domain-landing__badge-row">
            <span
              className="domain-landing__pill"
              style={{
                borderColor: `${accentColor}40`,
                backgroundColor: `${accentColor}15`,
                color: accentColor,
              }}
            >
              Independent Curriculum
            </span>
            <span className="domain-landing__topic-count">
              {domainConcepts.length} Total Curated Topics
            </span>
          </div>

          <div className="domain-landing__title-row">
            <div className="domain-landing__icon-box">
              {DomainIcon && <DomainIcon size={34} style={{ color: accentColor }} />}
            </div>
            <div>
              <h1 className="domain-landing__title">{domainTitle}</h1>
              <p className="domain-landing__desc">{domainDescription}</p>
            </div>
          </div>

          {/* Action Row */}
          <div className="domain-landing__actions">
            <Button
              icon={Map}
              onClick={() => navigate(`/roadmap/${domainId}`)}
              style={{ background: accentColor, color: '#0D0F12', fontWeight: 600 }}
            >
              View Learning Roadmap
            </Button>
            {toolLinks.map((tl) => (
              <Button
                key={tl.path}
                variant="secondary"
                icon={tl.icon || ExternalLink}
                onClick={() => navigate(tl.path)}
              >
                {tl.label}
              </Button>
            ))}
          </div>

          {/* Domain Overall Progress Meter */}
          <div className="domain-overall-progress">
            <div className="domain-overall-progress__text">
              <span>Overall Domain Completion</span>
              <strong>
                {domainProgress.completed} / {domainProgress.total} Topics ({domainProgress.percent}%)
              </strong>
            </div>
            <div className="domain-overall-progress__bar">
              <div
                className="domain-overall-progress__fill"
                style={{ width: `${domainProgress.percent}%`, backgroundColor: accentColor }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. RECOMMENDED NEXT LESSON BANNER */}
      {nextLesson && (
        <section className="domain-next-lesson-banner">
          <Card hoverable={true} className="next-lesson-card" onClick={() => navigate(`/concept/${nextLesson.id}`)}>
            <div className="next-lesson-card__icon-box">
              <span className="next-lesson-icon">{nextLesson.icon || '📖'}</span>
            </div>
            <div className="next-lesson-card__content">
              <div className="next-lesson-kicker">
                <Sparkles size={14} style={{ color: accentColor }} />
                <span>Recommended Next Lesson</span>
              </div>
              <h3 className="next-lesson-title">{nextLesson.title}</h3>
              <p className="next-lesson-desc">
                {nextLesson.definition?.slice(0, 160)}...
              </p>
            </div>
            <div className="next-lesson-card__action">
              <Button style={{ background: accentColor, color: '#0D0F12', fontWeight: 600 }}>
                <span>Start Lesson</span>
                <ArrowRight size={15} />
              </Button>
            </div>
          </Card>
        </section>
      )}

      {/* 3. PROFICIENCY LEVELS SELECTOR */}
      <section className="domain-landing__levels">
        <div className="domain-landing__section-head">
          <div>
            <span className="domain-landing__section-kicker">Learning Path</span>
            <h2 className="domain-landing__section-title">Choose Your Starting Level</h2>
          </div>
          <span className="domain-landing__level-status">
            Level Progress: <strong>{levelProgress.completed}/{levelProgress.total} ({levelProgress.percent}%)</strong>
          </span>
        </div>

        <div className="level-cards-grid">
          {LEVELS.map((lvl) => {
            const isSelected = selectedLevel === lvl.id;
            const count = countsByLevel[lvl.id] || 0;
            return (
              <Card
                key={lvl.id}
                className={`level-card ${isSelected ? 'level-card--active' : ''}`}
                onClick={() => setSelectedLevel(lvl.id)}
                hoverable={true}
              >
                <div className="level-card__header">
                  <div className="level-card__title-wrap">
                    <span className="level-card__emoji">{lvl.icon}</span>
                    <h3 className="level-card__name">{lvl.name}</h3>
                  </div>
                  <span className="level-card__badge">{count} Topics</span>
                </div>
                <p className="level-card__desc">{lvl.description}</p>
                <div className="level-card__footer">
                  <span
                    className="level-card__cta"
                    style={isSelected ? { color: accentColor } : {}}
                  >
                    {isSelected ? 'Currently Selected' : 'Choose This Level'}
                    <ArrowRight size={14} />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 4. INTERACTIVE DOMAIN VISUALIZATION STUDIO */}
      {domainVisualizations.length > 0 && (
        <section className="domain-landing__viz-studio">
          <div className="domain-landing__section-head">
            <div>
              <span className="domain-landing__section-kicker">Visual Sandbox</span>
              <h2 className="domain-landing__section-title">Interactive {domainTitle} Studio</h2>
            </div>
            <span className="domain-landing__viz-count">
              {domainVisualizations.length} Interactive Simulators Ready
            </span>
          </div>

          {/* Visualization Selector Tabs */}
          <div className="domain-landing__viz-tabs" role="tablist">
            {domainVisualizations.map((v) => {
              const isActive = activeVizTopicId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`domain-landing__viz-tab ${isActive ? 'domain-landing__viz-tab--active' : ''}`}
                  onClick={() => setActiveVizTopicId(v.id)}
                >
                  <span>{v.title}</span>
                </button>
              );
            })}
          </div>

          {activeVizTopicId && (
            <div className="domain-landing__viz-frame">
              <VisualizationEngine topicId={activeVizTopicId} />
            </div>
          )}
        </section>
      )}

      {/* 5. TOPIC CARDS GROUPED INTO APPROPRIATE CATEGORIES */}
      <section className="domain-landing__curriculum-topics">
        <div className="domain-landing__section-head">
          <div>
            <span className="domain-landing__section-kicker">Curriculum Catalog</span>
            <h2 className="domain-landing__section-title">
              {LEVELS.find((l) => l.id === selectedLevel)?.name} Topics ({levelConcepts.length})
            </h2>
          </div>
        </div>

        {loading ? (
          <Loading text={`Loading ${selectedLevel} topics...`} />
        ) : Object.keys(groupedConcepts).length === 0 ? (
          <div className="domain-landing__empty">
            <p>No topics found for this level.</p>
          </div>
        ) : (
          <div className="domain-categories-list">
            {Object.entries(groupedConcepts).map(([category, items]) => {
              const catCompleted = items.filter((c) => isConceptExplored(c.id)).length;
              return (
                <div key={category} className="domain-category-block">
                  <div className="domain-category-block__header">
                    <div className="domain-category-block__title-wrap">
                      <Layers size={18} style={{ color: accentColor }} />
                      <h3 className="domain-category-block__title">{category}</h3>
                    </div>
                    <span className="domain-category-block__count">
                      {catCompleted}/{items.length} Completed
                    </span>
                  </div>

                  <div className="domain-concepts-grid">
                    {items.map((concept) => (
                      <ConceptCard key={concept.id} concept={concept} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. MATHEMATICS REQUIREMENTS SECTION */}
      {domainMathTopics.length > 0 && (
        <section className="domain-math-requirements">
          <Card hoverable={false} className="domain-math-card">
            <div className="domain-math-card__head">
              <div className="domain-math-card__icon-box">
                <Calculator size={22} style={{ color: 'var(--accent-sky)' }} />
              </div>
              <div className="domain-math-card__titles">
                <span className="domain-landing__section-kicker">Prerequisite Knowledge</span>
                <h3 className="domain-math-title">Mathematics for {domainTitle}</h3>
                <p className="domain-math-desc">
                  Key mathematical concepts required for deep intuition in {domainTitle}.
                </p>
              </div>
              <Button
                variant="secondary"
                icon={Calculator}
                onClick={() => navigate('/mathematics')}
                className="domain-math-launch-btn"
              >
                Launch Math Lab
              </Button>
            </div>

            <div className="domain-math-topics-grid">
              {domainMathTopics.slice(0, 6).map((topic) => (
                <div
                  key={topic.id}
                  className="domain-math-item"
                  onClick={() => navigate(`/mathematics?topic=${topic.id.replace('math-', '')}`)}
                >
                  <span className="domain-math-item__title">{topic.title}</span>
                  <span className="domain-math-item__category">{topic.category}</span>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {/* 7. PRACTICE & ASSESSMENT SECTION */}
      <section className="domain-practice-section">
        <div className="domain-landing__section-head">
          <div>
            <span className="domain-landing__section-kicker">Hands-on Mastery</span>
            <h2 className="domain-landing__section-title">Practice, Labs & Assessment</h2>
          </div>
        </div>

        <div className="domain-practice-grid">
          <Card
            hoverable={true}
            className="practice-card"
            onClick={() => navigate('/laboratory')}
          >
            <div className="practice-card__icon-wrap">
              <FlaskConical size={22} style={{ color: '#10B981' }} />
            </div>
            <h4 className="practice-card__title">AI Laboratory</h4>
            <p className="practice-card__desc">
              Run scikit-learn models, tune hyperparameters, and visualize decision boundaries.
            </p>
            <span className="practice-card__link">
              Open Laboratory <ArrowRight size={14} />
            </span>
          </Card>

          <Card
            hoverable={true}
            className="practice-card"
            onClick={() => navigate('/challenges')}
          >
            <div className="practice-card__icon-wrap">
              <Trophy size={22} style={{ color: '#F59E0B' }} />
            </div>
            <h4 className="practice-card__title">Challenges Arena</h4>
            <p className="practice-card__desc">
              Diagnose real telemetry, overfitting curves, and algorithmic failure modes.
            </p>
            <span className="practice-card__link">
              Take Challenges <ArrowRight size={14} />
            </span>
          </Card>

          <Card
            hoverable={true}
            className="practice-card"
            onClick={() => navigate(`/roadmap/${domainId}`)}
          >
            <div className="practice-card__icon-wrap">
              <Map size={22} style={{ color: '#38BDF8' }} />
            </div>
            <h4 className="practice-card__title">Curriculum Roadmap</h4>
            <p className="practice-card__desc">
              View the sequential step-by-step learning path from beginner to advanced.
            </p>
            <span className="practice-card__link">
              Explore Roadmap <ArrowRight size={14} />
            </span>
          </Card>
        </div>
      </section>
    </div>
  );
}
