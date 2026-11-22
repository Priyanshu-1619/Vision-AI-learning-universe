import { useState } from 'react';
import { BookOpen, Languages, Sparkles, ChevronRight, Info } from 'lucide-react';
import './LabExplanationPanel.css';

/**
 * LabExplanationPanel
 * Contextual English and Hinglish mathematical explanations for laboratory experiments.
 * Breaks down axes, variables, slope, intersection, and learner takeaways.
 */
export default function LabExplanationPanel({
  title,
  explanation = {},
}) {
  const [lang, setLang] = useState('en'); // 'en' | 'hi'

  const defaultExplanation = {
    en: {
      whatItRepresents: `This experiment visualizes the mathematical relationship and loss landscape of ${title}.`,
      xAxis: `X-axis represents input feature dimension / independent variable observations.`,
      yAxis: `Y-axis represents model predictions, target output, or residual deviation.`,
      variables: `Parameters dictate the orientation, boundary curvature, and variance of the model.`,
      parameterEffect: `Adjusting sliders changes the hypothesis space, moving the system between underfitting and overfitting.`,
      takeaway: `Observe how small parametric shifts alter the decision boundary or regression line.`,
    },
    hi: {
      whatItRepresents: `Yeh experiment ${title} ke mathematical relationship aur loss landscape ko visual form mein dikhata hai.`,
      xAxis: `X-axis independent variable / input features ko represent karta hai.`,
      yAxis: `Y-axis model prediction, output target, ya loss residuals ko show karta hai.`,
      variables: `Parameters model ki line ya decision boundary ki position aur slope decide karte hain.`,
      parameterEffect: `Sliders change karne se model underfitting aur overfitting ke beech move karta hai.`,
      takeaway: `Dhyan dein ki thoda sa parameter badalne par graph aur mathematical metrics kaise immediately react karte hain.`,
    },
  };

  const expData = (explanation && (explanation[lang] || explanation.en)) || defaultExplanation[lang];

  return (
    <div className="lab-explanation-panel">
      <div className="explanation-panel-header">
        <div className="explanation-title-row">
          <BookOpen size={14} className="text-cyan" />
          <span>Scientific Explanation &amp; Notes</span>
        </div>

        {/* Language Toggle */}
        <div className="explanation-lang-toggle">
          <button
            type="button"
            className={`lang-pill ${lang === 'en' ? 'lang-pill--active' : ''}`}
            onClick={() => setLang('en')}
          >
            English
          </button>
          <button
            type="button"
            className={`lang-pill ${lang === 'hi' ? 'lang-pill--active' : ''}`}
            onClick={() => setLang('hi')}
          >
            Hinglish
          </button>
        </div>
      </div>

      <div className="explanation-content-body">
        {expData.whatItRepresents && (
          <div className="exp-section">
            <span className="exp-section-label">
              {lang === 'hi' ? 'Graph Kya Dikhata Hai:' : 'What Is Plotted:'}
            </span>
            <p className="exp-section-text">{expData.whatItRepresents}</p>
          </div>
        )}

        <div className="exp-axes-grid">
          {expData.xAxis && (
            <div className="exp-axis-box">
              <span className="axis-tag text-cyan">X-Axis</span>
              <p className="axis-desc">{expData.xAxis}</p>
            </div>
          )}
          {expData.yAxis && (
            <div className="exp-axis-box">
              <span className="axis-tag text-electric">Y-Axis</span>
              <p className="axis-desc">{expData.yAxis}</p>
            </div>
          )}
        </div>

        {expData.parameterEffect && (
          <div className="exp-section">
            <span className="exp-section-label text-yellow">
              {lang === 'hi' ? 'Parameters Badalne Par Kya Hota Hai:' : 'Effect of Parameters:'}
            </span>
            <p className="exp-section-text">{expData.parameterEffect}</p>
          </div>
        )}

        {expData.takeaway && (
          <div className="exp-takeaway-box">
            <span className="takeaway-label">
              {lang === 'hi' ? 'Core Learning Takeaway:' : 'Key Takeaway:'}
            </span>
            <p className="takeaway-text">{expData.takeaway}</p>
          </div>
        )}
      </div>
    </div>
  );
}
