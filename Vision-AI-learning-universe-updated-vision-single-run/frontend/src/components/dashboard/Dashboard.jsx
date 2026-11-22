import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Play,
  ArrowRight,
  CheckCircle2,
  Clock,
  BookOpen,
  Map,
  FlaskConical,
  Globe2,
  Target,
  Sparkles,
  Database,
  Brain,
  Zap,
} from 'lucide-react';
import { useConcepts } from '../../hooks/useConcepts';
import { useAuth } from '../../context/useAuth';
import {
  EXPLORED_UPDATED_EVENT,
  getExploredIds,
} from '../../concept-engine/ConceptEngine';
import {
  PROGRESS_UPDATED_EVENT,
  readStorage,
  computeProgressMetrics,
  getRecommendedNextTopic,
} from '../../services/roadmapProgressService';
import {
  ALL_ROADMAP_TOPICS,
  getTopicsForDomainAndLevel,
  getTopicById,
} from '../../data/roadmapsData';
import Loading from '../common/Loading';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { concepts, loading } = useConcepts();
  const { user } = useAuth();
  const [progressTick, setProgressTick] = useState(0);

  // Re-render when local progress changes
  useEffect(() => {
    const refresh = () => setProgressTick((t) => t + 1);
    window.addEventListener(EXPLORED_UPDATED_EVENT, refresh);
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(EXPLORED_UPDATED_EVENT, refresh);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const roadmapRecords = useMemo(() => readStorage(), [progressTick]);
  const exploredIds = useMemo(() => getExploredIds(), [progressTick]);

  // Compute Domain Specific Stats
  const domainData = useMemo(() => {
    const domains = [
      {
        id: 'data-science',
        title: 'Data Science',
        icon: Database,
        accent: '#22D3EE',
        glow: 'rgba(34, 211, 238, 0.15)',
        path: '/data-science',
        roadmapPath: '/roadmaps/data-science',
      },
      {
        id: 'machine-learning',
        title: 'Machine Learning',
        icon: Brain,
        accent: '#38BDF8',
        glow: 'rgba(56, 189, 248, 0.15)',
        path: '/machine-learning',
        roadmapPath: '/roadmaps/machine-learning',
      },
      {
        id: 'deep-learning',
        title: 'Deep Learning',
        icon: Zap,
        accent: '#818CF8',
        glow: 'rgba(129, 140, 248, 0.15)',
        path: '/deep-learning',
        roadmapPath: '/roadmaps/deep-learning',
      },
    ];

    return domains.map((dom) => {
      const basic = getTopicsForDomainAndLevel(dom.id, 'basic');
      const inter = getTopicsForDomainAndLevel(dom.id, 'intermediate');
      const adv = getTopicsForDomainAndLevel(dom.id, 'advanced');
      const all = [...basic, ...inter, ...adv];

      const overall = computeProgressMetrics(all, roadmapRecords);
      const basicMetrics = computeProgressMetrics(basic, roadmapRecords);
      const interMetrics = computeProgressMetrics(inter, roadmapRecords);

      let currentTier = 'Basic Tier';
      if (basicMetrics.percent === 100 && interMetrics.percent < 100) {
        currentTier = 'Intermediate Tier';
      } else if (basicMetrics.percent === 100 && interMetrics.percent === 100) {
        currentTier = 'Advanced Tier';
      }

      const nextTopic = getRecommendedNextTopic(all, roadmapRecords);

      return {
        ...dom,
        totalTopics: all.length,
        completed: overall.completed,
        percent: overall.percent,
        currentTier,
        nextTopic,
      };
    });
  }, [roadmapRecords]);

  // 1. Identify Active In-Progress or Most Recent Topic for "Continue Learning"
  const continueLearningTopic = useMemo(() => {
    // Check in-progress roadmap topics first
    const inProgressEntries = Object.entries(roadmapRecords).filter(
      ([, rec]) => rec?.status === 'in-progress'
    );

    if (inProgressEntries.length > 0) {
      const [topicId] = inProgressEntries[inProgressEntries.length - 1];
      const found = getTopicById(topicId);
      if (found) return found;
    }

    // Otherwise check last explored topic
    if (exploredIds.length > 0) {
      const lastId = exploredIds[exploredIds.length - 1];
      const found = getTopicById(lastId) || concepts.find((c) => c.id === lastId);
      if (found) return found;
    }

    // Default recommendation: First foundational Data Science topic
    return ALL_ROADMAP_TOPICS[0] || null;
  }, [roadmapRecords, exploredIds, concepts]);

  // 2. Identify Top Recommended Next Topic
  const topRecommendedTopic = useMemo(() => {
    // Check recommendations across all domains
    for (const dom of domainData) {
      if (dom.nextTopic) return dom.nextTopic;
    }
    return ALL_ROADMAP_TOPICS[0] || null;
  }, [domainData]);

  // 3. Recently Studied Topics List
  const recentlyStudied = useMemo(() => {
    const list = [];
    // Combine explored & completed/in-progress
    const uniqueIds = Array.from(new Set([...exploredIds].reverse())).slice(0, 5);
    for (const id of uniqueIds) {
      const t = getTopicById(id) || concepts.find((c) => c.id === id);
      if (t) {
        list.push({
          id: t.id,
          title: t.title,
          category: t.category || 'Topic',
          domain: t.domain || 'data-science',
          status: roadmapRecords[t.id]?.status || 'explored',
          estimatedMinutes: t.estimatedMinutes || 10,
        });
      }
    }
    return list;
  }, [exploredIds, concepts, roadmapRecords]);

  if (loading) return <Loading text="Preparing your study workspace..." />;

  const learnerName = user?.displayName || 'Learner';

  return (
    <div className="study-workspace fade-in">
      {/* 1. Welcome Section */}
      <header className="workspace-header">
        <div className="workspace-header__info">
          <div className="workspace-header__tag">
            <span className="workspace-header__tag-dot" />
            <span>Personal AI Study Workspace</span>
          </div>
          <h1 className="workspace-header__title">
            Welcome back, <span className="workspace-name">{learnerName}</span>
          </h1>
          <p className="workspace-header__subtext">
            Continue your structured journey across Data Science, Machine Learning, and Deep Learning.
          </p>
        </div>

        {/* Learning Goal Pill */}
        <div className="workspace-goal-pill">
          <Target size={16} className="text-yellow" />
          <div className="workspace-goal-content">
            <span className="workspace-goal-title">Daily Study Goal</span>
            <span className="workspace-goal-status">2 Topics / Day • Focus Active</span>
          </div>
        </div>
      </header>

      {/* 2. Continue Learning Hero Card */}
      {continueLearningTopic && (
        <section className="continue-card-wrap">
          <div className="continue-card">
            <div className="continue-card__header">
              <div className="continue-card__kicker">
                <Clock size={14} className="text-electric" />
                <span>CONTINUE LEARNING</span>
              </div>
              <span className="continue-card__domain-tag">
                {continueLearningTopic.domain?.toUpperCase() || 'CORE TOPIC'}
              </span>
            </div>

            <div className="continue-card__body">
              <div className="continue-card__left">
                <h2 className="continue-card__title">{continueLearningTopic.title}</h2>
                <p className="continue-card__desc">
                  {continueLearningTopic.description ||
                    'Master the governing principles, mathematical derivations, and hands-on algorithms.'}
                </p>
                <div className="continue-card__meta">
                  <span className="continue-meta-item">
                    <BookOpen size={14} />
                    {continueLearningTopic.category || 'Curriculum'}
                  </span>
                  <span className="continue-meta-item">
                    <Clock size={14} />
                    {continueLearningTopic.estimatedMinutes || 12} mins
                  </span>
                </div>
              </div>

              <div className="continue-card__action">
                <button
                  type="button"
                  className="continue-btn"
                  onClick={() => navigate(`/concept/${continueLearningTopic.id}`)}
                >
                  <Play size={16} fill="currentColor" />
                  <span>Resume Topic</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. My Learning Domains */}
      <section className="study-section">
        <div className="study-section__header">
          <h2 className="study-section__title">My Learning Domains</h2>
          <span className="study-section__desc">
            Independent curriculums designed to be studied with deep concentration.
          </span>
        </div>

        <div className="domain-study-grid">
          {domainData.map((dom) => (
            <div
              key={dom.id}
              className="domain-study-card"
              style={{ '--domain-accent': dom.accent, '--domain-glow': dom.glow }}
            >
              <div className="domain-study-card__top">
                <div className="domain-study-card__icon-box">
                  <dom.icon size={22} style={{ color: dom.accent }} />
                </div>
                <div className="domain-study-card__level-badge">{dom.currentTier}</div>
              </div>

              <h3 className="domain-study-card__title">{dom.title}</h3>

              {/* Progress Indicator */}
              <div className="domain-study-card__progress">
                <div className="domain-study-card__progress-meta">
                  <span>Curriculum Progress</span>
                  <span className="progress-value">
                    {dom.completed}/{dom.totalTopics} ({dom.percent}%)
                  </span>
                </div>
                <div className="domain-study-card__bar">
                  <div
                    className="domain-study-card__bar-fill"
                    style={{ width: `${dom.percent}%`, backgroundColor: dom.accent }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="domain-study-card__actions">
                <button
                  type="button"
                  className="domain-action-primary"
                  onClick={() => {
                    if (dom.nextTopic) {
                      navigate(`/concept/${dom.nextTopic.id}`);
                    } else {
                      navigate(dom.roadmapPath);
                    }
                  }}
                >
                  <span>Continue Learning</span>
                  <ArrowRight size={14} />
                </button>
                <div className="domain-action-links">
                  <button
                    type="button"
                    className="domain-link-btn"
                    onClick={() => navigate(dom.roadmapPath)}
                  >
                    <Map size={13} />
                    <span>Roadmap</span>
                  </button>
                  <button
                    type="button"
                    className="domain-link-btn"
                    onClick={() => navigate(dom.path)}
                  >
                    <BookOpen size={13} />
                    <span>Explore Topics</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Two-Column Workspace Row: Recommended Next & Recent Studies */}
      <div className="workspace-twin-row">
        {/* Recommended Next Topic */}
        <section className="twin-card">
          <div className="twin-card__header">
            <Sparkles size={16} className="text-yellow" />
            <h3>Recommended Next Topic</h3>
          </div>
          {topRecommendedTopic ? (
            <div className="recommended-box">
              <span className="recommended-category">
                {topRecommendedTopic.category} • {topRecommendedTopic.difficulty}
              </span>
              <h4 className="recommended-title">{topRecommendedTopic.title}</h4>
              <p className="recommended-desc">
                {topRecommendedTopic.description ||
                  'Prerequisites cleared. Ready for mathematical and visual exploration.'}
              </p>
              <button
                type="button"
                className="recommended-btn"
                onClick={() => navigate(`/concept/${topRecommendedTopic.id}`)}
              >
                <span>Start Lesson</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <p className="empty-notice">All currently recommended topics completed!</p>
          )}
        </section>

        {/* Recently Studied Topics */}
        <section className="twin-card">
          <div className="twin-card__header">
            <BookOpen size={16} className="text-electric" />
            <h3>Recently Studied Topics</h3>
          </div>
          {recentlyStudied.length > 0 ? (
            <div className="recent-list">
              {recentlyStudied.map((item) => (
                <div
                  key={item.id}
                  className="recent-item"
                  onClick={() => navigate(`/concept/${item.id}`)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="recent-item__info">
                    <span className="recent-item__title">{item.title}</span>
                    <span className="recent-item__cat">{item.category}</span>
                  </div>
                  <div className="recent-item__status">
                    {item.status === 'completed' ? (
                      <span className="status-tag status-tag--done">
                        <CheckCircle2 size={12} />
                        Done
                      </span>
                    ) : (
                      <span className="status-tag status-tag--progress">
                        <Clock size={12} />
                        Active
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-notice">No topics explored yet. Pick a domain above to begin!</p>
          )}
        </section>
      </div>

      {/* 5. Quick Access Study Dock to AI Laboratory and Concept Universe */}
      <section className="study-dock-wrap">
        <div className="study-dock">
          <div className="study-dock__item" onClick={() => navigate('/laboratory')}>
            <div className="study-dock__icon text-cyan">
              <FlaskConical size={20} />
            </div>
            <div className="study-dock__text">
              <span className="study-dock__label">AI Laboratory</span>
              <span className="study-dock__sub">13 Live Local ML Models</span>
            </div>
          </div>

          <div className="study-dock__divider" />

          <div className="study-dock__item" onClick={() => navigate('/concept-universe')}>
            <div className="study-dock__icon text-indigo">
              <Globe2 size={20} />
            </div>
            <div className="study-dock__text">
              <span className="study-dock__label">Concept Universe</span>
              <span className="study-dock__sub">316 Interconnected Nodes</span>
            </div>
          </div>

          <div className="study-dock__divider" />

          <div className="study-dock__item" onClick={() => navigate('/mathematics')}>
            <div className="study-dock__icon text-yellow">
              <Compass size={20} />
            </div>
            <div className="study-dock__text">
              <span className="study-dock__label">Mathematics Studio</span>
              <span className="study-dock__sub">Calculus & Matrix Walkthroughs</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
