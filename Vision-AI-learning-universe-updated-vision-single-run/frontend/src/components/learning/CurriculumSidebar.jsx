import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Search,
  ChevronDown,
  ChevronRight,
  X,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { isConceptExplored, EXPLORED_UPDATED_EVENT } from '../../concept-engine/ConceptEngine';
import './CurriculumSidebar.css';

export default function CurriculumSidebar({
  currentConcept,
  domainConcepts = [],
  domainTitle = 'Domain Curriculum',
  accentColor = '#10B981',
  mobileOpen = false,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [exploredTick, setExploredTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setExploredTick((t) => t + 1);
    window.addEventListener(EXPLORED_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(EXPLORED_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Group domain concepts by Category / Chapter
  const categorized = useMemo(() => {
    const map = {};
    for (const c of domainConcepts) {
      const cat = c.category || 'General Foundations';
      if (!map[cat]) map[cat] = [];
      map[cat].push(c);
    }
    return map;
  }, [domainConcepts]);

  // Automatically expand current concept's category on load or change
  useEffect(() => {
    if (currentConcept?.category) {
      setExpandedCategories((prev) => ({
        ...prev,
        [currentConcept.category]: true,
      }));
    }
  }, [currentConcept?.category]);

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  // Completion stats
  const stats = useMemo(() => {
    let completed = 0;
    for (const c of domainConcepts) {
      if (isConceptExplored(c.id)) completed++;
    }
    const total = domainConcepts.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }, [domainConcepts, exploredTick]);

  // Search filter
  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categorized;

    const result = {};
    for (const [cat, items] of Object.entries(categorized)) {
      const matchingItems = items.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.id?.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q)
      );
      if (matchingItems.length > 0) {
        result[cat] = matchingItems;
      }
    }
    return result;
  }, [categorized, searchQuery]);

  return (
    <>
      {mobileOpen && <div className="curriculum-backdrop" onClick={onCloseMobile} />}
      <aside className={`curriculum-sidebar ${mobileOpen ? 'curriculum-sidebar--mobile-open' : ''}`}>
        {/* Header */}
        <div className="curriculum-sidebar__head">
          <div className="curriculum-sidebar__title-row">
            <div className="curriculum-sidebar__badge">
              <BookOpen size={16} style={{ color: accentColor }} />
              <span>Curriculum</span>
            </div>
            {mobileOpen && (
              <button
                type="button"
                className="curriculum-sidebar__close-btn"
                onClick={onCloseMobile}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <h2 className="curriculum-sidebar__title">{domainTitle}</h2>

          {/* Progress bar */}
          <div className="curriculum-sidebar__progress-wrap">
            <div className="curriculum-sidebar__progress-info">
              <span>Progress</span>
              <strong>{stats.completed}/{stats.total} ({stats.percent}%)</strong>
            </div>
            <div className="curriculum-sidebar__bar-track">
              <div
                className="curriculum-sidebar__bar-fill"
                style={{ width: `${stats.percent}%`, backgroundColor: accentColor }}
              />
            </div>
          </div>

          {/* Search */}
          <div className="curriculum-sidebar__search">
            <Search size={14} className="curriculum-sidebar__search-icon" />
            <input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="curriculum-sidebar__search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="curriculum-sidebar__search-clear"
                onClick={() => setSearchQuery('')}
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Chapters list */}
        <nav className="curriculum-sidebar__nav">
          {Object.keys(filteredCategories).length === 0 ? (
            <div className="curriculum-sidebar__empty">
              No topics match &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            Object.entries(filteredCategories).map(([category, items]) => {
              const isExpanded = searchQuery ? true : Boolean(expandedCategories[category]);
              const catCompleted = items.filter((c) => isConceptExplored(c.id)).length;
              const isCurrentCat = currentConcept?.category === category;

              return (
                <div key={category} className="curriculum-chapter">
                  <button
                    type="button"
                    className={`curriculum-chapter__btn ${isCurrentCat ? 'curriculum-chapter__btn--active' : ''}`}
                    onClick={() => toggleCategory(category)}
                  >
                    <div className="curriculum-chapter__name-wrap">
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <span className="curriculum-chapter__name">{category}</span>
                    </div>
                    <span className="curriculum-chapter__count">
                      {catCompleted}/{items.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="curriculum-chapter__lessons">
                      {items.map((item) => {
                        const isCurrent = currentConcept?.id === item.id;
                        const completed = isConceptExplored(item.id);

                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`curriculum-lesson-item ${
                              isCurrent ? 'curriculum-lesson-item--active' : ''
                            }`}
                            onClick={() => {
                              navigate(`/concept/${item.id}`);
                              if (mobileOpen && onCloseMobile) onCloseMobile();
                            }}
                          >
                            <span className="curriculum-lesson-item__status">
                              {completed ? (
                                <CheckCircle2 size={14} className="curriculum-lesson-item__icon-done" />
                              ) : (
                                <Circle size={14} className="curriculum-lesson-item__icon-pending" />
                              )}
                            </span>
                            <span className="curriculum-lesson-item__title">{item.title}</span>
                            {item.difficulty && (
                              <span className={`curriculum-lesson-item__diff curriculum-lesson-item__diff--${item.difficulty.toLowerCase()}`}>
                                {item.difficulty[0]}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>
      </aside>
    </>
  );
}
