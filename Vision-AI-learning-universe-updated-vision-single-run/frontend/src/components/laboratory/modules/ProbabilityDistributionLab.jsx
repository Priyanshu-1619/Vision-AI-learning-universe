import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchDistributionLab } from '../../../api/client';
import LabGraphEngine from '../engine/LabGraphEngine';
import LabMetricsStrip from '../engine/LabMetricsStrip';
import LabExplanationPanel from '../engine/LabExplanationPanel';
import LabPresetSelector from '../engine/LabPresetSelector';
import DualEquationBar from '../engine/DualEquationBar';
import VariableInfoWrapper from '../engine/VariableInfoPopover';
import './ProbabilityDistributionLab.css';

const DIST_TYPES = [
  { id: 'normal', label: 'Normal (Gaussian)' },
  { id: 'binomial', label: 'Binomial Distribution' },
  { id: 'poisson', label: 'Poisson Distribution' },
  { id: 'clt', label: 'Central Limit Theorem' },
];

const PRESETS = [
  {
    id: 'standard-normal',
    title: 'Standard Normal (μ=0, σ=1)',
    distType: 'normal',
    params: { mu: 0, sigma: 1 },
  },
  {
    id: 'coin-flips',
    title: 'Fair Coin Flips (n=30, p=0.5)',
    distType: 'binomial',
    params: { n: 30, p: 0.5 },
  },
  {
    id: 'rare-events',
    title: 'Call Center Arrivals (λ=5)',
    distType: 'poisson',
    params: { lambda: 5 },
  },
  {
    id: 'clt-exponential',
    title: 'CLT from Exponential Skew',
    distType: 'clt',
    params: { population: 'exponential', sample_size: 35, simulations: 600 },
  },
];

/**
 * ProbabilityDistributionLab
 * Visualizes Normal, Binomial, Poisson, and Central Limit Theorem convergence.
 */
