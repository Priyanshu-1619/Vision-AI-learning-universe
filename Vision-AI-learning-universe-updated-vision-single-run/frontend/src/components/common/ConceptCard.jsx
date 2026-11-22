import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import { isConceptExplored } from '../../concept-engine/ConceptEngine';
import './ConceptCard.css';

export default function ConceptCard({ concept, showDomain = false }) {
  const navigate = useNavigate();
  const isCompleted = useMemo(() => isConceptExplored(concept.id), [concept.id]);

  const difficultyColor = {
    Beginner: '#10B981',
    Intermediate: '#38BDF8',
    Advanced: '#F59E0B',
  }[concept.difficulty] || '#38BDF8';

  return (
    <Card
      className={`concept-card ${isCompleted ? 'concept-card--completed' : ''}`}
      onClick={() => navigate(`/concept/${concept.id}`)}
      hoverable={true}
      style={{ cursor: 'pointer' }}
    >
      <div className="concept-card__header">
        <div className="concept-card__icon-wrap">
          <span className="concept-card__icon">{concept.icon || '📖'}</span>
          {isCompleted && (
            <span className="concept-card__check" title="Completed">
              <CheckCircle2 size={16} />
            </span>
          )}
        </div>
        <div className="concept-card__badges">
          <Badge text={concept.difficulty} color={difficultyColor} size="sm" />
          {showDomain && concept.domain && (
            <span className="concept-card__domain-tag">
              {concept.domain.replace('-', ' ')}
            </span>
          )}
        </div>
      </div>

      <h3 className="concept-card__title">{concept.title}</h3>
      <p className="concept-card__category" style={{ color: concept.color || 'var(--text-muted)' }}>
        {concept.category}
      </p>

      <p className="concept-card__definition">
        {concept.definition?.slice(0, 110)}{concept.definition?.length > 110 ? '…' : ''}
      </p>

      <div className="concept-card__footer">
        <span className="concept-card__meta">
          <Clock size={13} />
          {concept.estimatedMinutes || 15} min read
        </span>
        <span className="concept-card__link">
          {isCompleted ? 'Review' : 'Learn'}
          <ArrowRight size={14} />
        </span>
      </div>
    </Card>
  );
}
