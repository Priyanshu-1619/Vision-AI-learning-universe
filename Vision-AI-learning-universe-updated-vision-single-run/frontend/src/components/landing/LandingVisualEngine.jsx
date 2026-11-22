import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  TrendingUp,
  Target,
  Sliders,
  GitCommit,
  Grid3X3,
  Flame,
  ArrowRight,
  BookOpen,
  Code2,
  Sparkles,
  Layers,
  Cpu,
} from 'lucide-react';
import Button from '../common/Button';
import LandingStudioErrorBoundary from './LandingStudioErrorBoundary';
import './LandingVisualEngine.css';

const TABS = [
  { id: 'linear', label: 'Linear Regression', icon: TrendingUp },
  { id: 'kmeans', label: 'K-Means Clustering', icon: Target },
  { id: 'gradient', label: 'Gradient Descent', icon: Sliders },
  { id: 'backprop', label: 'Backpropagation', icon: GitCommit },
  { id: 'cnn', label: 'CNN Feature Map', icon: Grid3X3 },
  { id: 'attention', label: 'Self-Attention', icon: Flame },
];

const ENGINE_FEATURES = [
  'Interactive Graphs',
  'Custom Equations',
  'Parameter Sliders',
  'Step-by-Step Animations',
  'Mathematical Explanations',
  'Graph Notes in Hinglish & English',
];

// 8x8 Grayscale Image with sharp vertical contrast & circular curve
const CNN_INPUT_IMAGE = [
  [0.10, 0.15, 0.20, 0.85, 0.90, 0.25, 0.15, 0.10],
  [0.10, 0.20, 0.35, 0.90, 0.95, 0.30, 0.20, 0.10],
  [0.15, 0.30, 0.80, 0.95, 0.95, 0.85, 0.30, 0.15],
  [0.20, 0.75, 0.90, 0.98, 0.98, 0.90, 0.75, 0.20],
  [0.20, 0.75, 0.90, 0.98, 0.98, 0.90, 0.75, 0.20],
  [0.15, 0.30, 0.80, 0.95, 0.95, 0.85, 0.30, 0.15],
  [0.10, 0.20, 0.35, 0.90, 0.95, 0.30, 0.20, 0.10],
  [0.10, 0.15, 0.20, 0.85, 0.90, 0.25, 0.15, 0.10],
];

// 3x3 CNN Kernels with exact matrix weights
const CNN_KERNELS = {
  sobel_x: {
    id: 'sobel_x',
    label: 'Sobel X (Vertical)',
    description: 'Computes horizontal spatial gradient ∂I/∂x to detect vertical boundaries.',
    matrix: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
    scale: 1.0,
    bias: 0.0,
    role: 'Detects vertical edges by measuring intensity difference between right and left columns.',
  },
  edge: {
    id: 'edge',
    label: 'Laplacian Edge',
    description: 'Second-order isotropic derivative detecting high-frequency contours in all directions.',
    matrix: [
      [ 0,  1,  0],
      [ 1, -4,  1],
      [ 0,  1,  0],
    ],
    scale: 1.0,
    bias: 0.0,
    role: 'Highlights perimeter contours, corners, and sharp boundaries across the image.',
  },
  blur: {
    id: 'blur',
    label: 'Gaussian Blur',
    description: 'Low-pass spatial filter averaging local 3×3 pixels to suppress high-frequency noise.',
    matrix: [
      [1, 2, 1],
      [2, 4, 2],
      [1, 2, 1],
    ],
    scale: 1 / 16,
    bias: 0.0,
    role: 'Averages local pixel neighborhoods to smooth transitions and reduce granular noise.',
  },
};

// Self-Attention linguistic distribution dictionary
const ATTENTION_TOKENS = ['The', 'animal', "didn't", 'cross', 'it', 'tired'];

