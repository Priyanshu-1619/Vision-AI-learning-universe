import { useState } from 'react';
import { Database, Plus, Trash2, Upload, RotateCcw, Sliders } from 'lucide-react';
import './LabDatasetEditor.css';

/**
 * LabDatasetEditor
 * Reusable point & dataset manager.
 * Allows adding points, deleting points, editing coordinates, CSV paste, and preset datasets.
 */
export default function LabDatasetEditor({
  points = [],
  onUpdatePoints,
  onResetPoints,
  presetDatasets = [],
  selectedPreset = '',
  onSelectPreset,
  noise = 0.1,
  onNoiseChange,
  nSamples = 100,
  onSamplesChange,
}) {
  const [newX, setNewX] = useState('');
  const [newY, setNewY] = useState('');
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState('');

  const handleAddPoint = (e) => {
    e.preventDefault();
    const x = parseFloat(newX);
    const y = parseFloat(newY);
    if (!isNaN(x) && !isNaN(y)) {
      onUpdatePoints([...points, [x, y]]);
      setNewX('');
      setNewY('');
    }
  };

  const handleRemovePoint = (index) => {
    const updated = points.filter((_, idx) => idx !== index);
    onUpdatePoints(updated);
  };

  const handleImportCsv = () => {
    try {
      const lines = csvText.trim().split('\n');
      const parsed = [];
      for (const line of lines) {
        const parts = line.split(/[,\t\s]+/).map((v) => parseFloat(v.trim()));
        if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          parsed.push([parts[0], parts[1]]);
        }
      }
      if (parsed.length > 0) {
        onUpdatePoints(parsed);
        setShowCsvModal(false);
        setCsvText('');
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="lab-dataset-editor">
      <div className="dataset-editor-head">
        <div className="dataset-editor-title">
          <Database size={14} className="text-electric" />
          <span>Dataset &amp; Observations</span>
        </div>
        {onResetPoints && (
          <button
            type="button"
            className="btn-dataset-action"
            onClick={onResetPoints}
            title="Reset dataset points"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Preset Dataset Selector */}
      {presetDatasets.length > 0 && onSelectPreset && (
        <div className="dataset-preset-row">
          <label className="dataset-label">Sample Preset:</label>
          <select
            className="dataset-select"
            value={selectedPreset}
            onChange={(e) => onSelectPreset(e.target.value)}
          >
            {presetDatasets.map((ds) => (
              <option key={ds.value || ds.id} value={ds.value || ds.id}>
                {ds.label || ds.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Noise and Sample Size Sliders if applicable */}
      {(onNoiseChange || onSamplesChange) && (
        <div className="dataset-sliders-box">
          {onNoiseChange && (
            <div className="dataset-slider-item">
              <div className="dataset-slider-label">
                <span>Gaussian Noise</span>
                <span className="slider-num">{Number(noise).toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="dataset-slider"
                min={0}
                max={0.8}
                step={0.02}
                value={noise}
                onChange={(e) => onNoiseChange(parseFloat(e.target.value))}
              />
            </div>
          )}

          {onSamplesChange && (
            <div className="dataset-slider-item">
              <div className="dataset-slider-label">
                <span>Sample Count</span>
                <span className="slider-num">{nSamples} pts</span>
              </div>
              <input
                type="range"
                className="dataset-slider"
                min={30}
                max={300}
                step={10}
                value={nSamples}
                onChange={(e) => onSamplesChange(parseInt(e.target.value, 10))}
              />
            </div>
          )}
        </div>
      )}

      {/* Add Single Point Form */}
      <form className="add-point-form" onSubmit={handleAddPoint}>
        <div className="add-point-inputs">
          <input
            type="number"
            step="any"
            className="point-input"
            placeholder="X coord"
            value={newX}
            onChange={(e) => setNewX(e.target.value)}
          />
          <input
            type="number"
            step="any"
            className="point-input"
            placeholder="Y coord"
            value={newY}
            onChange={(e) => setNewY(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn-add-point"
          disabled={newX === '' || newY === ''}
          title="Add point to dataset"
        >
          <Plus size={13} />
          <span>Add</span>
        </button>
      </form>

      {/* Points summary & CSV Import Trigger */}
      <div className="dataset-footer-row">
        <span className="points-count-badge">{points.length} points active</span>
        <button
          type="button"
          className="btn-dataset-action"
          onClick={() => setShowCsvModal(!showCsvModal)}
        >
          <Upload size={12} />
          <span>Paste CSV</span>
        </button>
      </div>

      {/* CSV Paste Modal */}
      {showCsvModal && (
        <div className="csv-modal-block">
          <textarea
            className="csv-textarea"
            rows={4}
            placeholder="Paste x, y pairs (one per line, e.g. 1.5, 3.2)"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
          />
          <div className="csv-modal-actions">
            <button
              type="button"
              className="btn-csv-confirm"
              onClick={handleImportCsv}
            >
              Load Data
            </button>
            <button
              type="button"
              className="btn-csv-cancel"
              onClick={() => setShowCsvModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
