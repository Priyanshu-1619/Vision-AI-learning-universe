import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  ChevronLeft,
  ChevronRight,
  Map,
  Home,
  LayoutDashboard,
  Globe2,
  FlaskConical,
  ArrowUp,
  X,
} from 'lucide-react';
import './FloatingTopicNav.css';

/**
 * FloatingTopicNav
 * Replaces the traditional permanent application sidebar on topic pages.
 * Positioned in a convenient floating corner with smooth animation,
 * full keyboard accessibility, and comprehensive topic/domain routing.
 */
export default function FloatingTopicNav({
  currentTopic,
  prevTopic,
  nextTopic,
  domain = 'data-science',
  onReturnToTop,
}) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const domainHome = `/${domain}`;
  const roadmapRoute = `/roadmaps/${domain}`;

  return (
    <div
      className={`floating-nav-root ${isOpen ? 'floating-nav-root--open' : ''}`}
      aria-label="Floating Topic Navigation"
    >
      {/* Expanded Navigation Menu */}
      {isOpen && (
        <div className="floating-nav-menu fade-in" role="menu">
          <div className="floating-nav-menu__header">
            <span className="floating-nav-menu__title">Quick Navigation</span>
            <button
              type="button"
              className="floating-nav-menu__close"
              onClick={() => setIsOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          </div>

          <div className="floating-nav-menu__body">
            {/* Prev / Next Topic Controls */}
            <div className="floating-nav-topic-step">
              <button
                type="button"
                className={`floating-step-btn ${!prevTopic ? 'floating-step-btn--disabled' : ''}`}
                disabled={!prevTopic}
                onClick={() => {
                  if (prevTopic) {
                    setIsOpen(false);
                    navigate(`/concept/${prevTopic.id}`);
                  }
                }}
                title={prevTopic ? `Previous: ${prevTopic.title}` : 'No previous topic'}
              >
                <ChevronLeft size={16} />
                <span>Prev Topic</span>
              </button>

              <button
                type="button"
                className={`floating-step-btn ${!nextTopic ? 'floating-step-btn--disabled' : ''}`}
                disabled={!nextTopic}
                onClick={() => {
                  if (nextTopic) {
                    setIsOpen(false);
                    navigate(`/concept/${nextTopic.id}`);
                  }
                }}
                title={nextTopic ? `Next: ${nextTopic.title}` : 'No next topic'}
              >
                <span>Next Topic</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="floating-nav-divider" />

            {/* Hub Links */}
            <div className="floating-nav-links">
              <button
                type="button"
                className="floating-link-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate(roadmapRoute);
                }}
              >
                <Map size={15} className="text-electric" />
                <span>Domain Roadmap</span>
              </button>

              <button
                type="button"
                className="floating-link-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate(domainHome);
                }}
              >
                <Home size={15} className="text-cyan" />
                <span>Domain Home</span>
              </button>

              <button
                type="button"
                className="floating-link-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/dashboard');
                }}
              >
                <LayoutDashboard size={15} className="text-muted" />
                <span>Study Workspace (Dashboard)</span>
              </button>

              <button
                type="button"
                className="floating-link-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/concept-universe');
                }}
              >
                <Globe2 size={15} className="text-indigo" />
                <span>Concept Universe (316 Nodes)</span>
              </button>

              <button
                type="button"
                className="floating-link-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/laboratory');
                }}
              >
                <FlaskConical size={15} className="text-yellow" />
                <span>AI Laboratory (13 Models)</span>
              </button>
            </div>

            <div className="floating-nav-divider" />

            {/* Scroll Back to Learning Top */}
            <button
              type="button"
              className="floating-link-btn floating-link-btn--return"
              onClick={() => {
                setIsOpen(false);
                if (onReturnToTop) {
                  onReturnToTop();
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              <ArrowUp size={15} />
              <span>Return to Top of Lesson</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Trigger Pill / Orb */}
      <button
        type="button"
        className="floating-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open topic navigation radar"
        title="Quick Navigation (Roadmap, Domains, Laboratory)"
      >
        <span className="floating-trigger-pulse" />
        <Compass size={20} className="floating-trigger-icon" />
        <span className="floating-trigger-label">Menu</span>
      </button>
    </div>
  );
}
