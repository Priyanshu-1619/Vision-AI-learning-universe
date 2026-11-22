import { Bookmark, Sparkles } from 'lucide-react';
import './LabPresetSelector.css';

/**
 * LabPresetSelector
 * Renders one-click educational presets with actual working parameters and data.
 * Examples: Underfitting, Overfitting, High LR, Extreme Outliers, Class Imbalance, Non-convex manifolds.
 */
export default function LabPresetSelector({
  presets = [],
  activePresetId = null,
  onSelectPreset,
}) {
  if (!presets || presets.length === 0) return null;

  return (
    <div className="lab-preset-selector">
      <div className="preset-selector-head">
        <Sparkles size={14} className="text-yellow" />
        <span>One-Click Pedagogical Presets</span>
      </div>

      <div className="preset-chips-grid">
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={`preset-chip ${isActive ? 'preset-chip--active' : ''}`}
              onClick={() => onSelectPreset(preset)}
              title={preset.description || preset.title}
            >
              <span className="preset-chip-dot" />
              <span className="preset-chip-title">{preset.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
