import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  FlaskConical,
  Calculator,
  Eye,
  Hammer,
  HelpCircle,
  Dna,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2,
  Info,
} from 'lucide-react';
import VisualizationEngine from '../visualization/VisualizationEngine';
import { getVisualizationConfig } from '../visualization/visualizationRegistry';
import Button from '../common/Button';
import Card from '../common/Card';
import './InteractiveVisualization.css';

const CONCEPT_TO_VIZ = {
  'neural-networks': 'artificial-neuron',
  'artificial-neurons': 'artificial-neuron',
  'perceptrons': 'artificial-neuron',
  'artificial-neuron': 'artificial-neuron',
  'activation-functions': 'activation-functions',
  'forward-propagation': 'forward-propagation',
  'backpropagation': 'backpropagation-gradients',
  'linear-regression': 'linear-functions',
  'linear-functions': 'linear-functions',
  'statistics': 'descriptive-statistics',
  'data-cleaning': 'descriptive-statistics',
  'correlation': 'correlation-analysis',
  'correlation-analysis': 'correlation-analysis',
  'correlation-matrix': 'correlation-matrix',
  'classification': 'perceptron-classifier',
  'perceptron': 'perceptron-classifier',
  'logistic-regression': 'perceptron-classifier',
  'linear-algebra': 'vector-transformations',
  'vector-transformations': 'vector-transformations',
  'vectors': 'vector-transformations',
  'matrices': 'vector-transformations',
  'kmeans-clustering': 'kmeans-clustering',
  'clustering': 'kmeans-clustering',
  'k-means': 'kmeans-clustering',
  'knn': 'knn-classifier',
  'knn-classifier': 'knn-classifier',
  'gradient-descent': 'gradient-descent',
  'optimization': 'gradient-descent',
  'ds-standard-deviation': 'descriptive-statistics',
  'math-standard-deviation': 'descriptive-statistics',
  'cnn': 'artificial-neuron',
  'transformer': 'artificial-neuron',
  'dl-transformer-architecture': 'artificial-neuron',
};

