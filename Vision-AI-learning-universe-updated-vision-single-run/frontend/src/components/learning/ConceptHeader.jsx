import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  CheckCircle2,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  BookA,
  Map,
  Sparkles,
  Share2,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import {
  isConceptExplored,
  markConceptExplored,
  EXPLORED_UPDATED_EVENT,
} from '../../concept-engine/ConceptEngine';
import {
  markTopicCompleted,
  markTopicStarted,
  getTopicStatus,
  STATUS_COMPLETED,
  PROGRESS_UPDATED_EVENT,
} from '../../services/roadmapProgressService';
import './ConceptHeader.css';

export default function ConceptHeader({
  concept,
  prevConcept,
  nextConcept,
  accentColor = '#10B981',
  onOpenMobileCurriculum,
}) {
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(() => isConceptExplored(concept.id));
  const [bookmarked, setBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCompleted(isConceptExplored(concept.id));
    // Check bookmark from localStorage
    try {
      const saved = JSON.parse(localStorage.getItem('ai_learning_bookmarks') || '[]');
      setBookmarked(saved.includes(concept.id));
    } catch {}
  }, [concept.id]);

  const toggleComplete = () => {
    if (completed) {
      // Already complete
      return;
    }
    markConceptExplored(concept.id);
    markTopicCompleted(concept.id, concept.domain || 'data-science', concept.estimatedMinutes || 15);
    setCompleted(true);
  };

  const toggleBookmark = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('ai_learning_bookmarks') || '[]');
      let updated;
      if (saved.includes(concept.id)) {
        updated = saved.filter((id) => id !== concept.id);
        setBookmarked(false);
      } else {
        updated = [...saved, concept.id];
        setBookmarked(true);
      }
      localStorage.setItem('ai_learning_bookmarks', JSON.stringify(updated));
    } catch {}
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const domainLabels = {
    'data-science': 'Data Science',
    'machine-learning': 'Machine Learning',
    'deep-learning': 'Deep Learning',
  };

  const domainPath = concept.domain ? `/${concept.domain}` : '/data-science';

  return (
    <header className="concept-header">
      {/* Top Bar Navigation & Actions */}
      <div className="concept-header__nav-row">
        {/* Breadcrumb path */}
        <nav className="concept-header__breadcrumbs" aria-label="Breadcrumb">
          <Link to="/" className="concept-header__crumb">Home</Link>
          <ChevronRight size={14} className="concept-header__crumb-sep" />
          <Link to={domainPath} className="concept-header__crumb">
            {domainLabels[concept.domain] || 'Curriculum'}
          </Link>
          <ChevronRight size={14} className="concept-header__crumb-sep" />
          <span className="concept-header__crumb-cat">{concept.category || 'Topic'}</span>
          <ChevronRight size={14} className="concept-header__crumb-sep" />
          <span className="concept-header__crumb-current">{concept.title}</span>
        </nav>

        {/* Quick Tools buttons */}
        <div className="concept-header__quick-tools">
          {onOpenMobileCurriculum && (
            <button
              type="button"
              className="concept-header__mobile-menu-btn"
              onClick={onOpenMobileCurriculum}
            >
              Curriculum Menu
            </button>
          )}

          <Button
            variant="ghost"
            icon={Bookmark}
            onClick={toggleBookmark}
            className={`concept-header__tool-btn ${bookmarked ? 'concept-header__tool-btn--bookmarked' : ''}`}
            title={bookmarked ? 'Bookmarked' : 'Bookmark this topic'}
          >
            {bookmarked ? 'Saved' : 'Save'}
          </Button>

          <Button
            variant="ghost"
            icon={Share2}
            onClick={handleShare}
            className="concept-header__tool-btn"
            title="Share concept link"
          >
            {copiedLink ? 'Copied!' : 'Share'}
          </Button>

          <Button
            variant="ghost"
            icon={BookA}
            onClick={() => navigate(`/dictionary?search=${encodeURIComponent(concept.title)}`)}
            className="concept-header__tool-btn"
            title="Look up in Dictionary"
          >
            Dictionary
          </Button>
        </div>
      </div>

      {/* Main Topic Banner */}
      <div className="concept-header__main-banner">
        <div className="concept-header__meta-row">
          <div className="concept-header__badges">
            <span
              className="concept-header__domain-pill"
              style={{
                borderColor: `${accentColor}40`,
                backgroundColor: `${accentColor}15`,
                color: accentColor,
              }}
            >
              {domainLabels[concept.domain] || 'Foundation'}
            </span>
            <Badge text={concept.difficulty || 'Beginner'} color={accentColor} size="md" />
            <span className="concept-header__time-badge">
              <Clock size={13} />
              {concept.estimatedMinutes || 15} min read
            </span>
          </div>

          {/* Previous / Next Lesson Quick Jump Buttons */}
          <div className="concept-header__nav-controls">
            {prevConcept && (
              <button
                type="button"
                className="concept-header__nav-btn"
                onClick={() => navigate(`/concept/${prevConcept.id}`)}
                title={`Previous: ${prevConcept.title}`}
              >
                <ArrowLeft size={14} />
                <span className="concept-header__nav-btn-label">Prev</span>
              </button>
            )}
            {nextConcept && (
              <button
                type="button"
                className="concept-header__nav-btn"
                onClick={() => navigate(`/concept/${nextConcept.id}`)}
                title={`Next: ${nextConcept.title}`}
              >
                <span className="concept-header__nav-btn-label">Next</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Serif Topic Title & Subtitle */}
        <h1 className="concept-header__title">
          <span className="concept-header__icon">{concept.icon || '📖'}</span>
          <span>{concept.title}</span>
        </h1>

        <p className="concept-header__intro">
          {concept.beginnerExplanation || concept.definition}
        </p>

        {/* Completion Action Bar */}
        <div className="concept-header__action-bar">
          <button
            type="button"
            className={`concept-header__complete-btn ${completed ? 'concept-header__complete-btn--done' : ''}`}
            onClick={toggleComplete}
          >
            <CheckCircle2 size={18} />
            <span>{completed ? 'Topic Completed' : 'Mark as Complete'}</span>
          </button>

          <span className="concept-header__progress-hint">
            {completed
              ? 'Great job! Your progress has been updated and synchronized.'
              : 'Work through the lesson, experiment with the visualization, and complete the quiz below.'}
          </span>
        </div>
      </div>
    </header>
  );
}
