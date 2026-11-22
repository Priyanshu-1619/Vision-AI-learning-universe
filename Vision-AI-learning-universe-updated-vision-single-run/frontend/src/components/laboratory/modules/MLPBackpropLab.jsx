import { useState, useEffect, useCallback, useMemo } from 'react';
import { runMLPStepperLab } from '../../../api/client';
import LabGraphEngine from '../engine/LabGraphEngine';
import LabMetricsStrip from '../engine/LabMetricsStrip';
import LabAnimationController from '../engine/LabAnimationController';
import LabPresetSelector from '../engine/LabPresetSelector';
import LabExplanationPanel from '../engine/LabExplanationPanel';
import { Activity, Layers, Zap, AlertCircle } from 'lucide-react';
import './MLPBackpropLab.css';

const PRESETS = [
  {
    id: 'relu-balanced',
    title: 'ReLU 4-Layer Network (Healthy Gradients)',
    activation: 'relu',
    layerSizes: [2, 5, 4, 1],
    target: 1.0,
  },
  {
    id: 'vanishing-sigmoid',
    title: 'Vanishing Gradients (Deep Sigmoid)',
    activation: 'sigmoid',
    layerSizes: [2, 6, 6, 5, 1],
    target: 0.9,
  },
  {
    id: 'tanh-symmetric',
    title: 'Tanh Zero-Centered Network',
    activation: 'tanh',
    layerSizes: [2, 4, 3, 1],
    target: 0.8,
  },
];

/**
 * MLPBackpropLab
 * Interactive Multi-Layer Perceptron Forward & Backward Propagation Stepper.
 * Visually displays neuron activations, synaptic weights, and backpropagated gradient norms.
 */