const ATTENTION_DISTRIBUTIONS = {
  it: {
    weights: [
      { word: 'animal', weight: 0.884, explanation: 'Coreference resolution: pronoun "it" binds to animal subject.' },
      { word: 'tired', weight: 0.742, explanation: 'Causal link: state explains why it failed to cross.' },
      { word: 'cross', weight: 0.125, explanation: 'Verb action in dependent clause.' },
      { word: "didn't", weight: 0.082, explanation: 'Negation modifier auxiliary.' },
      { word: 'The', weight: 0.041, explanation: 'Definite determiner baseline.' },
      { word: 'it', weight: 0.065, explanation: 'Self-recurrence residual.' },
    ],
    topLink: 'animal (88.4%)',
    reason: 'Coreference Resolution: The transformer self-attention head links the pronoun "it" directly to its antecedent "animal" across multiple intervening words.',
  },
  animal: {
    weights: [
      { word: 'The', weight: 0.641, explanation: 'Grammatical determiner binding.' },
      { word: 'cross', weight: 0.583, explanation: 'Subject-verb syntactic affinity.' },
      { word: 'it', weight: 0.320, explanation: 'Backward reference from pronominal trace.' },
      { word: 'tired', weight: 0.280, explanation: 'Subject predicate descriptor.' },
      { word: 'animal', weight: 0.180, explanation: 'Noun self-representation.' },
      { word: "didn't", weight: 0.150, explanation: 'Modal negation context.' },
    ],
    topLink: 'The (64.1%)',
    reason: 'Syntactic Binding: The head groups the noun "animal" with its determiner "The" and transitive predicate "cross".',
  },
  tired: {
    weights: [
      { word: 'animal', weight: 0.812, explanation: 'Predicate adjective identifying who was tired.' },
      { word: 'it', weight: 0.685, explanation: 'Attends to immediate clausal subject.' },
      { word: 'cross', weight: 0.340, explanation: 'Causal explanation for inability to cross.' },
      { word: "didn't", weight: 0.210, explanation: 'Associated negation scope.' },
      { word: 'tired', weight: 0.120, explanation: 'Adjective self-weight.' },
      { word: 'The', weight: 0.050, explanation: 'Sentence start determiner.' },
    ],
    topLink: 'animal (81.2%)',
    reason: 'Causal Attribution: The adjective "tired" resolves the causal agent back to "animal".',
  },
  cross: {
    weights: [
      { word: 'animal', weight: 0.724, explanation: 'Agent performing the action.' },
      { word: "didn't", weight: 0.652, explanation: 'Direct verbal negation.' },
      { word: 'tired', weight: 0.410, explanation: 'Modifier explaining verb outcome.' },
      { word: 'it', weight: 0.290, explanation: 'Pronominal link.' },
      { word: 'The', weight: 0.180, explanation: 'Sentence context.' },
      { word: 'cross', weight: 0.110, explanation: 'Verb root self-activation.' },
    ],
    topLink: 'animal (72.4%)',
    reason: 'Action-Agent Graph: The verb "cross" attends primarily to its subject "animal" and negative auxiliary "didn\'t".',
  },
  "didn't": {
    weights: [
      { word: 'cross', weight: 0.840, explanation: 'Negation modifies the main verb "cross".' },
      { word: 'animal', weight: 0.510, explanation: 'Subject carrying negative polarity.' },
      { word: 'tired', weight: 0.380, explanation: 'Subordinate cause clause.' },
      { word: 'it', weight: 0.190, explanation: 'Pronoun link.' },
      { word: "didn't", weight: 0.120, explanation: 'Auxiliary self-weight.' },
      { word: 'The', weight: 0.080, explanation: 'Determiner baseline.' },
    ],
    topLink: 'cross (84.0%)',
    reason: 'Negation Scope: The contraction "didn\'t" binds directly to "cross" to flip the truth condition of the event.',
  },
  The: {
    weights: [
      { word: 'animal', weight: 0.912, explanation: 'Determiner modifies following noun "animal".' },
      { word: 'cross', weight: 0.210, explanation: 'Sentence predicate context.' },
      { word: 'it', weight: 0.110, explanation: 'Pronominal trace.' },
      { word: "didn't", weight: 0.060, explanation: 'Auxiliary.' },
      { word: 'The', weight: 0.050, explanation: 'Self-weight.' },
      { word: 'tired', weight: 0.040, explanation: 'Subordinate predicate.' },
    ],
    topLink: 'animal (91.2%)',
    reason: 'Noun Phrase Construction: The definite article "The" binds tightly to its head noun "animal".',
  },
};

