import { useState, useEffect, useId } from 'react';
import * as math from 'mathjs';
import { Sparkles, AlertCircle, RotateCcw, Variable } from 'lucide-react';
import './LabEquationEditor.css';

/**
 * LabEquationEditor
 * Safe math expression parser using mathjs (zero raw eval).
 * Automatically detects free parameters (e.g. m, c, w, b, a, k) and generates synchronized sliders.
 */
export default function LabEquationEditor({
  defaultEquation = '0.85 * x + 0.35',
  onEvaluatePoints,
  variables = {},
  onVariableChange,
  xDomain = [-5, 5],
  numPoints = 100,
}) {
  const [expressionStr, setExpressionStr] = useState(defaultEquation);
  const [error, setError] = useState(null);
  const [detectedVars, setDetectedVars] = useState([]);
  const [latexPreview, setLatexPreview] = useState('');

  // Parse and compile equation safely with mathjs
  useEffect(() => {
    try {
      const parsed = math.parse(expressionStr);
      setError(null);

      // Extract symbols except 'x' and standard constants/functions (e.g., e, pi, sin, cos)
      const symbols = new Set();
      parsed.traverse((node) => {
        if (node.isSymbolNode && node.name !== 'x' && !['e', 'pi', 'i', 'sin', 'cos', 'tan', 'exp', 'log', 'sqrt'].includes(node.name)) {
          symbols.add(node.name);
        }
      });
      const varList = Array.from(symbols);
      setDetectedVars(varList);

      // Generate LaTeX string if possible
      try {
        setLatexPreview(parsed.toTex());
      } catch {
        setLatexPreview(expressionStr);
      }

      // Compile and evaluate curve points over xDomain
      const compiled = parsed.compile();
      const [xMin, xMax] = xDomain;
      const step = (xMax - xMin) / (numPoints - 1);
      const xVals = [];
      const yVals = [];

      for (let i = 0; i < numPoints; i++) {
        const x = xMin + i * step;
        const scope = { x, ...variables };
        try {
          const y = compiled.evaluate(scope);
          if (typeof y === 'number' && Number.isFinite(y)) {
            xVals.push(x);
            yVals.push(y);
          }
        } catch {
          // ignore individual point errors (e.g., div by zero)
        }
      }

      if (onEvaluatePoints) {
        onEvaluatePoints({ x: xVals, y: yVals, expression: expressionStr });
      }
    } catch (err) {
      setError(err.message || 'Syntax error in equation');
    }
  }, [expressionStr, variables, xDomain[0], xDomain[1], numPoints]);

  const handleReset = () => {
    setExpressionStr(defaultEquation);
    setError(null);
  };

  return (
    <div className="lab-equation-editor">
      <div className="equation-editor-head">
        <div className="equation-editor-title">
          <Sparkles size={14} className="text-cyan" />
          <span>Custom Mathematical Equation</span>
        </div>
        <button
          type="button"
          className="btn-equation-reset"
          onClick={handleReset}
          title="Reset to default equation"
        >
          <RotateCcw size={12} />
          <span>Default</span>
        </button>
      </div>

      <div className="equation-input-wrap">
        <span className="equation-prefix">y =</span>
        <input
          type="text"
          className={`equation-input ${error ? 'equation-input--error' : ''}`}
          value={expressionStr}
          onChange={(e) => setExpressionStr(e.target.value)}
          placeholder="e.g. m * x + c or x^2 - 4"
          spellCheck={false}
          aria-label="Mathematical formula input"
        />
      </div>

      {error ? (
        <div className="equation-error-banner" role="alert">
          <AlertCircle size={13} />
          <span>{error}</span>
        </div>
      ) : (
        <div className="equation-preview-banner">
          <span className="preview-label">Parsed Expression:</span>
          <code className="preview-tex">y = {latexPreview || expressionStr}</code>
        </div>
      )}

      {/* Dynamic Variables Sliders */}
      {detectedVars.length > 0 && (
        <div className="equation-dynamic-vars">
          <div className="dynamic-vars-head">
            <Variable size={13} className="text-yellow" />
            <span>Dynamic Detected Variables</span>
          </div>

          <div className="dynamic-vars-list">
            {detectedVars.map((varName) => {
              const currentVal = variables[varName] !== undefined ? variables[varName] : 1.0;
              return (
                <div key={varName} className="var-slider-row">
                  <div className="var-slider-label">
                    <span className="var-name">{varName}</span>
                    <span className="var-val">{Number(currentVal).toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    className="var-slider-input"
                    min={-5}
                    max={5}
                    step={0.05}
                    value={currentVal}
                    onChange={(e) => {
                      if (onVariableChange) {
                        onVariableChange(varName, parseFloat(e.target.value));
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