export default function MLPBackpropLab() {
  const [activation, setActivation] = useState('relu');
  const [layerSizes, setLayerSizes] = useState([2, 5, 4, 1]);
  const [learningRate, setLearningRate] = useState(0.05);
  const [targetVal, setTargetVal] = useState(1.0);
  const [currentStep, setCurrentStep] = useState(0); // 0 = forward, 1 = backward
  const [activePreset, setActivePreset] = useState('relu-balanced');

  const [mlpResult, setMlpResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const computeNetwork = useCallback(async () => {
    setLoading(true);
    try {
      const res = await runMLPStepperLab({
        xInput: [0.6, -0.4],
        target: targetVal,
        layerSizes,
        activation,
        learningRate,
      });
      setMlpResult(res);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [targetVal, layerSizes, activation, learningRate]);

  useEffect(() => {
    const timer = setTimeout(computeNetwork, 150);
    return () => clearTimeout(timer);
  }, [computeNetwork]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setActivation(preset.activation);
    setLayerSizes(preset.layerSizes);
    setTargetVal(preset.target);
  };

  // Build Layer Node Diagram coordinates
  const chartTraces = useMemo(() => {
    if (!mlpResult) return [];

    const traces = [];
    const nodeX = [];
    const nodeY = [];
    const nodeTexts = [];
    const nodeColors = [];

    const maxNodesInLayer = Math.max(...layerSizes);

    // 1. Calculate Node Coordinates
    const coords = [];
    layerSizes.forEach((nNodes, layerIdx) => {
      const layerCoords = [];
      const ySpacing = 3 / Math.max(1, nNodes - 1 || 1);
      const yOffset = -((nNodes - 1) * ySpacing) / 2;

      for (let nodeIdx = 0; nodeIdx < nNodes; nodeIdx++) {
        const x = layerIdx * 2.5;
        const y = yOffset + nodeIdx * ySpacing;
        layerCoords.push({ x, y });

        nodeX.push(x);
        nodeY.push(y);

        const actVal = mlpResult.layer_activations?.[layerIdx]?.[nodeIdx] ?? 0;
        nodeTexts.push(`L${layerIdx + 1}N${nodeIdx + 1}: ${actVal.toFixed(2)}`);

        // Color based on activation
        nodeColors.push(actVal > 0 ? '#38BDF8' : '#334155');
      }
      coords.push(layerCoords);
    });

    // 2. Synaptic connections between layers
    for (let l = 0; l < coords.length - 1; l++) {
      const gradNorm = mlpResult.layer_gradients?.[l]?.weight_gradient_norm || 0.1;
      const isVanishing = activation === 'sigmoid' && gradNorm < 0.005;

      for (const src of coords[l]) {
        for (const dst of coords[l + 1]) {
          traces.push({
            type: 'scatter',
            mode: 'lines',
            x: [src.x, dst.x],
            y: [src.y, dst.y],
            showlegend: false,
            hoverinfo: 'none',
            line: {
              color: isVanishing ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.2)',
              width: Math.min(3, Math.max(0.75, gradNorm * 8)),
            },
          });
        }
      }
    }

    // 3. Draw Neuron Circles
    traces.push({
      type: 'scatter',
      mode: 'markers+text',
      x: nodeX,
      y: nodeY,
      text: nodeTexts,
      textposition: 'top center',
      name: 'Neurons (Activations)',
      marker: {
        color: nodeColors,
        size: 14,
        line: { color: '#F8FAFC', width: 1.5 },
      },
    });

    return traces;
  }, [mlpResult, layerSizes, activation]);

  const chartLayout = {
    title: { text: `Deep Network Graph — ${activation.toUpperCase()} Activations & Gradient Flows`, font: { color: '#F8FAFC', size: 14 } },
    xaxis: { showgrid: false, showticklabels: false, zeroline: false },
    yaxis: { showgrid: false, showticklabels: false, zeroline: false },
    margin: { l: 20, r: 20, t: 30, b: 20 },
  };

  const metrics = mlpResult
    ? [
        { label: 'Network Output', symbol: 'ŷ', value: mlpResult.prediction, color: '#38BDF8' },
        { label: 'Target Value', symbol: 'y', value: mlpResult.target, color: '#10B981' },
        { label: 'Loss Value (MSE)', symbol: 'L', value: mlpResult.loss, color: '#FACC15' },
        { label: 'Activation Function', symbol: 'σ(z)', value: activation.toUpperCase(), color: '#818CF8' },
        { label: 'Layer Depth', symbol: 'D', value: layerSizes.length, color: '#38BDF8' },
      ]
    : [];

  return (
    <div className="mlp-lab-layout">
      <LabPresetSelector
        presets={PRESETS}
        activePresetId={activePreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* Network Activation Selector */}
      <div className="mlp-act-selector">
        <span className="mlp-act-label">Activation Function:</span>
        {['relu', 'sigmoid', 'tanh'].map((act) => (
          <button
            key={act}
            type="button"
            className={`btn-act-pill ${activation === act ? 'btn-act-pill--active' : ''}`}
            onClick={() => setActivation(act)}
          >
            {act.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Main Diagram */}
      <LabGraphEngine
        chartId="mlp-stepper-chart"
        data={chartTraces}
        layout={chartLayout}
        height="440px"
      />

      {/* Layer Gradient Inspector */}
      {mlpResult?.layer_gradients && (
        <div className="gradient-inspector-card">
          <div className="gradient-card-header">
            <Activity size={14} className="text-yellow" />
            <span>Backpropagated Gradient Norms per Layer (∂L/∂W)</span>
          </div>
          <div className="gradient-bars-grid">
            {mlpResult.layer_gradients.map((g) => {
              const isLow = g.weight_gradient_norm < 0.005;
              return (
                <div key={g.layer_index} className="layer-grad-item">
                  <span className="layer-num">Layer {g.layer_index}</span>
                  <div className="grad-bar-track">
                    <div
                      className="grad-bar-fill"
                      style={{
                        width: `${Math.min(100, g.weight_gradient_norm * 300)}%`,
                        backgroundColor: isLow ? '#EF4444' : '#38BDF8',
                      }}
                    />
                  </div>
                  <span className={`grad-num ${isLow ? 'text-red' : ''}`}>
                    {g.weight_gradient_norm.toFixed(4)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <LabMetricsStrip metrics={metrics} />
    </div>
  );
}