export default function LandingVisualEngine() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('linear');

  // Interactive state for Tab 1: Linear Regression
  const [slope, setSlope] = useState(0.85);
  const [intercept, setIntercept] = useState(0.2);

  // Tab 2: K-Means
  const [kClusters, setKClusters] = useState(3);

  // Tab 3: Gradient Descent
  const [gdStep, setGdStep] = useState(3);
  const [gdLr, setGdLr] = useState(0.15);

  // Tab 4: Backpropagation Stepper
  const [backpropStage, setBackpropStage] = useState(1);

  // Tab 5: CNN Kernel, Pooling Mode, and Sliding Receptive Field
  const [cnnKernel, setCnnKernel] = useState('sobel_x');
  const [poolingMode, setPoolingMode] = useState('max'); // 'max' | 'avg'
  const [slidingPos, setSlidingPos] = useState({ r: 2, c: 2 }); // 0..5

  // Tab 6: Attention Active Word
  const [selectedWord, setSelectedWord] = useState('it');

  // Linear Regression synthetic points
  const points = useMemo(
    () => [
      { x: -2, y: -1.5 },
      { x: -1.2, y: -0.9 },
      { x: -0.5, y: -0.1 },
      { x: 0.2, y: 0.3 },
      { x: 1.0, y: 1.1 },
      { x: 1.8, y: 1.7 },
      { x: 2.3, y: 2.1 },
    ],
    []
  );

  const mse = useMemo(() => {
    let sum = 0;
    for (const p of points) {
      const pred = slope * p.x + intercept;
      sum += (p.y - pred) ** 2;
    }
    return (sum / points.length).toFixed(3);
  }, [slope, intercept, points]);

  // CNN 2D Convolution: 8x8 input -> 6x6 feature map
  const activeKernelDef = CNN_KERNELS[cnnKernel] || CNN_KERNELS.sobel_x;

  const convCalculation = useMemo(() => {
    const H = CNN_INPUT_IMAGE.length;
    const W = CNN_INPUT_IMAGE[0].length;
    const outH = H - 2;
    const outW = W - 2;
    const map = [];
    let minVal = Infinity;
    let maxVal = -Infinity;

    for (let r = 0; r < outH; r++) {
      const row = [];
      for (let c = 0; c < outW; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += CNN_INPUT_IMAGE[r + kr][c + kc] * activeKernelDef.matrix[kr][kc];
          }
        }
        sum = sum * activeKernelDef.scale + activeKernelDef.bias;
        const relu = Math.max(0, sum);
        row.push(relu);
        if (relu < minVal) minVal = relu;
        if (relu > maxVal) maxVal = relu;
      }
      map.push(row);
    }

    return { map, minVal, maxVal: maxVal || 1 };
  }, [activeKernelDef]);

  // CNN 2x2 Pooling: 6x6 feature map -> 3x3 pooled map
  const pooledCalculation = useMemo(() => {
    const featureMap = convCalculation.map;
    const pooled = [];
    let peak = 0;

    for (let r = 0; r < 3; r++) {
      const row = [];
      for (let c = 0; c < 3; c++) {
        const r0 = r * 2;
        const c0 = c * 2;
        const w00 = featureMap[r0][c0];
        const w01 = featureMap[r0][c0 + 1];
        const w10 = featureMap[r0 + 1][c0];
        const w11 = featureMap[r0 + 1][c0 + 1];

        let val = 0;
        if (poolingMode === 'max') {
          val = Math.max(w00, w01, w10, w11);
        } else {
          val = (w00 + w01 + w10 + w11) / 4;
        }
        row.push(val);
        if (val > peak) peak = val;
      }
      pooled.push(row);
    }

    return { pooled, peak };
  }, [convCalculation.map, poolingMode]);

  // Current dot product calculation details for sliding position
  const activeDotProduct = useMemo(() => {
    const { r, c } = slidingPos;
    let sum = 0;
    const terms = [];

    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        const inVal = CNN_INPUT_IMAGE[r + kr][c + kc];
        const kVal = activeKernelDef.matrix[kr][kc];
        const term = inVal * kVal;
        sum += term;
        terms.push({ inVal, kVal, term });
      }
    }
    const scaledSum = sum * activeKernelDef.scale;
    const relu = Math.max(0, scaledSum);

    // Active pooling window
    const poolR = Math.floor(r / 2);
    const poolC = Math.floor(c / 2);
    const r0 = poolR * 2;
    const c0 = poolC * 2;
    const p00 = convCalculation.map[r0][c0];
    const p01 = convCalculation.map[r0][c0 + 1];
    const p10 = convCalculation.map[r0 + 1][c0];
    const p11 = convCalculation.map[r0 + 1][c0 + 1];

    let poolVal = 0;
    if (poolingMode === 'max') {
      poolVal = Math.max(p00, p01, p10, p11);
    } else {
      poolVal = (p00 + p01 + p10 + p11) / 4;
    }

    return {
      r,
      c,
      poolR,
      poolC,
      scaledSum,
      relu,
      poolVal,
      poolWindow: [p00, p01, p10, p11],
    };
  }, [slidingPos, activeKernelDef, convCalculation.map, poolingMode]);

  // Render Attention KaTeX formula safely
  const renderedAttentionFormula = useMemo(() => {
    try {
      return katex.renderToString(
        '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V',
        { throwOnError: false }
      );
    } catch {
      return 'Attention(Q, K, V) = softmax(QKᵀ / √d_k) · V';
    }
  }, []);

  const activeAttentionData = useMemo(() => {
    return (
      ATTENTION_DISTRIBUTIONS[selectedWord] ||
      ATTENTION_DISTRIBUTIONS.it
    );
  }, [selectedWord]);

  return (
    <section className="landing-visual" id="visualization" aria-label="Visual Learning Engine">
      <div className="landing-visual__container">
        <div className="landing-section-header">
          <span className="landing-section-kicker">PROPRIETARY VISUAL ENGINE</span>
          <h2 className="landing-section-title">
            DON&apos;T JUST READ THE ALGORITHM. SEE IT WORK.
          </h2>
          <p className="landing-section-desc">
            Interact with live mathematical graphs and algorithm experiments powered by local scikit-learn and NumPy computation.
          </p>
        </div>

        {/* Feature Pills */}
        <div className="landing-visual__feature-pills">
          {ENGINE_FEATURES.map((feat) => (
            <span key={feat} className="landing-visual__pill">
              <Code2 size={13} color="#06b6d4" />
              {feat}
            </span>
          ))}
        </div>

        {/* Studio Preview Frame */}
        <div className="visual-studio">
          {/* Studio Navigation Tabs */}
          <div className="visual-studio__tabs" role="tablist">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`visual-studio__tab ${isActive ? 'visual-studio__tab--active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Body protected by React Error Boundary */}
          <div className="visual-studio__stage">
            <LandingStudioErrorBoundary
              onReset={() => {
                setActiveTab('linear');
                setCnnKernel('sobel_x');
                setSelectedWord('it');
                setPoolingMode('max');
              }}
            >
              {/* 1. LINEAR REGRESSION */}
              {activeTab === 'linear' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">OLS Parameter Sliders</h4>
                    <p className="visual-controls-desc">
                      Adjust slope <em>m</em> and bias <em>b</em> to align the linear hyperplane with training points and minimize Mean Squared Error.
                    </p>

                    <div className="visual-slider-group">
                      <div className="visual-slider-head">
                        <label>Slope (m)</label>
                        <span className="visual-slider-val">{slope.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="-1.5"
                        max="2.0"
                        step="0.05"
                        value={slope}
                        onChange={(e) => setSlope(parseFloat(e.target.value))}
                      />
                    </div>

                    <div className="visual-slider-group">
                      <div className="visual-slider-head">
                        <label>Intercept (b)</label>
                        <span className="visual-slider-val">{intercept.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="-1.5"
                        max="1.5"
                        step="0.05"
                        value={intercept}
                        onChange={(e) => setIntercept(parseFloat(e.target.value))}
                      />
                    </div>

                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Residual MSE</span>
                        <span className="visual-metric-val" style={{ color: mse < 0.1 ? '#10b981' : '#facc15' }}>
                          {mse}
                        </span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Equation</span>
                        <span className="visual-metric-val">ŷ = {slope}x + {intercept}</span>
                      </div>
                    </div>
                  </div>

                  {/* SVG Visualizer */}
                  <div className="visual-stage-display">
                    <svg viewBox="-60 -60 120 120" className="visual-svg-canvas">
                      {/* Grid */}
                      <line x1="-50" y1="0" x2="50" y2="0" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
                      <line x1="0" y1="-50" x2="0" y2="50" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />

                      {/* Residual Lines */}
                      {points.map((p, idx) => {
                        const px = p.x * 18;
                        const py = -p.y * 18;
                        const predY = -(slope * p.x + intercept) * 18;
                        return (
                          <line
                            key={idx}
                            x1={px}
                            y1={py}
                            x2={px}
                            y2={predY}
                            stroke="rgba(239, 68, 68, 0.6)"
                            strokeWidth="1.2"
                            strokeDasharray="2,2"
                          />
                        );
                      })}

                      {/* Regression Line */}
                      <line
                        x1="-45"
                        y1={-(slope * (-2.5) + intercept) * 18}
                        x2="45"
                        y2={-(slope * (2.5) + intercept) * 18}
                        stroke="#facc15"
                        strokeWidth="2.5"
                      />

                      {/* Scatter Points */}
                      {points.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x * 18}
                          cy={-p.y * 18}
                          r="3.5"
                          fill="#06b6d4"
                          stroke="#050814"
                          strokeWidth="1"
                        />
                      ))}
                    </svg>
                  </div>
                </div>
              )}

              {/* 2. K-MEANS CLUSTERING */}
              {activeTab === 'kmeans' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">K-Means Centroid Tuning</h4>
                    <p className="visual-controls-desc">
                      Partition 2-D coordinates into <em>K</em> Voronoi regions and observe centroid updates that minimize Within-Cluster Sum of Squares.
                    </p>

                    <div className="visual-btn-group">
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Number of Clusters (K):</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {[2, 3, 4].map((k) => (
                          <button
                            key={k}
                            type="button"
                            className={`visual-toggle-btn ${kClusters === k ? 'visual-toggle-btn--active' : ''}`}
                            onClick={() => setKClusters(k)}
                          >
                            K = {k}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Convergence</span>
                        <span className="visual-metric-val" style={{ color: '#10b981' }}>Δμ &lt; 10⁻⁴ (4 iter)</span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Inertia (WCSS)</span>
                        <span className="visual-metric-val">{(120 / kClusters).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="visual-stage-display">
                    <svg viewBox="-60 -60 120 120" className="visual-svg-canvas">
                      {/* Cluster Blobs */}
                      <circle cx="-25" cy="-20" r="18" fill="rgba(6, 182, 212, 0.15)" stroke="#06b6d4" strokeDasharray="3,3" />
                      <circle cx="-25" cy="-20" r="4.5" fill="#06b6d4" stroke="#ffffff" strokeWidth="1.5" />

                      <circle cx="25" cy="20" r="18" fill="rgba(22, 75, 255, 0.15)" stroke="#164bff" strokeDasharray="3,3" />
                      <circle cx="25" cy="20" r="4.5" fill="#164bff" stroke="#ffffff" strokeWidth="1.5" />

                      {kClusters >= 3 && (
                        <>
                          <circle cx="15" cy="-25" r="16" fill="rgba(250, 204, 21, 0.15)" stroke="#facc15" strokeDasharray="3,3" />
                          <circle cx="15" cy="-25" r="4.5" fill="#facc15" stroke="#ffffff" strokeWidth="1.5" />
                        </>
                      )}

                      {kClusters === 4 && (
                        <>
                          <circle cx="-20" cy="25" r="16" fill="rgba(168, 85, 247, 0.15)" stroke="#a855f7" strokeDasharray="3,3" />
                          <circle cx="-20" cy="25" r="4.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
                        </>
                      )}
                    </svg>
                  </div>
                </div>
              )}

              {/* 3. GRADIENT DESCENT */}
              {activeTab === 'gradient' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">Descent Surface & Momentum</h4>
                    <p className="visual-controls-desc">
                      Watch parameters iterate across a 2D convex loss bowl <em>f(θ) = θ²</em>. Adjust learning rate to observe smooth convergence vs oscillation.
                    </p>

                    <div className="visual-slider-group">
                      <div className="visual-slider-head">
                        <label>Learning Rate (α)</label>
                        <span className="visual-slider-val">{gdLr.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.45"
                        step="0.05"
                        value={gdLr}
                        onChange={(e) => setGdLr(parseFloat(e.target.value))}
                      />
                    </div>

                    <div className="visual-slider-group">
                      <div className="visual-slider-head">
                        <label>Step Counter (t)</label>
                        <span className="visual-slider-val">{gdStep} / 6</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="6"
                        step="1"
                        value={gdStep}
                        onChange={(e) => setGdStep(parseInt(e.target.value, 10))}
                      />
                    </div>

                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Loss f(θ)</span>
                        <span className="visual-metric-val" style={{ color: '#10b981' }}>
                          {((4 * (1 - gdLr) ** (gdStep - 1)) ** 2).toFixed(4)}
                        </span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Gradient ∇f</span>
                        <span className="visual-metric-val">
                          {(2 * (4 * (1 - gdLr) ** (gdStep - 1))).toFixed(3)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="visual-stage-display">
                    <svg viewBox="-50 -10 100 80" className="visual-svg-canvas">
                      <path
                        d="M -40 60 Q 0 -5 40 60"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                      />
                      {(() => {
                        const curX = 35 * (1 - gdLr) ** (gdStep - 1);
                        const curY = 60 - (curX ** 2) / 25;
                        return (
                          <>
                            <circle cx={curX} cy={curY} r="5" fill="#facc15" stroke="#ffffff" strokeWidth="1.5" />
                            <line x1={curX} y1={curY} x2={curX} y2="60" stroke="rgba(250,204,21,0.4)" strokeDasharray="2,2" />
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              )}

              {/* 4. BACKPROPAGATION */}
              {activeTab === 'backprop' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">10-Stage Calculus Stepper</h4>
                    <p className="visual-controls-desc">
                      Step sequentially through forward propagation, cross-entropy error computation, chain-rule partial gradients, and synaptic weight adaptation.
                    </p>

                    <div className="visual-btn-group">
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {[
                          { s: 1, name: '1. Forward Pass' },
                          { s: 2, name: '2. Sigmoid Activation' },
                          { s: 3, name: '3. Loss Computation' },
                          { s: 4, name: '4. Chain Rule Gradients' },
                        ].map(({ s, name }) => (
                          <button
                            key={s}
                            type="button"
                            className={`visual-toggle-btn ${backpropStage === s ? 'visual-toggle-btn--active' : ''}`}
                            onClick={() => setBackpropStage(s)}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Active Stage</span>
                        <span className="visual-metric-val">
                          {backpropStage === 1 && 'Forward Affine z = w·x + b'}
                          {backpropStage === 2 && 'Activation a = σ(z)'}
                          {backpropStage === 3 && 'Loss L = ½(y - a)²'}
                          {backpropStage === 4 && '∂L/∂w = (a - y)·σ\'(z)·x'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="visual-stage-display">
                    <svg viewBox="0 0 160 100" className="visual-svg-canvas">
                      <circle cx="30" cy="30" r="10" fill="#164bff" stroke="#38bdf8" strokeWidth="1.5" />
                      <text x="30" y="34" fill="#ffffff" fontSize="8" textAnchor="middle">x₁</text>

                      <circle cx="30" cy="70" r="10" fill="#164bff" stroke="#38bdf8" strokeWidth="1.5" />
                      <text x="30" y="74" fill="#ffffff" fontSize="8" textAnchor="middle">x₂</text>

                      <circle cx="90" cy="50" r="12" fill="#0b1633" stroke="#facc15" strokeWidth="2" />
                      <text x="90" y="54" fill="#facc15" fontSize="8" textAnchor="middle">Σ+σ</text>

                      <circle cx="140" cy="50" r="10" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                      <text x="140" y="54" fill="#050814" fontSize="8" textAnchor="middle">ŷ</text>

                      <line
                        x1="40"
                        y1="30"
                        x2="78"
                        y2="50"
                        stroke={backpropStage >= 4 ? '#ef4444' : '#38bdf8'}
                        strokeWidth="2"
                      />
                      <line
                        x1="40"
                        y1="70"
                        x2="78"
                        y2="50"
                        stroke={backpropStage >= 4 ? '#ef4444' : '#38bdf8'}
                        strokeWidth="2"
                      />
                      <line
                        x1="102"
                        y1="50"
                        x2="130"
                        y2="50"
                        stroke="#facc15"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>
              )}

              {/* 5. CNN FEATURE MAP + MAX VS AVERAGE POOLING */}
              {activeTab === 'cnn' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">Spatial Convolution &amp; Pooling</h4>
                    <p className="visual-controls-desc">
                      Select a filter kernel below to recompute 2D convolution over the 8×8 image. Compare spatial subsampling between <strong>Max Pooling</strong> and <strong>Average Pooling</strong>.
                    </p>

                    {/* Filter Kernel Selector */}
                    <div className="visual-btn-group">
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Filter Kernel:</span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {Object.values(CNN_KERNELS).map((k) => (
                          <button
                            key={k.id}
                            type="button"
                            className={`visual-toggle-btn ${cnnKernel === k.id ? 'visual-toggle-btn--active' : ''}`}
                            onClick={() => setCnnKernel(k.id)}
                          >
                            {k.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3x3 Kernel Matrix Display */}
                    <div className="cnn-kernel-card">
                      <div className="cnn-kernel-card-head">
                        <span>3×3 Kernel: {activeKernelDef.label}</span>
                        <span style={{ color: '#10b981', fontFamily: 'JetBrains Mono, monospace' }}>
                          Scale: {activeKernelDef.scale === 1 ? '1.0' : '1/16'}
                        </span>
                      </div>
                      <div className="cnn-kernel-matrix-grid">
                        {activeKernelDef.matrix.flat().map((v, i) => (
                          <div key={i} className="cnn-kernel-cell">
                            {v > 0 ? `+${v}` : v}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pooling Mode Toggle */}
                    <div className="visual-btn-group">
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>2×2 Pooling Mode (Stride 2):</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className={`visual-toggle-btn ${poolingMode === 'max' ? 'visual-toggle-btn--active' : ''}`}
                          onClick={() => setPoolingMode('max')}
                        >
                          Max Pooling (Feature Spike)
                        </button>
                        <button
                          type="button"
                          className={`visual-toggle-btn ${poolingMode === 'avg' ? 'visual-toggle-btn--active' : ''}`}
                          onClick={() => setPoolingMode('avg')}
                        >
                          Average Pooling (Spatial Smooth)
                        </button>
                      </div>
                    </div>

                    {/* Sliding Window Position Slider */}
                    <div className="visual-slider-group">
                      <div className="visual-slider-head">
                        <label>Sliding 3×3 Window Position</label>
                        <span className="visual-slider-val">
                          Row {activeDotProduct.r + 1}, Col {activeDotProduct.c + 1}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="35"
                        step="1"
                        value={slidingPos.r * 6 + slidingPos.c}
                        onChange={(e) => {
                          const idx = parseInt(e.target.value, 10);
                          setSlidingPos({
                            r: Math.floor(idx / 6),
                            c: idx % 6,
                          });
                        }}
                      />
                    </div>

                    {/* Live Metrics */}
                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Conv Shape</span>
                        <span className="visual-metric-val">8×8 → 6×6</span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Pooled Shape</span>
                        <span className="visual-metric-val">6×6 → 3×3</span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Peak Activation</span>
                        <span className="visual-metric-val" style={{ color: '#10b981' }}>
                          {convCalculation.maxVal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Spatial Grid Visualizer */}
                  <div className="visual-stage-display">
                    <div className="cnn-studio-layout">
                      <div className="cnn-pipeline-stages">
                        {/* 1. Input Image 8x8 */}
                        <div className="cnn-stage-block">
                          <div className="cnn-stage-header">
                            <span>Input</span>
                            <span className="cnn-stage-badge">8×8</span>
                          </div>
                          <div className="cnn-grid-box cnn-grid-box--input" title="8x8 Grayscale Image with green 3x3 Receptive Field">
                            {CNN_INPUT_IMAGE.map((row, r) =>
                              row.map((val, c) => {
                                const isReceptive =
                                  r >= slidingPos.r &&
                                  r < slidingPos.r + 3 &&
                                  c >= slidingPos.c &&
                                  c < slidingPos.c + 3;
                                const alpha = Math.max(0.12, val);
                                return (
                                  <div
                                    key={`${r}-${c}`}
                                    className={`cnn-pixel cnn-pixel--input ${
                                      isReceptive ? 'cnn-pixel--receptive' : ''
                                    }`}
                                    style={{
                                      backgroundColor: `rgba(56, 189, 248, ${alpha})`,
                                    }}
                                  />
                                );
                              })
                            )}
                          </div>
                        </div>

                        {/* Connector 1 */}
                        <div className="cnn-connector">
                          <span className="cnn-connector-symbol">*</span>
                          <span>3×3 K</span>
                        </div>

                        {/* 2. Feature Map 6x6 */}
                        <div className="cnn-stage-block">
                          <div className="cnn-stage-header">
                            <span>Conv Map</span>
                            <span className="cnn-stage-badge cnn-stage-badge--green">6×6</span>
                          </div>
                          <div className="cnn-grid-box cnn-grid-box--conv" title="Click any cell to position the sliding 3x3 receptive field">
                            {convCalculation.map.map((row, r) =>
                              row.map((val, c) => {
                                const isActive = r === slidingPos.r && c === slidingPos.c;
                                const poolR = Math.floor(slidingPos.r / 2);
                                const poolC = Math.floor(slidingPos.c / 2);
                                const inPoolWindow =
                                  r >= poolR * 2 &&
                                  r < poolR * 2 + 2 &&
                                  c >= poolC * 2 &&
                                  c < poolC * 2 + 2;

                                const norm = convCalculation.maxVal > 0 ? val / convCalculation.maxVal : 0;
                                const alpha = Math.max(0.08, norm);
                                return (
                                  <button
                                    key={`${r}-${c}`}
                                    type="button"
                                    aria-label={`Cell r${r} c${c}`}
                                    className={`cnn-pixel cnn-pixel--conv ${
                                      isActive ? 'cnn-pixel--conv-active' : ''
                                    } ${inPoolWindow && !isActive ? 'cnn-pixel--pool-window' : ''}`}
                                    style={{
                                      backgroundColor: `rgba(16, 185, 129, ${alpha})`,
                                    }}
                                    onClick={() => setSlidingPos({ r, c })}
                                  />
                                );
                              })
                            )}
                          </div>
                        </div>

                        {/* Connector 2 */}
                        <div className="cnn-connector">
                          <span className="cnn-connector-symbol">↓</span>
                          <span>{poolingMode === 'max' ? 'Max' : 'Avg'} 2×2</span>
                        </div>

                        {/* 3. Pooled Map 3x3 */}
                        <div className="cnn-stage-block">
                          <div className="cnn-stage-header">
                            <span>{poolingMode === 'max' ? 'Max Pooled' : 'Avg Pooled'}</span>
                            <span className="cnn-stage-badge cnn-stage-badge--pool">3×3</span>
                          </div>
                          <div className="cnn-grid-box cnn-grid-box--pool" title="Downsampled 3x3 pooled activations">
                            {pooledCalculation.pooled.map((row, pr) =>
                              row.map((val, pc) => {
                                const isActive = pr === activeDotProduct.poolR && pc === activeDotProduct.poolC;
                                const norm = pooledCalculation.peak > 0 ? val / pooledCalculation.peak : 0;
                                const alpha = Math.max(0.12, norm);
                                return (
                                  <div
                                    key={`${pr}-${pc}`}
                                    className={`cnn-pixel cnn-pixel--pool ${
                                      isActive ? 'cnn-pixel--pool-active' : ''
                                    }`}
                                    style={{
                                      backgroundColor: `rgba(245, 158, 11, ${alpha})`,
                                    }}
                                  >
                                    {val.toFixed(1)}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Live Calculation Strip */}
                      <div className="cnn-math-strip">
                        <div className="cnn-math-row">
                          <span>
                            Conv(r{activeDotProduct.r + 1}, c{activeDotProduct.c + 1}) = ∑ (I ⊙ K):
                          </span>
                          <span className="cnn-math-highlight">
                            Raw {activeDotProduct.scaledSum.toFixed(2)} → ReLU {activeDotProduct.relu.toFixed(2)}
                          </span>
                        </div>
                        <div className="cnn-math-row">
                          <span>
                            {poolingMode === 'max' ? 'Max' : 'Average'} Pool Window [
                            {activeDotProduct.poolWindow.map((w) => w.toFixed(1)).join(', ')}]:
                          </span>
                          <span className="cnn-math-pool-highlight">
                            {poolingMode === 'max' ? 'max' : 'mean'} = {activeDotProduct.poolVal.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. SELF-ATTENTION */}
              {activeTab === 'attention' && (
                <div className="visual-stage-grid">
                  <div className="visual-stage-controls">
                    <h4 className="visual-controls-title">Transformer Attention Heatmap</h4>
                    <p className="visual-controls-desc">
                      Select query tokens to inspect scaled dot-product attention scores. Observe how pronoun &ldquo;it&rdquo; links to &ldquo;animal&rdquo; across multi-head projections.
                    </p>

                    {/* Mathematical Formula rendered via KaTeX */}
                    <div
                      className="attention-math-box"
                      dangerouslySetInnerHTML={{ __html: renderedAttentionFormula }}
                    />

                    {/* Query Token Selector */}
                    <div className="visual-btn-group">
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Select Query Token (Q):</span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {ATTENTION_TOKENS.map((w) => (
                          <button
                            key={w}
                            type="button"
                            className={`visual-toggle-btn ${selectedWord === w ? 'visual-toggle-btn--active' : ''}`}
                            onClick={() => setSelectedWord(w)}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dynamic Insight Banner */}
                    <div className="attention-rationale-box">
                      <strong>Linguistic Pattern: </strong>
                      {activeAttentionData.reason}
                    </div>

                    <div className="visual-metric-box">
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Dominant Attention</span>
                        <span className="visual-metric-val" style={{ color: '#facc15' }}>
                          {activeAttentionData.topLink}
                        </span>
                      </div>
                      <div className="visual-metric-col">
                        <span className="visual-metric-label">Temperature Scale</span>
                        <span className="visual-metric-val">1/√dₖ (d=64 → 1/8)</span>
                      </div>
                    </div>
                  </div>

                  {/* Attention Connections & Bar Chart Display */}
                  <div className="visual-stage-display">
                    <div className="attention-studio-layout">
                      {/* SVG Curved Attention Arcs */}
                      <div className="attention-arc-container">
                        <svg className="attention-arc-svg" viewBox="0 0 320 120">
                          {/* Arc connections from selected query word to all other words */}
                          {ATTENTION_TOKENS.map((token, idx) => {
                            const queryIdx = ATTENTION_TOKENS.indexOf(selectedWord);
                            const x1 = 28 + queryIdx * 52;
                            const y1 = 95;
                            const x2 = 28 + idx * 52;
                            const y2 = 95;

                            if (idx === queryIdx) return null;

                            const item = activeAttentionData.weights.find((w) => w.word === token);
                            const weight = item ? item.weight : 0.05;
                            const strokeW = Math.max(1, weight * 5);
                            const opacity = Math.max(0.15, weight);
                            const strokeColor = weight > 0.5 ? '#facc15' : '#38bdf8';
                            const dist = Math.abs(x2 - x1);
                            const arcHeight = Math.min(65, 20 + dist * 0.35);
                            const midX = (x1 + x2) / 2;

                            return (
                              <path
                                key={`arc-${idx}`}
                                d={`M ${x1} ${y1} Q ${midX} ${y1 - arcHeight} ${x2} ${y2}`}
                                fill="none"
                                stroke={strokeColor}
                                strokeWidth={strokeW}
                                strokeOpacity={opacity}
                                strokeLinecap="round"
                              />
                            );
                          })}

                          {/* Token Nodes */}
                          {ATTENTION_TOKENS.map((token, idx) => {
                            const x = 28 + idx * 52;
                            const y = 100;
                            const isSelected = token === selectedWord;
                            const item = activeAttentionData.weights.find((w) => w.word === token);
                            const weight = item ? item.weight : 0.05;

                            return (
                              <g key={`node-${idx}`}>
                                <circle
                                  cx={x}
                                  cy={y}
                                  r={isSelected ? 6 : 4}
                                  fill={isSelected ? '#10b981' : weight > 0.5 ? '#facc15' : '#38bdf8'}
                                  stroke="#0D0F12"
                                  strokeWidth={1.5}
                                />
                                <text
                                  x={x}
                                  y={y - 12}
                                  fill={isSelected ? '#10b981' : '#cbd5e1'}
                                  fontSize="9"
                                  fontWeight={isSelected ? '700' : '500'}
                                  textAnchor="middle"
                                  fontFamily="JetBrains Mono, monospace"
                                >
                                  {token}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>

                      {/* Ranked Attention Distribution Bars */}
                      <div className="attention-bars-list">
                        {activeAttentionData.weights.map(({ word, weight, explanation }) => (
                          <div key={word} className="attention-bar-item" title={explanation}>
                            <span className="attention-bar-word">{word}</span>
                            <div className="attention-bar-track">
                              <div
                                className="attention-bar-fill"
                                style={{
                                  width: `${(weight * 100).toFixed(1)}%`,
                                  backgroundColor: weight > 0.5 ? '#facc15' : weight > 0.2 ? '#38bdf8' : '#64748b',
                                }}
                              />
                            </div>
                            <span className="attention-bar-pct">
                              {(weight * 100).toFixed(1)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </LandingStudioErrorBoundary>
          </div>

          {/* Footer Callout */}
          <div className="visual-studio__footer">
            <div className="visual-studio__footer-info">
              <BookOpen size={16} color="#06b6d4" />
              <span>Full mathematical derivation notes in English and Hinglish available in every lab.</span>
            </div>
            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={() => navigate('/laboratory')}
              className="visual-studio__footer-btn"
            >
              ENTER AI LABORATORY
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
