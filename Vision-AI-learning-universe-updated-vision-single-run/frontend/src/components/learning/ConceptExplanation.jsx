import { BookOpen, Layers, Check, ArrowRight, GitCommit } from 'lucide-react';
import Card from '../common/Card';
import './ConceptExplanation.css';

export default function ConceptExplanation({ sections = [], topicTitle }) {
  if (!sections || sections.length === 0) return null;

  return (
    <section className="concept-explanation" id="explanation">
      <div className="concept-explanation__head">
        <div className="concept-explanation__kicker-wrap">
          <Layers size={18} className="concept-explanation__kicker-icon" />
          <span className="concept-explanation__kicker">Deep Dive</span>
        </div>
        <h2 className="concept-explanation__main-title">
          Structured Concept Explanation
        </h2>
        <p className="concept-explanation__main-desc">
          Step-by-step breakdown of how {topicTitle} operates, its computational mechanics, and critical architectural principles.
        </p>
      </div>

      <div className="concept-explanation__sections-list">
        {sections.map((section, idx) => (
          <Card key={section.id || idx} hoverable={false} className="explanation-section-card">
            {/* Section Header */}
            <div className="explanation-section-card__header">
              <div className="explanation-section-card__number">
                <span>0{idx + 1}</span>
              </div>
              <div className="explanation-section-card__headings">
                <span className="explanation-section-card__summary">{section.summary}</span>
                <h3 className="explanation-section-card__title">{section.title}</h3>
              </div>
            </div>

            {/* Section Narrative Content */}
            <div className="explanation-section-card__body">
              <p className="explanation-section-card__paragraph">{section.content}</p>

              {/* Optional Concept SVG Diagram / Flowchart representation */}
              {section.diagramType && (
                <div className="explanation-section-card__diagram-box">
                  <div className="diagram-representation">
                    <div className="diagram-representation__node diagram-representation__node--input">
                      <span className="diagram-node__label">Input Signals</span>
                      <code className="diagram-node__math">x ∈ ℝ^d</code>
                    </div>
                    <div className="diagram-representation__arrow">
                      <ArrowRight size={18} />
                    </div>
                    <div className="diagram-representation__node diagram-representation__node--op">
                      <span className="diagram-node__label">{section.title.split(':')[0]}</span>
                      <code className="diagram-node__math">f(x; θ)</code>
                    </div>
                    <div className="diagram-representation__arrow">
                      <ArrowRight size={18} />
                    </div>
                    <div className="diagram-representation__node diagram-representation__node--output">
                      <span className="diagram-node__label">Output State</span>
                      <code className="diagram-node__math">ŷ / L(θ)</code>
                    </div>
                  </div>
                </div>
              )}

              {/* Key Takeaways */}
              {section.takeaways && section.takeaways.length > 0 && (
                <div className="explanation-section-card__takeaways">
                  <h4 className="explanation-section-card__takeaways-title">
                    Key Takeaways
                  </h4>
                  <ul className="explanation-section-card__takeaways-list">
                    {section.takeaways.map((takeaway, tIdx) => (
                      <li key={tIdx} className="explanation-section-card__takeaway-item">
                        <Check size={14} className="explanation-section-card__takeaway-check" />
                        <span>{takeaway}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
