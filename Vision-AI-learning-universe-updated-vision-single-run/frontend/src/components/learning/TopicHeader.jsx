import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  Circle,
  BookOpen,
} from 'lucide-react';
import './TopicHeader.css';

const DIFFICULTY_MAP = {
  basic: { label: 'Basic', color: '#22D3EE' },
  beginner: { label: 'Beginner', color: '#22D3EE' },
  intermediate: { label: 'Intermediate', color: '#38BDF8' },
  advanced: { label: 'Advanced', color: '#818CF8' },
  expert: { label: 'Expert', color: '#FACC15' },
};

export default function TopicHeader({
  title,
  subtitle,
  domain = 'data-science',
  category = 'Curriculum',
  difficulty = 'intermediate',
  estimatedMinutes = 12,
  prerequisites = [],
  isCompleted = false,
  onToggleCompleted,
  accentColor = '#38BDF8',
}) {
  const navigate = useNavigate();

  const domainLabels = {
    'data-science': 'Data Science',
    'machine-learning': 'Machine Learning',
    'deep-learning': 'Deep Learning',
  };

  const domainTitle = domainLabels[domain] || 'Curriculum';
  const diffInfo = DIFFICULTY_MAP[difficulty?.toLowerCase()] || DIFFICULTY_MAP.intermediate;

  return (
    <header className="topic-header" aria-label={`Topic Header: ${title}`}>
      {/* 1. Breadcrumb Navigation */}
      <nav className="topic-breadcrumb" aria-label="Breadcrumb">
        <Link to={`/${domain}`} className="topic-breadcrumb__link">
          {domainTitle}
        </Link>
        <ChevronRight size={14} className="topic-breadcrumb__sep" />
        <Link to={`/roadmaps/${domain}`} className="topic-breadcrumb__link">
          {category}
        </Link>
        <ChevronRight size={14} className="topic-breadcrumb__sep" />
        <span className="topic-breadcrumb__current">{title}</span>
      </nav>

      {/* 2. Main Title & Status Toggle Cluster */}
      <div className="topic-header__main-row">
        <div>
          <h1 className="topic-header__title">{title}</h1>
          {subtitle && <p className="topic-header__subtitle">{subtitle}</p>}
        </div>

        {/* Completion Status Toggle */}
        <button
          type="button"
          className={`topic-header__status-toggle ${
            isCompleted ? 'topic-header__status-toggle--completed' : ''
          }`}
          onClick={onToggleCompleted}
          title={isCompleted ? 'Marked as Completed! Click to toggle' : 'Mark as Completed'}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 size={18} className="text-emerald" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <Circle size={18} />
              <span>Mark Complete</span>
            </>
          )}
        </button>
      </div>

      {/* 3. Quick Metadata Cluster */}
      <div className="topic-header__meta-cluster">
        {/* Difficulty Pill */}
        <span
          className="topic-meta-pill"
          style={{
            color: diffInfo.color,
            borderColor: `${diffInfo.color}40`,
            backgroundColor: `${diffInfo.color}15`,
          }}
        >
          {diffInfo.label} Tier
        </span>

        {/* Read Time */}
        <span className="topic-meta-pill">
          <Clock size={13} />
          {estimatedMinutes} minutes
        </span>

        {/* Category Pill */}
        <span className="topic-meta-pill">
          <BookOpen size={13} />
          {category}
        </span>
      </div>

      {/* 4. Clickable Prerequisite Tags */}
      {prerequisites && prerequisites.length > 0 && (
        <div className="topic-header__prereqs">
          <span className="topic-header__prereqs-label">Prerequisites:</span>
          <div className="topic-header__prereqs-list">
            {prerequisites.map((prereq, idx) => {
              const prereqId = typeof prereq === 'string' ? prereq : prereq.id;
              const prereqTitle = typeof prereq === 'string' ? prereq.replace(/-/g, ' ') : prereq.title;
              return (
                <button
                  key={idx}
                  type="button"
                  className="prereq-tag"
                  onClick={() => navigate(`/concept/${prereqId}`)}
                  title={`Open prerequisite lesson: ${prereqTitle}`}
                >
                  <span>{prereqTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
