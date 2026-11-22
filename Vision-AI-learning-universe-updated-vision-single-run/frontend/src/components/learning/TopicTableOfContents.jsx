import {
  List,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Lightbulb,
  Sliders,
  Calculator,
  Code2,
  GitCompare,
  AlertTriangle,
  HelpCircle,
  Bookmark,
  Briefcase,
} from 'lucide-react';
import './TopicTableOfContents.css';

const DEFAULT_SECTIONS = [
  { id: 'intro', title: '1. Introduction & Overview', icon: List },
  { id: 'intuition', title: '2. Core Intuition & ELI5', icon: Lightbulb },
  { id: 'takeaways', title: '3. Key Takeaways', icon: Bookmark },
  { id: 'how-it-works', title: '4. How It Works & Breakdown', icon: List },
  { id: 'visualization', title: '5. Interactive Visualization', icon: Sliders },
  { id: 'mathematics', title: '6. Mathematical Foundation', icon: Calculator },
  { id: 'code', title: '7. Code Implementation', icon: Code2 },
  { id: 'applications', title: '8. Real-World Applications', icon: Briefcase },
  { id: 'comparison', title: '9. Compare & Contrast', icon: GitCompare },
  { id: 'mistakes', title: '10. Common Mistakes & Edge Cases', icon: AlertTriangle },
  { id: 'practice', title: '11. Practice & Active Recall', icon: HelpCircle },
];

export default function TopicTableOfContents({
  activeSection = 'intro',
  completedSections = new Set(),
  onSelectSection,
  collapsed = false,
  onToggleCollapse,
  explorationPercent = 0,
}) {
  return (
    <aside
      className={`topic-toc ${collapsed ? 'topic-toc--collapsed' : ''}`}
      aria-label="Table of Contents"
    >
      {/* Header with collapse button */}
      <div className="topic-toc__header">
        {!collapsed && (
          <div className="topic-toc__title-wrap">
            <span className="topic-toc__title">Table of Contents</span>
            <span className="topic-toc__badge">{explorationPercent}% Explored</span>
          </div>
        )}
        <button
          type="button"
          className="topic-toc__toggle-btn"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand Table of Contents' : 'Collapse Sidebar'}
          aria-label={collapsed ? 'Expand Table of Contents' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Progress Bar */}
      {!collapsed && (
        <div className="topic-toc__progress-wrap">
          <div className="topic-toc__progress-bar">
            <div
              className="topic-toc__progress-fill"
              style={{ width: `${explorationPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Navigation List */}
      <nav className="topic-toc__nav">
        {DEFAULT_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          const isDone = completedSections.has(sec.id);

          return (
            <button
              key={sec.id}
              type="button"
              className={`topic-toc__link ${isActive ? 'topic-toc__link--active' : ''}`}
              onClick={() => onSelectSection(sec.id)}
              title={sec.title}
            >
              <div className="topic-toc__link-icon">
                {isDone ? (
                  <CheckCircle2 size={14} className="text-emerald" />
                ) : (
                  <Icon size={14} />
                )}
              </div>
              {!collapsed && (
                <span className="topic-toc__link-text">{sec.title}</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
