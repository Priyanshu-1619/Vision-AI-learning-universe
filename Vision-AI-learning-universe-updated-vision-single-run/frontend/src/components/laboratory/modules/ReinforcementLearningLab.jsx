import { useState, useEffect, useCallback, useMemo } from 'react';
import { runRLGridworldLab } from '../../../api/client';
import LabGraphEngine from '../engine/LabGraphEngine';
import LabMetricsStrip from '../engine/LabMetricsStrip';
import LabAnimationController from '../engine/LabAnimationController';
import LabPresetSelector from '../engine/LabPresetSelector';
import LabExplanationPanel from '../engine/LabExplanationPanel';
import { Play, Pause, RotateCcw, Target, Shield, Compass } from 'lucide-react';
import './ReinforcementLearningLab.css';

const PRESETS = [
  {
    id: 'simple-maze',
    title: '5x5 Corner Maze',
    gridSize: 5,
    obstacles: [[1, 1], [2, 1], [2, 3], [3, 3]],
    alpha: 0.15,
    gamma: 0.95,
    epsilon: 0.25,
    episodes: 60,
  },
  {
    id: 'corridor-challenge',
    title: 'Tight Corridor (High Discount γ=0.99)',
    gridSize: 5,
    obstacles: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4]],
    alpha: 0.2,
    gamma: 0.99,
    epsilon: 0.15,
    episodes: 80,
  },
  {
    id: 'high-exploration',
    title: 'High Exploration (ε=0.6)',
    gridSize: 5,
    obstacles: [[1, 2], [2, 2], [3, 2]],
    alpha: 0.1,
    gamma: 0.9,
    epsilon: 0.6,
    episodes: 50,
  },
];

/**
 * ReinforcementLearningLab
 * Interactive Gridworld MDP with Tabular Q-Learning.
 * Features:
 * - Real Q-learning simulated via Python backend.
 * - State-Value heatmap V(s) = max_a Q(s, a).
 * - Live optimal policy arrows in each cell (↑, ↓, ←, →).
 * - Step-by-step agent trajectory playback from Start to Goal.
 * - Customization of learning rate (alpha), discount factor (gamma), and exploration rate (epsilon).
 */
