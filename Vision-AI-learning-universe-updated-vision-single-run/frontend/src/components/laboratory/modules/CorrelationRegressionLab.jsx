import { useState, useEffect, useCallback, useMemo } from 'react';
import { runPolynomialRegressionLab, fetchLossSurfaceLab } from '../../../api/client';
import LabGraphEngine from '../engine/LabGraphEngine';
import LabMetricsStrip from '../engine/LabMetricsStrip';
import LabExplanationPanel from '../engine/LabExplanationPanel';
import LabPresetSelector from '../engine/LabPresetSelector';
import DualEquationBar from '../engine/DualEquationBar';
import VariableInfoWrapper from '../engine/VariableInfoPopover';
import { Box, Layers, Sliders } from 'lucide-react';
import './CorrelationRegressionLab.css';

const DEFAULT_POINTS = [
  [-2.5, -3.2],
  [-2.0, -1.8],
  [-1.5, -0.4],
  [-1.0, 0.5],
  [-0.5, 0.2],
  [0.0, 0.0],
  [0.5, 0.8],
  [1.0, 1.9],
  [1.5, 3.8],
  [2.0, 7.2],
  [2.5, 11.5],
];

const PRESETS = [
  {
    id: 'linear-fit',
    title: 'Linear Baseline (Degree 1)',
    degree: 1,
    regType: 'none',
    alpha: 0.0,
  },
  {
    id: 'quadratic-underfit',
    title: 'Curved Dataset (Degree 2 Fit)',
    degree: 2,
    regType: 'none',
    alpha: 0.0,
  },
  {
    id: 'overfitting-wiggle',
    title: 'Severe Overfitting (Degree 6)',
    degree: 6,
    regType: 'none',
    alpha: 0.0,
  },
  {
    id: 'ridge-regularized',
    title: 'Ridge L2 Regularized (Degree 6, α=2.5)',
    degree: 6,
    regType: 'ridge',
    alpha: 2.5,
  },
];

/**
 * CorrelationRegressionLab
 * Interactive Polynomial, Ridge, Lasso Regression and 3D MSE Loss Surface.
 */
