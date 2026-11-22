import {
  Sliders,
  Calculator,
  Code2,
  FileText,
  GitCompare,
  AlertTriangle,
} from 'lucide-react';
import './TopicActionBar.css';

/**
 * TopicActionBar
 * Reusable interactive action bar featuring the 6 mandatory learning tools.
 */
export default function TopicActionBar({
  activeAction = 'visualizer',
  onSelectAction,
}) {
  const actions = [
    {
      id: 'visualizer',
      label: 'Interactive Graph',
      sublabel: 'Visualizer & Sliders',
      icon: Sliders,
      accent: '#22D3EE',
    },
    {
      id: 'math',
      label: 'Step-by-Step Math',
      sublabel: 'Derivations & Walkthrough',
      icon: Calculator,
      accent: '#38BDF8',
    },
    {
      id: 'code',
      label: 'Live Code Sandbox',
      sublabel: 'Python & Libraries',
      icon: Code2,
      accent: '#10B981',
    },
    {
      id: 'diagram',
      label: 'Visual Diagram',
      sublabel: 'Architecture Cheat Sheet',
      icon: FileText,
      accent: '#818CF8',
    },
    {
      id: 'compare',
      label: 'Compare & Contrast',
      sublabel: 'Side-by-Side Analysis',
      icon: GitCompare,
      accent: '#FACC15',
    },
    {
      id: 'mistakes',
      label: 'Common Mistakes',
      sublabel: 'Pitfalls & Edge Cases',
      icon: AlertTriangle,
      accent: '#EF4444',
    },
  ];

  return (
    <div className="topic-action-bar" role="toolbar" aria-label="Interactive Learning Tools">
      <div className="topic-action-bar__label">
        <span>INTERACTIVE ACTION TOOLS</span>
      </div>

      <div className="topic-action-bar__buttons">
        {actions.map((act) => {
          const Icon = act.icon;
          const isActive = activeAction === act.id;
          return (
            <button
              key={act.id}
              type="button"
              className={`action-bar-btn ${isActive ? 'action-bar-btn--active' : ''}`}
              style={{ '--btn-accent': act.accent }}
              onClick={() => onSelectAction(act.id)}
              aria-pressed={isActive}
            >
              <div className="action-bar-btn__icon">
                <Icon size={16} />
              </div>
              <div className="action-bar-btn__text">
                <span className="action-bar-btn__main">{act.label}</span>
                <span className="action-bar-btn__sub">{act.sublabel}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