export default function ReinforcementLearningLab() {
  const [gridSize, setGridSize] = useState(5);
  const [alpha, setAlpha] = useState(0.15);
  const [gamma, setGamma] = useState(0.95);
  const [epsilon, setEpsilon] = useState(0.25);
  const [episodes, setEpisodes] = useState(60);
  const [obstacles, setObstacles] = useState([[1, 1], [2, 1], [2, 3], [3, 3]]);
  const [activePreset, setActivePreset] = useState('simple-maze');

  const [rlResult, setRlResult] = useState(null);
  const [agentStep, setAgentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const trainAgent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await runRLGridworldLab({
        gridSize,
        obstacles,
        alpha,
        gamma,
        epsilon,
        episodes,
      });
      setRlResult(res);
      setAgentStep(0);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [gridSize, obstacles, alpha, gamma, epsilon, episodes]);

  useEffect(() => {
    const timer = setTimeout(trainAgent, 150);
    return () => clearTimeout(timer);
  }, [trainAgent]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setGridSize(preset.gridSize);
    setObstacles(preset.obstacles);
    setAlpha(preset.alpha);
    setGamma(preset.gamma);
    setEpsilon(preset.epsilon);
    setEpisodes(preset.episodes);
  };

  // Build Heatmap + Policy Traces
  const chartTraces = useMemo(() => {
    if (!rlResult) return [];

    const traces = [];

    // 1. State-Value Heatmap V(s)
    traces.push({
      type: 'heatmap',
      z: rlResult.state_values,
      colorscale: 'Blues',
      showscale: true,
      hoverinfo: 'z',
      colorbar: { title: 'State-Value V(s)', titleside: 'right' },
    });

    // 2. Policy Arrow annotations across grid cells
    const policyAnnotations = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const text = rlResult.policy_grid?.[r]?.[c] || '';
        policyAnnotations.push({
          x: c,
          y: r,
          text: text,
          showarrow: false,
          font: { color: text === '★ Goal' ? '#10B981' : '#F8FAFC', size: 14, family: 'monospace' },
        });
      }
    }

    // 3. Current Agent Position marker during trajectory playback
    if (rlResult.greedy_trajectory && rlResult.greedy_trajectory[agentStep]) {
      const [ar, ac] = rlResult.greedy_trajectory[agentStep];
      traces.push({
        type: 'scatter',
        mode: 'markers+text',
        x: [ac],
        y: [ar],
        name: 'Q-Learning Agent',
        text: ['🤖 Agent'],
        textposition: 'top center',
        marker: { color: '#FACC15', size: 18, symbol: 'star' },
      });
    }

    return traces;
  }, [rlResult, agentStep, gridSize]);

  const chartLayout = {
    title: { text: 'Gridworld State-Value Surface & Learned Policy Grid', font: { color: '#F8FAFC', size: 14 } },
    xaxis: { range: [-0.5, gridSize - 0.5], dtick: 1, gridcolor: '#1E293B', zeroline: false },
    yaxis: { range: [gridSize - 0.5, -0.5], dtick: 1, gridcolor: '#1E293B', zeroline: false }, // inverted for matrix coords
  };

  const metrics = rlResult
    ? [
        { label: 'Trajectory Steps', symbol: 'T', value: rlResult.greedy_trajectory?.length || 0, color: '#38BDF8' },
        { label: 'Goal Reached', symbol: 'G', value: rlResult.reached_goal ? 'YES' : 'NO', color: rlResult.reached_goal ? '#10B981' : '#EF4444' },
        { label: 'Discount Factor', symbol: 'γ', value: gamma, color: '#FACC15' },
        { label: 'Learning Rate', symbol: 'α', value: alpha, color: '#818CF8' },
        { label: 'Exploration Rate', symbol: 'ε', value: epsilon, color: '#38BDF8' },
      ]
    : [];

  const totalSteps = rlResult?.greedy_trajectory?.length || 1;

  return (
    <div className="rl-lab-layout">
      {/* Presets */}
      <LabPresetSelector
        presets={PRESETS}
        activePresetId={activePreset}
        onSelectPreset={handleSelectPreset}
      />

      {/* Main Gridworld Chart */}
      <LabGraphEngine
        chartId="rl-gridworld-chart"
        data={chartTraces}
        layout={chartLayout}
        height="420px"
      />

      {/* Trajectory Playback */}
      <LabAnimationController
        currentStep={agentStep}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onStepChange={setAgentStep}
        onReset={() => setAgentStep(0)}
        stepLabel="Agent Step"
      />

      {/* Hyperparameter Sliders */}
      <div className="rl-sliders-panel">
        <div className="rl-slider-grid">
          <div className="rl-slider-control">
            <div className="rl-slider-label">
              <span>Learning Rate (α alpha)</span>
              <span className="slider-val">{alpha.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.5}
              step={0.01}
              value={alpha}
              onChange={(e) => setAlpha(parseFloat(e.target.value))}
            />
          </div>

          <div className="rl-slider-control">
            <div className="rl-slider-label">
              <span>Discount Factor (γ gamma: future reward weight)</span>
              <span className="slider-val">{gamma.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={0.99}
              step={0.01}
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value))}
            />
          </div>
        </div>

        <div className="rl-slider-grid">
          <div className="rl-slider-control">
            <div className="rl-slider-label">
              <span>Exploration Rate (ε epsilon: random actions)</span>
              <span className="slider-val">{epsilon.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.05}
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
            />
          </div>

          <div className="rl-slider-control">
            <div className="rl-slider-label">
              <span>Training Episodes</span>
              <span className="slider-val">{episodes} eps</span>
            </div>
            <input
              type="range"
              min={10}
              max={150}
              step={5}
              value={episodes}
              onChange={(e) => setEpisodes(parseInt(e.target.value, 10))}
            />
          </div>
        </div>
      </div>

      <LabMetricsStrip metrics={metrics} />
    </div>
  );
}
