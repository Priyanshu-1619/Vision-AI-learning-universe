import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Circle,
  FlaskConical,
  Search,
  BookOpen,
  Compass,
  HelpCircle,
  Info,
  Sparkles,
  Layers,
} from 'lucide-react';
import { getLabById } from './labConfig';
import LabErrorBoundary from './LabErrorBoundary';
import LabGraphExplainerModal from './engine/LabGraphExplainerModal';
import VariableInfoWrapper from './engine/VariableInfoPopover';
import './CustomizableLabWorkspace.css';

const DEFAULT_LEFT_WIDTH = 20; // percent
const DEFAULT_RIGHT_WIDTH = 25; // percent
const STORAGE_KEY = 'ai_lab_layout_widths_v2';

/**
 * CustomizableLabWorkspace
 * Master 3-Column Layout for AI Laboratory.
 * Left: Experiment Selector & Progress (20% resizable)
 * Center: Primary Visualization Stage (55% resizable)
 * Right: Customization & Parameters Drawer (25% resizable)
 */
export default function CustomizableLabWorkspace({
  domain = 'ml', // 'ds' | 'ml' | 'dl'
  domainParamKey = 'machine-learning',
  domainTitle = 'Machine Learning Laboratory',
  experiments = [],
  currentLabId,
  onSelectLab,
  labStatusMap = {},
  onToggleLabStatus,
  stageTitle,
  stageSubtitle,
  visualization,
  metrics,
  controls,
  equationEditor,
  datasetEditor,
  animationController,
  presets,
  explanation,
  onBackToLanding,
  onBackToHub,
}) {
  // Panel widths state with localStorage persistence
  const [leftWidth, setLeftWidth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.left) return parsed.left;
      }
    } catch {}
    return DEFAULT_LEFT_WIDTH;
  });

  const [rightWidth, setRightWidth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.right) return parsed.right;
      }
    } catch {}
    return DEFAULT_RIGHT_WIDTH;
  });

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showExplainer, setShowExplainer] = useState(false);

  // Active experiment config for right-sidebar fallback content
  const activeLabConfig = getLabById(currentLabId);

  // Persist layout widths
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ left: leftWidth, right: rightWidth }));
    } catch {}
  }, [leftWidth, rightWidth]);

  // Drag Resizing Logic for Left Divider
  const isDraggingLeft = useRef(false);
  const handleLeftMouseDown = useCallback((e) => {
    e.preventDefault();
    isDraggingLeft.current = true;
    const onMouseMove = (moveEvent) => {
      if (!isDraggingLeft.current) return;
      const newPercent = (moveEvent.clientX / window.innerWidth) * 100;
      if (newPercent > 14 && newPercent < 35) {
        setLeftWidth(newPercent);
      }
    };
    const onMouseUp = () => {
      isDraggingLeft.current = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, []);

  // Drag Resizing Logic for Right Divider
  const isDraggingRight = useRef(false);
  const handleRightMouseDown = useCallback((e) => {
    e.preventDefault();
    isDraggingRight.current = true;
    const onMouseMove = (moveEvent) => {
      if (!isDraggingRight.current) return;
      const newPercent = ((window.innerWidth - moveEvent.clientX) / window.innerWidth) * 100;
      if (newPercent > 18 && newPercent < 42) {
        setRightWidth(newPercent);
      }
    };
    const onMouseUp = () => {
      isDraggingRight.current = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, []);

  const handleResetLayout = () => {
    setLeftWidth(DEFAULT_LEFT_WIDTH);
    setRightWidth(DEFAULT_RIGHT_WIDTH);
    setLeftCollapsed(false);
    setRightCollapsed(false);
    setIsFullscreen(false);
  };

  // Extract categories for domain
  const categories = Array.from(new Set(experiments.map((e) => e.category || 'General')));

  const filteredExperiments = experiments.filter((exp) => {
    const matchesSearch =
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.badge && exp.badge.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'all' || exp.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Common variables list for quick inspector in right sidebar
  const activeVariables = [
    { key: 'sample_count', label: 'Sample Count (n)' },
    { key: 'gaussian_noise', label: 'Gaussian Noise (σ)' },
    { key: 'random_seed', label: 'Random Seed' },
    { key: 'learning_rate', label: 'Learning Rate (η)' },
    { key: 'alpha', label: 'Regularization (α)' },
    { key: 'degree', label: 'Polynomial Degree (d)' },
  ];

  return (
    <div className={`custom-lab-workspace ${isFullscreen ? 'lab-workspace--fullscreen' : ''}`}>
      {/* 1. LEFT PANEL: Experiment Navigation & Checklist (20% default) */}
      {!isFullscreen && (
        <aside
          className={`lab-panel lab-panel--left ${leftCollapsed ? 'lab-panel--collapsed' : ''}`}
          style={{ width: leftCollapsed ? '52px' : `${leftWidth}%` }}
        >
          <div className="lab-panel-inner">
            <div className="panel-header">
              {!leftCollapsed && (
                <div className="panel-header-title">
                  <FlaskConical size={16} className="text-cyan" />
                  <span>{domainTitle}</span>
                </div>
              )}
              <button
                type="button"
                className="btn-panel-toggle"
                onClick={() => setLeftCollapsed(!leftCollapsed)}
                title={leftCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {leftCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            </div>

            {!leftCollapsed && (
              <>
                <div className="lab-sidebar-nav-row">
                  {onBackToLanding && (
                    <button
                      type="button"
                      className="btn-back-to-landing"
                      onClick={onBackToLanding}
                      title={`Return to ${domainTitle}`}
                    >
                      <ChevronLeft size={13} />
                      <span>{domainTitle}</span>
                    </button>
                  )}
                  {onBackToHub && (
                    <button
                      type="button"
                      className="btn-back-to-hub"
                      onClick={onBackToHub}
                      title="Return to Laboratory Hub"
                    >
                      <FlaskConical size={12} className="text-cyan" />
                      <span>All Labs</span>
                    </button>
                  )}
                </div>

                {/* Search Bar */}
                <div className="lab-search-wrap">
                  <Search size={13} className="text-muted" />
                  <input
                    type="text"
                    className="lab-search-input"
                    placeholder="Filter experiments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Category Pills */}
                <div className="lab-category-pills">
                  <button
                    type="button"
                    className={`cat-pill ${selectedCategory === 'all' ? 'cat-pill--active' : ''}`}
                    onClick={() => setSelectedCategory('all')}
                  >
                    All ({experiments.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-pill ${selectedCategory === cat ? 'cat-pill--active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Experiment List */}
                <div className="lab-experiment-list">
                  {filteredExperiments.map((exp) => {
                    const isSelected = exp.id === currentLabId;
                    const isCompleted = labStatusMap[exp.id] === 'completed';

                    return (
                      <div
                        key={exp.id}
                        className={`lab-exp-item ${isSelected ? 'lab-exp-item--selected' : ''}`}
                        onClick={() => onSelectLab(exp.id)}
                      >
                        <button
                          type="button"
                          className="btn-exp-check"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onToggleLabStatus) onToggleLabStatus(exp.id);
                          }}
                          title={isCompleted ? 'Mark In Progress' : 'Mark Completed'}
                        >
                          {isCompleted ? (
                            <CheckCircle2 size={15} className="text-cyan" />
                          ) : (
                            <Circle size={15} className="text-muted" />
                          )}
                        </button>

                        <div className="lab-exp-info">
                          <span className="lab-exp-title">{exp.title}</span>
                          {exp.badge && <span className="lab-exp-badge">{exp.badge}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </aside>
      )}

      {/* Left Resizer Drag Handle — Hide when collapsed or in fullscreen */}
      {!leftCollapsed && !isFullscreen && (
        <div
          className="panel-resizer panel-resizer--left"
          onMouseDown={handleLeftMouseDown}
          role="separator"
          aria-orientation="vertical"
        />
      )}

      {/* 2. CENTER PANEL: Main Interactive Stage (55% default) */}
      <main className="lab-panel lab-panel--center">
        <div className="center-stage-scroll">
          {/* Stage Top Bar */}
          <div className="stage-top-bar">
            <div className="stage-top-info">
              <div className="stage-breadcrumbs">
                <Link to="/laboratory" className="lab-stage-crumb">
                  <FlaskConical size={12} className="text-cyan" />
                  <span>Lab Hub</span>
                </Link>
                <span className="lab-stage-crumb-sep">/</span>
                <Link to={`/laboratory/${domainParamKey}`} className="lab-stage-crumb">
                  <span>{domainTitle}</span>
                </Link>
                <span className="lab-stage-crumb-sep">/</span>
                <span className="lab-stage-crumb-current">{stageTitle}</span>
              </div>
              <h2 className="stage-title">{stageTitle}</h2>
              {stageSubtitle && <p className="stage-subtitle">{stageSubtitle}</p>}
            </div>

            <div className="stage-actions">
              <button
                type="button"
                className="btn-stage-action btn-stage-action--explain"
                onClick={() => setShowExplainer(true)}
                title="Open Beginner-Friendly Graph Guide"
              >
                <HelpCircle size={13} className="text-cyan" />
                <span>Explain Graph</span>
              </button>

              <Link
                to="/dashboard"
                className="btn-stage-action"
                title="Go to Study Workspace"
              >
                <Compass size={13} />
                <span>Dashboard</span>
              </Link>

              <button
                type="button"
                className="btn-stage-action"
                onClick={handleResetLayout}
                title="Reset layout to default widths"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>

              <button
                type="button"
                className="btn-stage-action"
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Stage'}
              >
                {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Visualization Canvas wrapped in React Error Boundary */}
          <div className="stage-visualization-box">
            <LabErrorBoundary
              domain={domainParamKey}
              onBack={onBackToLanding}
              onReset={() => window.location.reload()}
            >
              {visualization}
            </LabErrorBoundary>
          </div>

          {/* Animation & Step-by-Step Controller */}
          {animationController && (
            <div className="stage-section-block">{animationController}</div>
          )}

          {/* Metrics Strip */}
          {metrics && <div className="stage-section-block">{metrics}</div>}

          {/* Explanation Panel */}
          {explanation && <div className="stage-section-block">{explanation}</div>}
        </div>
      </main>

      {/* Right Resizer Drag Handle — Hide when collapsed or in fullscreen */}
      {!rightCollapsed && !isFullscreen && (
        <div
          className="panel-resizer panel-resizer--right"
          onMouseDown={handleRightMouseDown}
          role="separator"
          aria-orientation="vertical"
        />
      )}

      {/* 3. RIGHT PANEL: Customization & Parameters Drawer (25% default) */}
      {!isFullscreen && (
        <aside
          className={`lab-panel lab-panel--right ${rightCollapsed ? 'lab-panel--collapsed' : ''}`}
          style={{ width: rightCollapsed ? '48px' : `${rightWidth}%` }}
        >
          <div className="lab-panel-inner">
            <div className="panel-header">
              <button
                type="button"
                className="btn-panel-toggle"
                onClick={() => setRightCollapsed(!rightCollapsed)}
                title={rightCollapsed ? 'Expand parameters' : 'Collapse parameters'}
              >
                {rightCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
              {!rightCollapsed && (
                <div className="panel-header-title">
                  <Sliders size={16} className="text-yellow" />
                  <span>Customization &amp; Parameters</span>
                </div>
              )}
            </div>

            {!rightCollapsed && (
              <div className="right-panel-scroll">
                {/* 1. Presets when provided */}
                {presets && <div className="right-section-block">{presets}</div>}

                {/* 2. Custom Equation Editor when provided */}
                {equationEditor && (
                  <div className="right-section-block">{equationEditor}</div>
                )}

                {/* 3. Dataset & Points Editor when provided */}
                {datasetEditor && (
                  <div className="right-section-block">{datasetEditor}</div>
                )}

                {/* 4. Additional Model Controls when provided */}
                {controls && <div className="right-section-block">{controls}</div>}

                {/* 5. Rich Companion Content when specific controls are in stage */}
                {(!presets && !equationEditor && !datasetEditor && !controls) && (
                  <div className="right-companion-content">
                    {/* Experiment Overview Card */}
                    <div className="right-companion-card">
                      <div className="companion-card-header">
                        <span className="companion-badge">Experiment Guide</span>
                      </div>
                      <h4 className="companion-card-title">{activeLabConfig?.title || stageTitle}</h4>
                      <p className="companion-card-desc">
                        {activeLabConfig?.description ||
                          'Interactive scientific playground for observing model behavior, parameter dynamics, and loss surfaces in real time.'}
                      </p>
                      <button
                        type="button"
                        className="btn-explain-guide"
                        onClick={() => setShowExplainer(true)}
                      >
                        <HelpCircle size={14} className="text-cyan" />
                        <span>Open Graph Guide</span>
                      </button>
                    </div>

                    {/* Quick Variable Inspector */}
                    <div className="right-companion-card">
                      <div className="companion-card-header">
                        <Sparkles size={13} className="text-yellow" />
                        <span className="companion-badge">Variable Inspector</span>
                      </div>
                      <p className="companion-card-hint">
                        Double-click or press-and-hold any variable chip below to view its mathematical role:
                      </p>
                      <div className="companion-vars-grid">
                        {activeVariables.map((v) => (
                          <VariableInfoWrapper
                            key={v.key}
                            variableKey={v.key}
                            label={v.label}
                            showInfoIcon={true}
                            className="companion-var-chip"
                          >
                            <span className="companion-var-name">{v.label}</span>
                          </VariableInfoWrapper>
                        ))}
                      </div>
                    </div>

                    {/* Theoretical Formulation Preview */}
                    {activeLabConfig?.math?.formulas && (
                      <div className="right-companion-card">
                        <div className="companion-card-header">
                          <BookOpen size={13} className="text-cyan" />
                          <span className="companion-badge">Formulation Reference</span>
                        </div>
                        <div className="companion-formulas-list">
                          {activeLabConfig.math.formulas.map((f, i) => (
                            <code key={i} className="companion-formula-pill">
                              {f}
                            </code>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Beginner-Friendly Graph Explainer Modal */}
      <LabGraphExplainerModal
        isOpen={showExplainer}
        onClose={() => setShowExplainer(false)}
        labId={currentLabId}
        title={stageTitle}
      />
    </div>
  );
}
