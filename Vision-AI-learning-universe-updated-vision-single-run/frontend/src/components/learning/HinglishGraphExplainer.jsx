import { useState } from 'react';
import {
  Languages,
  BookOpen,
  Sparkles,
  X,
  Info,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { GRAPH_TERMS, CONTEXTUAL_GRAPH_EXPLANATIONS } from '../../utils/graphNotesData';
import './HinglishGraphExplainer.css';

/**
 * HinglishGraphExplainer
 * Delivers contextual, deterministic graph and curve explanations in both Simple English and Hinglish.
 * Features clickable technical terminology that opens deep-dive definitions without any external AI API keys.
 */
export default function HinglishGraphExplainer({
  topicKey = 'linear-functions',
  topicTitle = 'Graph',
  parameters = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState('hi'); // Default to 'hi' when "Explain in Hinglish" clicked
  const [selectedTerm, setSelectedTerm] = useState(null);

  // Retrieve contextual explanation from graphNotesData
  const context =
    CONTEXTUAL_GRAPH_EXPLANATIONS[topicKey] ||
    CONTEXTUAL_GRAPH_EXPLANATIONS['linear-functions'] ||
    CONTEXTUAL_GRAPH_EXPLANATIONS['custom-equation'];

  const explanation = context[lang] || context.en;

  // Handle opening with specified language
  const handleOpen = (selectedLanguage) => {
    setLang(selectedLanguage);
    setSelectedTerm(null);
    setIsOpen(true);
  };

  return (
    <>
      {/* Action Buttons Pair */}
      <div className="hinglish-btn-pair" role="group" aria-label="Graph Explanations">
        <button
          type="button"
          className="btn-graph-explain btn-graph-explain--en"
          onClick={() => handleOpen('en')}
          title="Explain this visual graph in Simple English"
        >
          <BookOpen size={14} className="text-cyan" />
          <span>Explain This Graph</span>
        </button>

        <button
          type="button"
          className="btn-graph-explain btn-graph-explain--hi"
          onClick={() => handleOpen('hi')}
          title="Explain this graph in Hinglish (Hindi + English)"
        >
          <Languages size={14} className="text-yellow" />
          <span>Explain in Hinglish</span>
        </button>
      </div>

      {/* Explanation Modal / Drawer */}
      {isOpen && (
        <div className="graph-explainer-backdrop" onClick={() => setIsOpen(false)}>
          <div
            className="graph-explainer-modal fade-in"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Contextual Graph Explanation"
          >
            {/* Header */}
            <div className="graph-explainer-header">
              <div className="graph-explainer-header__left">
                <div className="graph-explainer-icon-box">
                  <Sparkles size={20} className="text-yellow" />
                </div>
                <div>
                  <span className="graph-explainer-kicker">
                    {lang === 'hi' ? 'Contextual Hinglish Guide' : 'Visual Graph Guide'}
                  </span>
                  <h3 className="graph-explainer-title">
                    {topicTitle}: {context.title}
                  </h3>
                </div>
              </div>

              <div className="graph-explainer-header__right">
                {/* Language Switcher */}
                <div className="lang-switcher">
                  <button
                    type="button"
                    className={`lang-btn ${lang === 'hi' ? 'lang-btn--active' : ''}`}
                    onClick={() => setLang('hi')}
                  >
                    Hinglish (हिंदी)
                  </button>
                  <button
                    type="button"
                    className={`lang-btn ${lang === 'en' ? 'lang-btn--active' : ''}`}
                    onClick={() => setLang('en')}
                  >
                    English
                  </button>
                </div>

                <button
                  type="button"
                  className="graph-explainer-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close explanation"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body Content */}
            <div className="graph-explainer-body">
              {/* Main Summary Block */}
              <div className="graph-explainer-block">
                <h4 className="graph-explainer-block__title">
                  {lang === 'hi' ? 'Graph Kya Dikhata Hai?' : 'What Is Shown in This Graph?'}
                </h4>
                <p className="graph-explainer-block__text">{explanation.whatIsShown}</p>
              </div>

              {/* Axes & Variables Breakdown */}
              <div className="graph-axes-grid">
                <div className="axis-box">
                  <span className="axis-label text-cyan">X-Axis</span>
                  <p className="axis-text">{explanation.xAxis}</p>
                </div>
                <div className="axis-box">
                  <span className="axis-label text-electric">Y-Axis</span>
                  <p className="axis-text">{explanation.yAxis}</p>
                </div>
              </div>

              {/* Slope, Intersection & Dynamics */}
              <div className="graph-dynamics-grid">
                {explanation.lineAndSlope && (
                  <div className="dynamic-box">
                    <span className="dynamic-title text-yellow">
                      {lang === 'hi' ? 'Line & Slope Ka Matlab' : 'Line & Slope Meaning'}
                    </span>
                    <p className="dynamic-text">{explanation.lineAndSlope}</p>
                  </div>
                )}

                {explanation.sliderEffect && (
                  <div className="dynamic-box">
                    <span className="dynamic-title text-emerald">
                      {lang === 'hi' ? 'Slider Adjust Karne Par Kya Hota Hai?' : 'What Changes When Sliders Move?'}
                    </span>
                    <p className="dynamic-text">{explanation.sliderEffect}</p>
                  </div>
                )}
              </div>

              {/* Conclusion & Takeaway */}
              {explanation.conclusion && (
                <div className="graph-conclusion-box">
                  <span className="conclusion-title">
                    {lang === 'hi' ? 'Aapko Kya Conclusion Nikalna Chahiye?' : 'Key Takeaway / Conclusion'}
                  </span>
                  <p className="conclusion-text">{explanation.conclusion}</p>
                </div>
              )}

              {/* Clickable Technical Terms Section */}
              <div className="graph-terms-section">
                <div className="graph-terms-section__head">
                  <Info size={15} className="text-electric" />
                  <span>
                    {lang === 'hi'
                      ? 'Clickable Terminology (Kisi bhi term par click karke detail dekhein)'
                      : 'Clickable Technical Terms (Click any term for definitions)'}
                  </span>
                </div>

                <div className="graph-terms-chips">
                  {(context.relevantTerms || Object.keys(GRAPH_TERMS).slice(0, 8)).map(
                    (termKey) => {
                      const termData = GRAPH_TERMS[termKey];
                      if (!termData) return null;
                      const isSelected = selectedTerm === termKey;
                      return (
                        <button
                          key={termKey}
                          type="button"
                          className={`term-chip ${isSelected ? 'term-chip--active' : ''}`}
                          onClick={() => setSelectedTerm(isSelected ? null : termKey)}
                        >
                          <span>{termData.title.split('(')[0].trim()}</span>
                          <ChevronRight size={12} className="term-chip-chevron" />
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Selected Term Detail Card */}
                {selectedTerm && GRAPH_TERMS[selectedTerm] && (
                  <div className="selected-term-card fade-in">
                    <div className="selected-term-card__header">
                      <span className="selected-term-card__badge">
                        {GRAPH_TERMS[selectedTerm].badge || 'Technical Term'}
                      </span>
                      <h5 className="selected-term-card__title">
                        {GRAPH_TERMS[selectedTerm].title}
                      </h5>
                    </div>

                    <p className="selected-term-card__def">
                      <strong>{lang === 'hi' ? 'Explanation: ' : 'Definition: '}</strong>
                      {lang === 'hi'
                        ? GRAPH_TERMS[selectedTerm].hi
                        : GRAPH_TERMS[selectedTerm].en}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