export default function CorrelationRegressionLab() {
  const [points, setPoints] = useState(DEFAULT_POINTS);
  const [degree, setDegree] = useState(2);
  const [regType, setRegType] = useState('none');
  const [alpha, setAlpha] = useState(0.0);
  const [showLossSurface, setShowLossSurface] = useState(false);
  const [activePreset, setActivePreset] = useState('quadratic-underfit');

  const [polyResult, setPolyResult] = useState(null);
  const [surfaceResult, setSurfaceResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const executeRegression = useCallback(async () => {
    setLoading(true);
    try {
      const res = await runPolynomialRegressionLab(points, degree, regType, alpha);
      setPolyResult(res);

      if (showLossSurface) {
        const surf = await fetchLossSurfaceLab(points);
        setSurfaceResult(surf);
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [points, degree, regType, alpha, showLossSurface]);

  useEffect(() => {
    const timer = setTimeout(executeRegression, 150);
    return () => clearTimeout(timer);
  }, [executeRegression]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setDegree(preset.degree);
    setRegType(preset.regType);
    setAlpha(preset.alpha);
  };

  const chartTraces = useMemo(() => {
    // 3D Loss Bowl Surface view
    if (showLossSurface && surfaceResult) {
      return [
        {
          type: 'surface',
          x: surfaceResult.w_grid,
          y: surfaceResult.b_grid,
          z: surfaceResult.z_surface,
          colorscale: 'Viridis',
          contours: {
            z: { show: true, usecolormap: true, highlightcolor: '#38BDF8', project: { z: true } },
          },
        },
        {
          type: 'scatter3d',
          mode: 'markers+text',
          x: [surfaceResult.optimum.w],
          y: [surfaceResult.optimum.b],
          z: [surfaceResult.optimum.min_loss],
          text: ['OLS Optimum'],
          marker: { color: '#EF4444', size: 8 },
        },
      ];
    }

    if (!polyResult) return [];

    const xPts = points.map((p) => p[0]);
    const yPts = points.map((p) => p[1]);

    const traces = [
      // Actual Observations
      {
        x: xPts,
        y: yPts,
        mode: 'markers',
        type: 'scatter',
        name: 'Observations',
        marker: { color: '#38BDF8', size: 9, line: { color: '#0284C7', width: 1.5 } },
      },
      // Fitted Polynomial Curve
      {
        x: polyResult.smooth_curve.x,
        y: polyResult.smooth_curve.y,
        mode: 'lines',
        type: 'scatter',
        name: `Fit (Degree ${degree} ${regType !== 'none' ? `+ ${regType}` : ''})`,
        line: { color: '#FACC15', width: 3 },
      },
    ];

    // Residual error drop lines
    if (polyResult.residuals) {
      for (const r of polyResult.residuals) {
        traces.push({
          x: [r.x, r.x],
          y: [r.y_actual, r.y_pred],
          mode: 'lines',
          type: 'scatter',
          showlegend: false,
          hoverinfo: 'none',
          line: { color: 'rgba(239, 68, 68, 0.45)', width: 1.5, dash: 'dot' },
        });
      }
    }

    return traces;
  }, [points, polyResult, showLossSurface, surfaceResult, degree, regType]);

  const chartLayout = {
    title: {
      text: showLossSurface
        ? '3D Parameter Loss Surface MSE(w, b) — Convex Error Bowl'
        : `Polynomial Regression & Residual Deviations (Degree ${degree})`,
      font: { color: '#F8FAFC', size: 14 },
    },
    xaxis: { title: showLossSurface ? 'Weight (w)' : 'Feature Dimension (x)', gridcolor: '#1E293B' },
    yaxis: { title: showLossSurface ? 'Bias (b)' : 'Target Output (y)', gridcolor: '#1E293B' },
    scene: showLossSurface
      ? {
          xaxis: { title: 'Slope w', gridcolor: '#1E293B' },
          yaxis: { title: 'Intercept b', gridcolor: '#1E293B' },
          zaxis: { title: 'MSE Loss', gridcolor: '#1E293B' },
        }
      : undefined,
  };

  const metrics = polyResult
    ? [
        { label: 'R² Goodness of Fit', symbol: 'R²', value: polyResult.r2, color: '#38BDF8' },
        { label: 'Mean Squared Error', symbol: 'MSE', value: polyResult.mse, color: '#FACC15' },
        { label: 'Mean Absolute Error', symbol: 'MAE', value: polyResult.mae, color: '#10B981' },
        { label: 'Model Degree', symbol: 'd', value: polyResult.degree, color: '#818CF8' },
        { label: 'Penalty Norm', symbol: 'α', value: polyResult.alpha, color: '#EF4444' },
      ]
    : [];

  const { defaultEqTex, liveEqTex, eqNote } = useMemo(() => {
    const regLabel =
      regType === 'ridge'
        ? `+ ${alpha.toFixed(2)} \\|w\\|_2^2`
        : regType === 'lasso'
          ? `+ ${alpha.toFixed(2)} \\|w\\|_1`
          : '';
    return {
      defaultEqTex: '\\min_w \\|y - X w\\|^2 + \\alpha \\mathcal{R}(w)',
      liveEqTex: `\\min_w \\|y - X_{d=${degree}} w\\|^2 ${regLabel}`,
      eqNote:
        regType === 'none'
          ? `Unregularized polynomial fitting of degree d=${degree}. High degrees increase model variance.`
          : `${regType === 'ridge' ? 'Ridge (L2)' : 'Lasso (L1)'} regularization with shrinkage penalty α=${alpha.toFixed(2)}.`,
    };
  }, [degree, regType, alpha]);

  return (
    <div className="corr-reg-lab-layout">
      {/* Presets */}
      <LabPresetSelector
        presets={PRESETS}
        activePresetId={activePreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* View Mode Toggle */}
      <div className="view-mode-bar">
        <button
          type="button"
          className={`btn-view-mode ${!showLossSurface ? 'btn-view-mode--active' : ''}`}
          onClick={() => setShowLossSurface(false)}
        >
          <span>2D Regression Fit &amp; Residuals</span>
        </button>
        <button
          type="button"
          className={`btn-view-mode ${showLossSurface ? 'btn-view-mode--active' : ''}`}
          onClick={() => setShowLossSurface(true)}
        >
          <Box size={14} />
          <span>3D MSE Loss Surface</span>
        </button>
      </div>

      {/* Dual Equation Bar: Default vs Live */}
      <DualEquationBar
        defaultEquation={defaultEqTex}
        liveEquation={liveEqTex}
        defaultLabel="Regularized Regression Objective"
        liveLabel="Current Hypothesis Complexity"
        note={eqNote}
      />

      {/* Main Chart */}
      <LabGraphEngine
        chartId="poly-reg-chart"
        data={chartTraces}
        layout={chartLayout}
        is3D={showLossSurface}
        height="440px"
      />

      {/* Hyperparameter Sliders */}
      {!showLossSurface && (
        <div className="reg-sliders-panel">
          <div className="reg-slider-grid">
            <div className="reg-slider-control">
              <div className="reg-slider-label">
                <VariableInfoWrapper variableKey="degree" label="Polynomial Degree">
                  <span style={{ cursor: 'pointer' }}>Polynomial Degree (1 = Linear, &gt;3 = High Capacity)</span>
                </VariableInfoWrapper>
                <span className="slider-val">Degree {degree}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={degree}
                onChange={(e) => setDegree(parseInt(e.target.value, 10))}
              />
            </div>

            <div className="reg-slider-control">
              <div className="reg-slider-label">
                <span>Regularization Type</span>
                <span className="slider-val">{regType.toUpperCase()}</span>
              </div>
              <div className="reg-pill-group">
                {['none', 'ridge', 'lasso'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`reg-type-btn ${regType === t ? 'reg-type-btn--active' : ''}`}
                    onClick={() => setRegType(t)}
                  >
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {regType !== 'none' && (
            <div className="reg-slider-control" style={{ marginTop: '10px' }}>
              <div className="reg-slider-label">
                <span>Regularization Strength (α Alpha penalty)</span>
                <span className="slider-val">{alpha.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={10.0}
                step={0.1}
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
              />
            </div>
          )}
        </div>
      )}

      <LabMetricsStrip metrics={metrics} />
    </div>
  );
}
