import { useNavigate } from 'react-router-dom';
import { BookA, ExternalLink, ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import './TerminologyPanel.css';

export default function TerminologyPanel({ terms = [], topicTitle }) {
  const navigate = useNavigate();

  if (!terms || terms.length === 0) return null;

  return (
    <section className="terminology-panel-section" id="terms">
      <div className="terms-panel__head">
        <div className="terms-panel__kicker-wrap">
          <BookA size={18} className="terms-panel__kicker-icon" />
          <span className="terms-panel__kicker">Vocabulary & Glossary</span>
        </div>
        <div className="terms-panel__title-row">
          <div>
            <h2 className="terms-panel__title">Important Terminology</h2>
            <p className="terms-panel__desc">
              Core terminology and statistical jargon essential for understanding {topicTitle}.
            </p>
          </div>
          <button
            type="button"
            className="terms-dictionary-link-btn"
            onClick={() => navigate(`/dictionary?search=${encodeURIComponent(topicTitle)}`)}
          >
            <span>Open Full Dictionary</span>
            <ExternalLink size={14} />
          </button>
        </div>
      </div>

      <div className="terms-grid">
        {terms.map((item, idx) => (
          <Card key={idx} hoverable={true} className="term-card">
            <div className="term-card__header">
              <h3 className="term-card__term">{item.term}</h3>
              <button
                type="button"
                className="term-card__dict-badge"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/dictionary?search=${encodeURIComponent(item.term.split('(')[0].trim())}`);
                }}
                title="Search this term in Dictionary"
              >
                <span>Dictionary</span>
                <ArrowRight size={12} />
              </button>
            </div>

            <p className="term-card__def">{item.def}</p>

            {item.example && (
              <div className="term-card__example-box">
                <span className="term-card__example-label">Example:</span>
                <p className="term-card__example-text">{item.example}</p>
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
