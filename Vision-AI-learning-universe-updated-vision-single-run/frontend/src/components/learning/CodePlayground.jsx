import { useState } from 'react';
import { Code2, Copy, Check, Play, RotateCcw, Terminal } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import './CodePlayground.css';

export default function CodePlayground({ codeExample, topicTitle }) {
  if (!codeExample || !codeExample.code) return null;

  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(codeExample.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setHasRun(true);
    }, 600);
  };

  const handleReset = () => {
    setHasRun(false);
  };

  return (
    <section className="code-playground-section" id="code">
      <div className="code-playground__head">
        <div className="code-playground__kicker-wrap">
          <Code2 size={18} className="code-playground__kicker-icon" />
          <span className="code-playground__kicker">Practical Implementation</span>
        </div>
        <h2 className="code-playground__title">
          {codeExample.title || `Python Implementation: ${topicTitle}`}
        </h2>
        <p className="code-playground__desc">
          Reproducible Python code snippet demonstrating practical modeling, matrix transformations, and evaluation.
        </p>
      </div>

      <Card hoverable={false} className="code-playground__card">
        {/* Code Editor Header */}
        <div className="code-editor__bar">
          <div className="code-editor__lang">
            <span className="code-editor__dot code-editor__dot--red" />
            <span className="code-editor__dot code-editor__dot--yellow" />
            <span className="code-editor__dot code-editor__dot--green" />
            <span className="code-editor__filename">
              {topicTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}.py
            </span>
          </div>

          <div className="code-editor__actions">
            <button
              type="button"
              className="code-editor__action-btn"
              onClick={handleCopy}
              title="Copy code to clipboard"
            >
              {copied ? <Check size={14} className="code-editor__copied-icon" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>

            <Button
              size="sm"
              icon={Play}
              onClick={handleRun}
              disabled={isRunning}
              className="btn--primary code-editor__run-btn"
            >
              {isRunning ? 'Running...' : 'Try It Yourself'}
            </Button>
          </div>
        </div>

        {/* Code Body */}
        <div className="code-editor__body">
          <pre className="code-editor__pre">
            <code>{codeExample.code}</code>
          </pre>
        </div>

        {/* Execution Output Console */}
        {(hasRun || isRunning) && (
          <div className="code-editor__console">
            <div className="code-console__bar">
              <div className="code-console__title">
                <Terminal size={14} />
                <span>Standard Output (Python 3.11 Runtime Simulation)</span>
              </div>
              <button
                type="button"
                className="code-console__reset"
                onClick={handleReset}
                title="Clear console"
              >
                <RotateCcw size={12} />
                <span>Clear</span>
              </button>
            </div>
            <pre className="code-console__output">
              <code>
                {isRunning ? 'Executing script...' : codeExample.simulatedOutput || 'Executed successfully with exit code 0.'}
              </code>
            </pre>
          </div>
        )}

        {/* Line-by-Line Explanations */}
        {codeExample.lineExplanations && codeExample.lineExplanations.length > 0 && (
          <div className="code-editor__explanations">
            <h4 className="code-explanations__title">Line-by-Line Breakdown:</h4>
            <ul className="code-explanations__list">
              {codeExample.lineExplanations.map((expl, idx) => (
                <li key={idx} className="code-explanations__item">
                  <span className="code-explanations__bullet">▸</span>
                  <span>{expl}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </section>
  );
}
