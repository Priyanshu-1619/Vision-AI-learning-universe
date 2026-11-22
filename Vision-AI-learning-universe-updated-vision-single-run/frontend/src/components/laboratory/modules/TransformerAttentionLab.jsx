import { useState, useEffect, useCallback, useMemo } from 'react';
import { runTransformerAttentionLab } from '../../../api/client';
import LabGraphEngine from '../engine/LabGraphEngine';
import LabMetricsStrip from '../engine/LabMetricsStrip';
import LabPresetSelector from '../engine/LabPresetSelector';
import LabExplanationPanel from '../engine/LabExplanationPanel';
import { Sparkles, ArrowRight, Layers, Lock, Flame } from 'lucide-react';
import './TransformerAttentionLab.css';

const DEFAULT_SENTENCE = 'The deep learning model attends to contextual tokens';

const PRESETS = [
  {
    id: 'coreference-resolution',
    title: 'Coreference Resolution',
    sentence: 'The robot picked up the box because it was fragile',
    causal: false,
    temperature: 1.0,
  },
  {
    id: 'causal-autoregressive',
    title: 'Autoregressive Causal Masking (GPT style)',
    sentence: 'Predict the next sequential token in time',
    causal: true,
    temperature: 1.0,
  },
  {
    id: 'sharp-softmax',
    title: 'Low Temperature (Sharp Attention)',
    sentence: 'Attention weights concentrate on key tokens',
    causal: false,
    temperature: 0.35,
  },
];

/**
 * TransformerAttentionLab
 * Interactive Self-Attention & Multi-Head Attention Laboratory.
 * Computes real Query-Key dot products: Softmax(Q K^T / sqrt(d_k)).
 */
export default function TransformerAttentionLab() {
  const [sentence, setSentence] = useState(DEFAULT_SENTENCE);
  const [nHeads, setNHeads] = useState(2);
  const [causal, setCausal] = useState(false);
  const [temperature, setTemperature] = useState(1.0);
  const [selectedHead, setSelectedHead] = useState('avg'); // 'avg' | 1 | 2
  const [activeTokenIdx, setActiveTokenIdx] = useState(null);
  const [activePreset, setActivePreset] = useState('coreference-resolution');

  const [attentionData, setAttentionData] = useState(null);
  const [loading, setLoading] = useState(false);

  const tokens = useMemo(() => {
    return sentence
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0)
      .slice(0, 8); // limit to 8 for clean matrix display
  }, [sentence]);

  const computeAttention = useCallback(async () => {
    if (tokens.length === 0) return;
    setLoading(true);
    try {
      const res = await runTransformerAttentionLab({
        tokens,
        dModel: 16,
        nHeads: 2,
        causal,
        temperature,
      });
      setAttentionData(res);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [tokens, causal, temperature]);

  useEffect(() => {
    const timer = setTimeout(computeAttention, 150);
    return () => clearTimeout(timer);
  }, [computeAttention]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setSentence(preset.sentence);
    setCausal(preset.causal);
    setTemperature(preset.temperature);
  };

  // Select attention matrix based on head choice
  const activeMatrix = useMemo(() => {
    if (!attentionData) return [];
    if (selectedHead === 'avg') return attentionData.combined_matrix || [];
    const head = attentionData.heads?.find((h) => h.head_index === selectedHead);
    return head ? head.matrix : attentionData.combined_matrix || [];
  }, [attentionData, selectedHead]);

  // Chart trace: 2D Heatmap with token labels on X and Y
  const chartTraces = useMemo(() => {
    if (!activeMatrix || activeMatrix.length === 0) return [];

    return [
      {
        type: 'heatmap',
        z: activeMatrix,
        x: tokens,
        y: tokens,
        colorscale: 'Blues',
        showscale: true,
        hoverinfo: 'x+y+z',
        colorbar: { title: 'Attention Weight', titleside: 'right' },
      },
    ];
  }, [activeMatrix, tokens]);

  const chartLayout = {
    title: {
      text: `Self-Attention Softmax Heatmap (${selectedHead === 'avg' ? 'Averaged Heads' : `Head ${selectedHead}`})`,
      font: { color: '#F8FAFC', size: 14 },
    },
    xaxis: { title: 'Key Tokens (Attended To)', color: '#94A3B8', tickangle: -20 },
    yaxis: { title: 'Query Tokens (Source)', color: '#94A3B8', autorange: 'reversed' },
  };

  const metrics = [
    { label: 'Token Count', symbol: 'N', value: tokens.length, color: '#38BDF8' },
    { label: 'Attention Heads', symbol: 'h', value: nHeads, color: '#FACC15' },
    { label: 'Head Dimension', symbol: 'd_k', value: 8, color: '#818CF8' },
    { label: 'Temperature Scale', symbol: 'τ', value: temperature.toFixed(2), color: '#EF4444' },
    { label: 'Causal Mask', symbol: 'M', value: causal ? 'ON (Lower Triangular)' : 'OFF (Full Bidirectional)', color: '#10B981' },
  ];

  return (
    <div className="transformer-lab-layout">
      {/* Presets */}
      <LabPresetSelector
        presets={PRESETS}
        activePresetId={activePreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* Sentence Input Bar */}
      <div className="sentence-input-card">
        <label className="sentence-input-label">
          <span>Enter Input Sentence (Tokens decompose automatically):</span>
        </label>
        <input
          type="text"
          className="sentence-input"
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          placeholder="Type any sentence to inspect attention..."
        />
        <div className="tokens-chips-row">
          <span className="chips-label">Tokens:</span>
          {tokens.map((tok, idx) => (
            <span
              key={idx}
              className={`token-chip ${activeTokenIdx === idx ? 'token-chip--active' : ''}`}
              onClick={() => setActiveTokenIdx(idx === activeTokenIdx ? null : idx)}
            >
              {tok}
            </span>
          ))}
        </div>
      </div>

      {/* Head Selector & Causal Toggle */}
      <div className="transformer-toolbar">
        <div className="head-selector-group">
          <span className="toolbar-label">Attention Head:</span>
          <button
            type="button"
            className={`head-btn ${selectedHead === 'avg' ? 'head-btn--active' : ''}`}
            onClick={() => setSelectedHead('avg')}
          >
            Averaged Multi-Head
          </button>
          <button
            type="button"
            className={`head-btn ${selectedHead === 1 ? 'head-btn--active' : ''}`}
            onClick={() => setSelectedHead(1)}
          >
            Head 1 (Syntax)
          </button>
          <button
            type="button"
            className={`head-btn ${selectedHead === 2 ? 'head-btn--active' : ''}`}
            onClick={() => setSelectedHead(2)}
          >
            Head 2 (Semantics)
          </button>
        </div>

        <label className="causal-toggle-label">
          <input
            type="checkbox"
            checked={causal}
            onChange={(e) => setCausal(e.target.checked)}
          />
          <span>Causal Mask (GPT Autoregressive)</span>
        </label>
      </div>

      {/* Main Attention Heatmap */}
      <LabGraphEngine
        chartId="transformer-attention-chart"
        data={chartTraces}
        layout={chartLayout}
        height="440px"
      />

      {/* Temperature Slider */}
      <div className="temp-slider-card">
        <div className="temp-slider-header">
          <div className="temp-title">
            <Flame size={14} className="text-yellow" />
            <span>Softmax Temperature (τ): Controls Entropy / Focus</span>
          </div>
          <span className="temp-value-badge">{temperature.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={2.5}
          step={0.05}
          value={temperature}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
        />
      </div>

      <LabMetricsStrip metrics={metrics} />
    </div>
  );
}