export default function InteractiveVisualization({
  conceptId,
  conceptTitle,
  labId,
  mathTopicId,
  insideModelTab,
  breakItScenario,
  whatIfExp,
  evolutionTarget,
}) {
  const navigate = useNavigate();

  // Match registered visualization topic
  const matchedVizTopic = useMemo(() => {
    if (!conceptId) return null;
    const mapped = CONCEPT_TO_VIZ[conceptId] || conceptId;
    return getVisualizationConfig(mapped) ? mapped : null;
  }, [conceptId]);

  // Fallback interactive parameter playground state for concepts without a registry entry
  const [paramW, setParamW] = useState(1.5);
  const [paramB, setParamB] = useState(0.5);
  const [paramX, setParamX] = useState(2.0);

  const fallbackResult = useMemo(() => {
    const linear = paramW * paramX + paramB;
    const sigmoid = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, linear))));
    const relu = Math.max(0, linear);
    return { linear, sigmoid, relu };
  }, [paramW, paramB, paramX]);

  return (
    <section className="interactive-viz-section" id="visualization">
      <div className="interactive-viz-section__head">
        <div className="interactive-viz-section__kicker-wrap">
          <Sparkles size={18} className="interactive-viz-section__kicker-icon" />
          <span className="interactive-viz-section__kicker">Hands-on Laboratory</span>
        </div>
        <h2 className="interactive-viz-section__title">
          Interactive Visualization & Parameter Explorer
        </h2>
        <p className="interactive-viz-section__desc">
          Interact with dynamic mathematical parameters, inspect intermediate outputs in real time, and observe how changes alter model behavior.
        </p>
      </div>

      {/* Main Visualization Container */}
      <div className="interactive-viz-frame">
        {matchedVizTopic ? (
          <div className="interactive-viz-engine-wrap">
            <VisualizationEngine topicId={matchedVizTopic} />
          </div>
        ) : (
          /* Universal Dynamic Parameter Simulator for un-mapped topics */
          <Card hoverable={false} className="universal-parameter-simulator">
            <div className="universal-sim__header">
              <div className="universal-sim__badge">
                <Sliders size={16} />
                <span>Live Parameter Simulation</span>
              </div>
              <h3 className="universal-sim__title">{conceptTitle} Response Simulator</h3>
            </div>

            <div className="universal-sim__grid">
              {/* Sliders Column */}
              <div className="universal-sim__controls">
                <div className="sim-control-group">
                  <div className="sim-control-label">
                    <span>Input Scale (x)</span>
                    <code>{paramX.toFixed(2)}</code>
                  </div>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={paramX}
                    onChange={(e) => setParamX(parseFloat(e.target.value))}
                    className="sim-slider"
                  />
                </div>

                <div className="sim-control-group">
                  <div className="sim-control-label">
                    <span>Weight Coefficient (w)</span>
                    <code>{paramW.toFixed(2)}</code>
                  </div>
                  <input
                    type="range"
                    min="-4"
                    max="4"
                    step="0.1"
                    value={paramW}
                    onChange={(e) => setParamW(parseFloat(e.target.value))}
                    className="sim-slider"
                  />
                </div>

                <div className="sim-control-group">
                  <div className="sim-control-label">
                    <span>Bias / Intercept Offset (b)</span>
                    <code>{paramB.toFixed(2)}</code>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={paramB}
                    onChange={(e) => setParamB(parseFloat(e.target.value))}
                    className="sim-slider"
                  />
                </div>

                <button
                  type="button"
                  className="sim-reset-btn"
                  onClick={() => {
                    setParamW(1.5);
                    setParamB(0.5);
                    setParamX(2.0);
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Reset to Defaults</span>
                </button>
              </div>

              {/* Dynamic Calculations Readout */}
              <div className="universal-sim__readout">
                <h4 className="sim-readout__title">Calculated Intermediate Values</h4>

                <div className="sim-metric-cards">
                  <div className="sim-metric-card">
                    <span className="sim-metric-name">Affine Linear Score (z = wx + b)</span>
                    <strong className="sim-metric-val">{fallbackResult.linear.toFixed(3)}</strong>
                    <span className="sim-metric-sub">
                      ({paramW.toFixed(1)} × {paramX.toFixed(1)}) + {paramB.toFixed(1)}
                    </span>
                  </div>

                  <div className="sim-metric-card sim-metric-card--emerald">
                    <span className="sim-metric-name">Sigmoid Probability σ(z)</span>
                    <strong className="sim-metric-val">
                      {(fallbackResult.sigmoid * 100).toFixed(1)}%
                    </strong>
                    <span className="sim-metric-sub">
                      Mapped non-linear confidence interval
                    </span>
                  </div>

                  <div className="sim-metric-card sim-metric-card--sky">
                    <span className="sim-metric-name">Rectified Unit ReLU(z)</span>
                    <strong className="sim-metric-val">{fallbackResult.relu.toFixed(3)}</strong>
                    <span className="sim-metric-sub">
                      max(0, {fallbackResult.linear.toFixed(2)})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Dedicated Tool Launchers Bar */}
        {(labId || mathTopicId || insideModelTab || breakItScenario || whatIfExp || evolutionTarget) && (
          <div className="interactive-viz-launchers">
            <span className="launchers-label">
              <Sparkles size={14} />
              Open In Advanced Interactive Suites:
            </span>
            <div className="launchers-buttons">
              {labId && (
                <Button
                  icon={FlaskConical}
                  onClick={() => navigate(`/laboratory?lab=${labId}`)}
                  className="launcher-btn"
                >
                  Launch in AI Laboratory
                </Button>
              )}
              {mathTopicId && (
                <Button
                  icon={Calculator}
                  onClick={() => navigate(`/mathematics?topic=${mathTopicId}`)}
                  className="launcher-btn"
                >
                  Launch Interactive Math Lab
                </Button>
              )}
              {insideModelTab && (
                <Button
                  icon={Eye}
                  onClick={() => navigate(`/inside-model?tab=${insideModelTab}`)}
                  className="launcher-btn"
                >
                  Inside the Model Studio
                </Button>
              )}
              {breakItScenario && (
                <Button
                  icon={Hammer}
                  onClick={() => navigate(`/break-it?scenario=${breakItScenario}`)}
                  className="launcher-btn"
                >
                  Break-It Lab Scenario
                </Button>
              )}
              {whatIfExp && (
                <Button
                  variant="secondary"
                  icon={HelpCircle}
                  onClick={() => navigate(`/what-if?exp=${whatIfExp}`)}
                  className="launcher-btn"
                >
                  What-If Studio
                </Button>
              )}
              {evolutionTarget && (
                <Button
                  variant="secondary"
                  icon={Dna}
                  onClick={() =>
                    navigate(
                      `/evolution?track=${evolutionTarget.track}&node=${evolutionTarget.node}`
                    )
                  }
                  className="launcher-btn"
                >
                  Evolution Story
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
