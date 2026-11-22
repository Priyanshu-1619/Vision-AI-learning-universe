import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  List,
  Target,
  Sigma,
  ExternalLink,
  BookA,
  FlaskConical,
  Calculator,
} from 'lucide-react';
import './RightLearningPanel.css';

const TOC_SECTIONS = [
  { id: 'overview', label: 'Learning Overview' },
  { id: 'explanation', label: 'Structured Explanation' },
  { id: 'visualization', label: 'Interactive Visualization' },
  { id: 'mathematics', label: 'Mathematical Foundation' },
  { id: 'terms', label: 'Important Terminology' },
  { id: 'code', label: 'Python Implementation' },
  { id: 'quiz', label: 'Knowledge Check' },
];

export default function RightLearningPanel({
  outcomes = [],
  formulas = [],
  conceptTitle,
  labId,
  mathTopicId,
}) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      for (let i = TOC_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(TOC_SECTIONS[i].id);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollY - 120;
          if (scrollY >= top) {
            setActiveSection(TOC_SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="right-learning-panel">
      {/* Table of Contents */}
      <div className="right-panel__block">
        <div className="right-panel__head">
          <List size={14} className="right-panel__icon" />
          <span className="right-panel__title">On This Page</span>
        </div>
        <nav className="right-panel__toc-nav">
          {TOC_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`right-panel__toc-link ${
                activeSection === sec.id ? 'right-panel__toc-link--active' : ''
              }`}
              onClick={() => scrollTo(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Learning Outcomes Summary */}
      {outcomes.length > 0 && (
        <div className="right-panel__block">
          <div className="right-panel__head">
            <Target size={14} className="right-panel__icon" />
            <span className="right-panel__title">Target Outcomes</span>
          </div>
          <ul className="right-panel__outcomes-list">
            {outcomes.slice(0, 3).map((item, idx) => (
              <li key={idx} className="right-panel__outcome-item">
                <span className="outcome-bullet">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Formulas at a Glance */}
      {formulas.length > 0 && (
        <div className="right-panel__block">
          <div className="right-panel__head">
            <Sigma size={14} className="right-panel__icon" />
            <span className="right-panel__title">Core Formula</span>
          </div>
          <div className="right-panel__formula-card">
            <code>{formulas[0]}</code>
          </div>
        </div>
      )}

      {/* Quick Launchers */}
      <div className="right-panel__block right-panel__block--actions">
        {labId && (
          <button
            type="button"
            className="right-panel__action-btn"
            onClick={() => navigate(`/laboratory?lab=${labId}`)}
          >
            <FlaskConical size={14} />
            <span>Open in AI Lab</span>
          </button>
        )}
        {mathTopicId && (
          <button
            type="button"
            className="right-panel__action-btn"
            onClick={() => navigate(`/mathematics?topic=${mathTopicId}`)}
          >
            <Calculator size={14} />
            <span>Open in Math Lab</span>
          </button>
        )}
        <button
          type="button"
          className="right-panel__action-btn"
          onClick={() => navigate(`/dictionary?search=${encodeURIComponent(conceptTitle)}`)}
        >
          <BookA size={14} />
          <span>Lookup Dictionary</span>
        </button>
      </div>
    </aside>
  );
}
