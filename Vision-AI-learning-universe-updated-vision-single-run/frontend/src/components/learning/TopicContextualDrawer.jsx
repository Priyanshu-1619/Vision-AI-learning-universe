import { useState } from 'react';
import {
  Sliders,
  Calculator,
  Code2,
  FileText,
  Languages,
  Maximize2,
  Minimize2,
  X,
  ChevronRight,
  Sparkles,
  Edit3,
} from 'lucide-react';
import InteractiveVisualization from './InteractiveVisualization';
import MathematicsPanel from './MathematicsPanel';
import CodePlayground from './CodePlayground';
import HinglishGraphExplainer from './HinglishGraphExplainer';
import TopicComparisonPanel from './TopicComparisonPanel';
import TopicMistakesPanel from './TopicMistakesPanel';
import './TopicContextualDrawer.css';

/**
 * TopicContextualDrawer
 * Right 25% dynamic panel that updates based on the learner's active action.
 * Supports resize, collapse, expand, and full-screen mode.
 */
export default function TopicContextualDrawer({
  activeTool = 'visualizer',
  onSelectTool,
  concept,
  labId,
  mathTopicId,
  insideModelTab,
  breakItScenario,
  whatIfExp,
  evolutionTarget,
  collapsed = false,
  onToggleCollapse,
}) {
  const [isFullScreen, setIsFullScreen] = useState(false);

  const tools = [
    { id: 'visualizer', label: 'Graph', icon: Sliders },
    { id: 'math', label: 'Math', icon: Calculator },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'compare', label: 'Compare', icon: FileText },
    { id: 'mistakes', label: 'Pitfalls', icon: Languages },
  ];

  if (collapsed) {
    return (
      <div className="context-drawer context-drawer--collapsed">
        <button
          type="button"
          className="context-drawer-expand-btn"
          onClick={onToggleCollapse}
          title="Open Contextual Tool Drawer"
        >
          <Sliders size={18} />
          <span className="expand-label">Tools</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      className={`context-drawer ${isFullScreen ? 'context-drawer--fullscreen' : ''}`}
      aria-label="Contextual Tool Drawer"
    >
      {/* Drawer Control Header */}
      <div className="context-drawer__header">
        {/* Tool Switcher Tabs */}
        <div className="context-drawer__tabs">
          {tools.map((t) => {
            const Icon = t.icon;
            const isActive = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`context-tab-btn ${isActive ? 'context-tab-btn--active' : ''}`}
                onClick={() => onSelectTool(t.id)}
                title={t.label}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Fullscreen & Collapse Controls */}
        <div className="context-drawer__actions">
          <button
            type="button"
            className="context-ctrl-btn"
            onClick={() => setIsFullScreen(!isFullScreen)}
            title={isFullScreen ? 'Exit Full Screen' : 'Full Screen View'}
          >
            {isFullScreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          <button
            type="button"
            className="context-ctrl-btn"
            onClick={onToggleCollapse}
            title="Collapse Drawer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Drawer Active Tool Content */}
      <div className="context-drawer__body">
        {/* 1. VISUALIZER & HINGLISH EXPLAINER */}
        {activeTool === 'visualizer' && (
          <div className="context-tool-wrap fade-in">
            <div className="context-tool-head">
              <span className="context-kicker">Interactive Visualizer</span>
              <HinglishGraphExplainer
                topicKey={concept?.id || 'linear-functions'}
                topicTitle={concept?.title || 'Concept Graph'}
              />
            </div>
            <InteractiveVisualization
              conceptId={concept?.id}
              conceptTitle={concept?.title}
              labId={labId}
              mathTopicId={mathTopicId}
              insideModelTab={insideModelTab}
              breakItScenario={breakItScenario}
              whatIfExp={whatIfExp}
              evolutionTarget={evolutionTarget}
            />
          </div>
        )}

        {/* 2. MATHEMATICS FOUNDATIONS */}
        {activeTool === 'math' && (
          <div className="context-tool-wrap fade-in">
            <MathematicsPanel
              formulas={concept?.mathematics?.formulas || []}
              mathExplanation={concept?.mathematics?.explanation || ''}
              mathWalkthrough={concept?.mathWalkthrough}
              mathTopicId={mathTopicId}
              topicTitle={concept?.title}
            />
          </div>
        )}

        {/* 3. CODE PLAYGROUND */}
        {activeTool === 'code' && (
          <div className="context-tool-wrap fade-in">
            <CodePlayground
              codeExample={concept?.codeExample}
              topicTitle={concept?.title}
            />
          </div>
        )}

        {/* 4. COMPARE & CONTRAST */}
        {activeTool === 'compare' && (
          <div className="context-tool-wrap fade-in">
            <TopicComparisonPanel
              title={concept?.title}
              comparisons={concept?.comparisons}
            />
          </div>
        )}

        {/* 5. COMMON MISTAKES & EDGE CASES */}
        {activeTool === 'mistakes' && (
          <div className="context-tool-wrap fade-in">
            <TopicMistakesPanel
              title={concept?.title}
              mistakes={concept?.mistakes}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
