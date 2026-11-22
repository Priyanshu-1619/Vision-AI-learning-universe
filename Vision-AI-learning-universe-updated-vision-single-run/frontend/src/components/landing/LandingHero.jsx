import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Search,
  BookOpen,
  Calculator,
  FlaskConical,
  GraduationCap,
  Sparkles,
  X,
  ChevronRight,
} from 'lucide-react';
import { useConcepts } from '../../hooks/useConcepts';
import CinematicSpaceBackground from '../common/CinematicSpaceBackground';
import './LandingHero.css';

const LEARNING_STATS = [
  { value: '316+', label: 'Interactive Topics', icon: BookOpen },
  { value: '79+', label: 'Mathematical Formulations', icon: Calculator },
  { value: '13+', label: 'Local ML Laboratories', icon: FlaskConical },
  { value: '3', label: 'Independent Curricula', icon: GraduationCap },
];

export default function LandingHero() {
  const navigate = useNavigate();
  const { concepts } = useConcepts();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Global search matching
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return concepts
      .filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q) ||
          c.id?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, concepts]);

  return (
    <section className="landing-hero" aria-label="Welcome to AI Learning Universe">
      {/* Realistic Cinematic Earth Horizon & Deep Space Astrophotography Background */}
      <CinematicSpaceBackground showEarth={true} density="high" />

      <div className="landing-hero__container">
        <div className="landing-hero__main fade-in">
          {/* Status Badge */}
          <div className="landing-hero__badge">
            <span className="landing-hero__badge-dot" />
            <span>Interactive Educational Platform & Localhost Lab</span>
          </div>

          {/* Main Cinematic Heading as specified */}
          <h1 className="landing-hero__headline">
            Learn AI From Zero. <span className="headline-highlight">Build Something Real.</span>
          </h1>

          {/* Supporting Text as specified */}
          <p className="landing-hero__subtext">
            Explore Data Science, Machine Learning and Deep Learning with a practical approach.
          </p>

          {/* Call to Actions */}
          <div className="landing-hero__actions">
            <button
              type="button"
              className="landing-hero__btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              <span>Start Learning</span>
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="landing-hero__btn-secondary"
              onClick={() => navigate('/concept-universe')}
            >
              <Compass size={18} className="text-electric" />
              <span>Explore Learning Universe</span>
            </button>
          </div>

          {/* Global Search Bar */}
          <div className="landing-hero__search-box">
            <div className="landing-hero__search-input-wrap">
              <Search size={18} className="landing-hero__search-icon" />
              <input
                type="text"
                placeholder="Search all 316 concepts, formulas, or models (e.g., Variance, K-Means, Backpropagation)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                className="landing-hero__search-input"
                aria-label="Search curriculum concepts"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="landing-hero__search-clear"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Live Search Autocomplete Dropdown */}
            {showSearchDropdown && searchMatches.length > 0 && (
              <div className="landing-hero__search-dropdown">
                <div className="landing-hero__search-dropdown-header">
                  <span>Matched Curriculum Topics</span>
                  <button
                    type="button"
                    onClick={() => setShowSearchDropdown(false)}
                    className="landing-hero__search-close"
                  >
                    Close
                  </button>
                </div>
                <div className="landing-hero__search-results">
                  {searchMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="landing-hero__search-item"
                      onClick={() => {
                        setShowSearchDropdown(false);
                        navigate(`/concept/${item.id}`);
                      }}
                    >
                      <div className="landing-hero__search-item-info">
                        <span className="landing-hero__search-item-title">{item.title}</span>
                        <span className="landing-hero__search-item-cat">{item.category}</span>
                      </div>
                      <ChevronRight size={16} className="text-muted" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Key Platform Numbers */}
          <div className="landing-hero__stats-row">
            {LEARNING_STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="landing-hero__stat-card">
                  <div className="landing-hero__stat-icon">
                    <Icon size={18} />
                  </div>
                  <div className="landing-hero__stat-content">
                    <div className="landing-hero__stat-val">{stat.value}</div>
                    <div className="landing-hero__stat-lbl">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