export default function ProbabilityDistributionLab() {
  const [distType, setDistType] = useState('normal');
  const [activePreset, setActivePreset] = useState('standard-normal');
  const [normalMu, setNormalMu] = useState(0);
  const [normalSigma, setNormalSigma] = useState(1);
  const [binomN, setBinomN] = useState(25);
  const [binomP, setBinomP] = useState(0.5);
  const [poissonLambda, setPoissonLambda] = useState(4);
  const [cltSampleSize, setCltSampleSize] = useState(30);

  const [distData, setDistData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchDist = useCallback(async () => {
    setLoading(true);
    let params = {};
    if (distType === 'normal') params = { mu: normalMu, sigma: normalSigma };
    else if (distType === 'binomial') params = { n: binomN, p: binomP };
    else if (distType === 'poisson') params = { lambda: poissonLambda };
    else if (distType === 'clt') params = { population: 'uniform', sample_size: cltSampleSize, simulations: 600 };

    try {
      const res = await fetchDistributionLab(distType, params);
      setDistData(res);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [distType, normalMu, normalSigma, binomN, binomP, poissonLambda, cltSampleSize]);

  useEffect(() => {
    const timer = setTimeout(fetchDist, 100);
    return () => clearTimeout(timer);
  }, [fetchDist]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setDistType(preset.distType);
    if (preset.distType === 'normal') {
      setNormalMu(preset.params.mu);
      setNormalSigma(preset.params.sigma);
    } else if (preset.distType === 'binomial') {
      setBinomN(preset.params.n);
      setBinomP(preset.params.p);
    } else if (preset.distType === 'poisson') {
      setPoissonLambda(preset.params.lambda);
    } else if (preset.distType === 'clt') {
      setCltSampleSize(preset.params.sample_size);
    }
  };

  const chartTraces = useMemo(() => {
    if (!distData) return [];

    if (distType === 'clt') {
      return [
        {
          x: distData.bin_centers,
          y: distData.empirical_density,
          type: 'bar',
          name: 'Empirical Sample Means',
          marker: { color: 'rgba(56, 189, 248, 0.65)', line: { color: '#38BDF8', width: 1 } },
        },
        {
          x: distData.bin_centers,
          y: distData.theoretical_gaussian,
          type: 'scatter',
          mode: 'lines',
          name: 'Gaussian Limit (CLT Curve)',
          line: { color: '#FACC15', width: 2.5 },
        },
      ];
    }

    if (distType === 'binomial' || distType === 'poisson') {
      return [
        {
          x: distData.x,
          y: distData.pdf,
          type: 'bar',
          name: 'Probability Mass PMF P(X = k)',
          marker: { color: 'rgba(56, 189, 248, 0.75)' },
        },
        {
          x: distData.x,
          y: distData.cdf,
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Cumulative Prob CDF P(X ≤ k)',
          yaxis: 'y2',
          line: { color: '#10B981', width: 2 },
          marker: { size: 5 },
        },
      ];
    }

    // Normal continuous
    return [
      {
        x: distData.x,
        y: distData.pdf,
        type: 'scatter',
        mode: 'lines',
        fill: 'tozeroy',
        fillcolor: 'rgba(56, 189, 248, 0.15)',
        name: 'Normal Density PDF f(x)',
        line: { color: '#38BDF8', width: 2.5 },
      },
      {
        x: distData.x,
        y: distData.cdf,
        type: 'scatter',
        mode: 'lines',
        name: 'Cumulative CDF F(x)',
        yaxis: 'y2',
        line: { color: '#10B981', width: 2, dash: 'dash' },
      },
    ];
  }, [distData, distType]);

  const chartLayout = {
    title: {
      text: `${distType.toUpperCase()} Distribution Dynamics`,
      font: { color: '#F8FAFC', size: 14 },
    },
    xaxis: { title: 'Random Variable Value (x)', gridcolor: '#1E293B' },
    yaxis: { title: 'Density / Probability Mass', gridcolor: '#1E293B' },
    yaxis2: {
      title: 'Cumulative Probability [0, 1]',
      overlaying: 'y',
      side: 'right',
      range: [0, 1.05],
      showgrid: false,
    },
    legend: { orientation: 'h', y: -0.2 },
  };

  const metrics = distData?.stats
    ? [
        { label: 'Expected Value E[X]', symbol: 'μ', value: distData.stats.mean ?? distData.stats.mean_of_means, color: '#38BDF8' },
        { label: 'Variance Var(X)', symbol: 'σ²', value: distData.stats.variance !== undefined ? Math.round(distData.stats.variance * 100) / 100 : '—', color: '#FACC15' },
        { label: 'Standard Deviation', symbol: 'σ', value: distData.stats.std ?? distData.stats.std_of_means, color: '#818CF8' },
      ]
    : [];

  const { defaultEqTex, liveEqTex, eqNote } = useMemo(() => {
    if (distType === 'normal') {
      return {
        defaultEqTex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} \\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)',
        liveEqTex: `f(x) = \\frac{1}{${normalSigma.toFixed(2)}\\sqrt{2\\pi}} \\exp\\left(-\\frac{(x - ${normalMu.toFixed(2)})^2}{2(${normalSigma.toFixed(2)})^2}\\right)`,
        eqNote: `Gaussian bell curve centered at μ=${normalMu.toFixed(2)} with scale dispersion σ=${normalSigma.toFixed(2)}.`,
      };
    }
    if (distType === 'binomial') {
      return {
        defaultEqTex: 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}',
        liveEqTex: `P(X=k) = \\binom{${binomN}}{k} (${binomP.toFixed(2)})^k (${(1 - binomP).toFixed(2)})^{${binomN}-k}`,
        eqNote: `Discrete probability of k successes in n=${binomN} Bernoulli trials with p=${binomP.toFixed(2)}.`,
      };
    }
    if (distType === 'poisson') {
      return {
        defaultEqTex: 'P(X=k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}',
        liveEqTex: `P(X=k) = \\frac{${poissonLambda}^k e^{-${poissonLambda}}}{k!}`,
        eqNote: `Rare event rate model with mean expected arrivals λ=${poissonLambda}.`,
      };
    }
    return {
      defaultEqTex: '\\sqrt{n}(\\bar{X}_n - \\mu) \\xrightarrow{d} \\mathcal{N}(0, \\sigma^2)',
      liveEqTex: `\\bar{X}_{${cltSampleSize}} \\sim \\mathcal{N}\\left(\\mu, \\frac{\\sigma^2}{${cltSampleSize}}\\right)`,
      eqNote: `Central Limit Theorem: sample means from population converge to Gaussian limit as sample size n=${cltSampleSize} increases.`,
    };
  }, [distType, normalMu, normalSigma, binomN, binomP, poissonLambda, cltSampleSize]);

  return (
    <div className="prob-dist-lab-layout">
      {/* Top Presets */}
      <LabPresetSelector
        presets={PRESETS}
        activePresetId={activePreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* Distribution Type Selector */}
      <div className="dist-type-buttons">
        {DIST_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn-dist-type ${distType === t.id ? 'btn-dist-type--active' : ''}`}
            onClick={() => setDistType(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Dual Equation Bar: Default vs Live */}
      <DualEquationBar
        defaultEquation={defaultEqTex}
        liveEquation={liveEqTex}
        defaultLabel="Standard Probability Formula"
        liveLabel="Live Parameter Realization"
        note={eqNote}
      />

      {/* Main Chart */}
      <LabGraphEngine
        chartId="prob-dist-chart"
        data={chartTraces}
        layout={chartLayout}
        height="420px"
      />

      {/* Interactive Sliders for Active Distribution */}
      <div className="dist-sliders-panel">
        {distType === 'normal' && (
          <div className="dist-slider-grid">
            <div className="dist-slider-control">
              <div className="dist-slider-label">
                <VariableInfoWrapper variableKey="mu" label="Mean (μ)">
                  <span style={{ cursor: 'pointer' }}>Mean (μ - center)</span>
                </VariableInfoWrapper>
                <span className="slider-val">{normalMu}</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.1}
                value={normalMu}
                onChange={(e) => setNormalMu(parseFloat(e.target.value))}
              />
            </div>
            <div className="dist-slider-control">
              <div className="dist-slider-label">
                <VariableInfoWrapper variableKey="sigma" label="Std Dev (σ)">
                  <span style={{ cursor: 'pointer' }}>Std Dev (σ - width)</span>
                </VariableInfoWrapper>
                <span className="slider-val">{normalSigma}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.1}
                value={normalSigma}
                onChange={(e) => setNormalSigma(parseFloat(e.target.value))}
              />
            </div>
          </div>
        )}

        {distType === 'binomial' && (
          <div className="dist-slider-grid">
            <div className="dist-slider-control">
              <div className="dist-slider-label">
                <span>Trials (n)</span>
                <span className="slider-val">{binomN}</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={1}
                value={binomN}
                onChange={(e) => setBinomN(parseInt(e.target.value, 10))}
              />
            </div>
            <div className="dist-slider-control">
              <div className="dist-slider-label">
                <span>Success Probability (p)</span>
                <span className="slider-val">{binomP}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={binomP}
                onChange={(e) => setBinomP(parseFloat(e.target.value))}
              />
            </div>
          </div>
        )}

        {distType === 'poisson' && (
          <div className="dist-slider-control">
            <div className="dist-slider-label">
              <span>Arrival Rate (λ lambda)</span>
              <span className="slider-val">{poissonLambda}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={20}
              step={0.5}
              value={poissonLambda}
              onChange={(e) => setPoissonLambda(parseFloat(e.target.value))}
            />
          </div>
        )}

        {distType === 'clt' && (
          <div className="dist-slider-control">
            <div className="dist-slider-label">
              <span>Sample Batch Size (n per average)</span>
              <span className="slider-val">{cltSampleSize}</span>
            </div>
            <input
              type="range"
              min={2}
              max={80}
              step={1}
              value={cltSampleSize}
              onChange={(e) => setCltSampleSize(parseInt(e.target.value, 10))}
            />
          </div>
        )}
      </div>

      <LabMetricsStrip metrics={metrics} />
    </div>
  );
}
