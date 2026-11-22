import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Compass } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import {
  isConceptExplored,
  markConceptExplored,
  EXPLORED_UPDATED_EVENT,
} from '../../concept-engine/ConceptEngine';
import {
  markTopicCompleted,
} from '../../services/roadmapProgressService';
import './LessonNavigation.css';

export default function LessonNavigation({
  concept,
  prevConcept,
  nextConcept,
  relatedConcepts = [],
}) {
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(() => isConceptExplored(concept.id));

  useEffect(() => {
    setCompleted(isConceptExplored(concept.id));
  }, [concept.id]);

  const handleMarkComplete = () => {
    markConceptExplored(concept.id);
    markTopicCompleted(concept.id, concept.domain || 'data-science');
    setCompleted(true);
  };

  return (
    <nav className="lesson-navigation-section" aria-label="Lesson Navigation">
      {/* Primary Action Bar: Prev, Mark Complete, Next */}
      <div className="lesson-nav-bar">
        {prevConcept ? (
          <button
            type="button"
            className="lesson-nav-arrow-btn lesson-nav-arrow-btn--prev"
            onClick={() => navigate(`/concept/${prevConcept.id}`)}
          >
            <ArrowLeft size={16} />
            <div className="lesson-nav-btn-text">
              <span className="lesson-nav-btn-sub">Previous Lesson</span>
              <span className="lesson-nav-btn-title">{prevConcept.title}</span>
            </div>
          </button>
        ) : (
          <div className="lesson-nav-spacer" />
        )}

        {/* Center Complete Button */}
        <button
          type="button"
          className={`lesson-nav-complete-btn ${completed ? 'lesson-nav-complete-btn--done' : ''}`}
          onClick={handleMarkComplete}
        >
          <CheckCircle2 size={18} />
          <span>{completed ? 'Completed' : 'Mark as Complete'}</span>
        </button>

        {nextConcept ? (
          <button
            type="button"
            className="lesson-nav-arrow-btn lesson-nav-arrow-btn--next"
            onClick={() => navigate(`/concept/${nextConcept.id}`)}
          >
            <div className="lesson-nav-btn-text">
              <span className="lesson-nav-btn-sub">Next Lesson</span>
              <span className="lesson-nav-btn-title">{nextConcept.title}</span>
            </div>
            <ArrowRight size={16} />
          </button>
        ) : (
          <div className="lesson-nav-spacer" />
        )}
      </div>

      {/* Recommended Next Concept Card (if next exists) */}
      {nextConcept && (
        <Card
          hoverable={true}
          className="lesson-recommended-card"
          onClick={() => navigate(`/concept/${nextConcept.id}`)}
        >
          <div className="lesson-recommended__content">
            <div className="lesson-recommended__badge">
              <Sparkles size={14} />
              <span>Recommended Next Step</span>
            </div>
            <h3 className="lesson-recommended__title">{nextConcept.title}</h3>
            <p className="lesson-recommended__desc">
              {nextConcept.definition?.slice(0, 140)}...
            </p>
          </div>
          <button
            type="button"
            className="lesson-recommended__action"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/concept/${nextConcept.id}`);
            }}
          >
            <span>Start Next Lesson</span>
            <ArrowRight size={15} />
          </button>
        </Card>
      )}

      {/* Related Concepts Chips */}
      {relatedConcepts.length > 0 && (
        <div className="lesson-related-topics">
          <div className="lesson-related__head">
            <Compass size={16} className="lesson-related__icon" />
            <span className="lesson-related__title">Related Concepts</span>
          </div>

          <div className="lesson-related__chips-grid">
            {relatedConcepts.map((item) => (
              <button
                key={item.id}
                type="button"
                className="lesson-related-chip"
                onClick={() => navigate(`/concept/${item.id}`)}
              >
                <span className="lesson-related-chip__icon">{item.icon || '📘'}</span>
                <div className="lesson-related-chip__body">
                  <span className="lesson-related-chip__title">{item.title}</span>
                  <span className="lesson-related-chip__meta">
                    {item.category} · {item.difficulty || 'Beginner'}
                  </span>
                </div>
                <ArrowRight size={14} className="lesson-related-chip__arrow" />
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
