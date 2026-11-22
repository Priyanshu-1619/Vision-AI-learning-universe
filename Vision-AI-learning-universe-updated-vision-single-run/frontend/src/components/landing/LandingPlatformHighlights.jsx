import { useNavigate } from 'react-router-dom';
import {
  LineChart,
  FlaskConical,
  Calculator,
  Hammer,
  Globe2,
  Target,
  ArrowRight,
} from 'lucide-react';
import './LandingPlatformHighlights.css';

const PLATFORM_PILLARS = [
  {
    id: 'visual-learning',
    title: 'Visual Learning',
    icon: LineChart,
    accent: '#38BDF8',
    description:
      'Interact directly with live mathematical curves, decision surfaces, and probability density functions in real-time.',
    link: '/library-graph',
    linkText: 'Open Library Graph',
  },
  {
    id: 'ai-laboratory',
    title: 'Interactive AI Laboratory',
    icon: FlaskConical,
    accent: '#22D3EE',
    description:
      'Train and probe 13 scikit-learn models locally—adjust hyper-parameters and inspect decision boundaries with zero cloud latency.',
    link: '/laboratory',
    linkText: 'Launch AI Laboratory',
  },
  {
    id: 'mathematics-playground',
    title: 'Mathematics Playground',
    icon: Calculator,
    accent: '#FACC15',
    description:
      'Master the equations powering AI: matrix decompositions, partial derivatives, loss functions, and closed-form normal equations.',
    link: '/mathematics',
    linkText: 'Explore Mathematics',
  },
  {
    id: 'break-it-mode',
    title: 'AI Break-It Mode',
    icon: Hammer,
    accent: '#EF4444',
    description:
      'Intentionally inject extreme outliers, severe multicollinearity, and label noise to witness where models break and why.',
    link: '/break-it',
    linkText: 'Enter Break-It Mode',
  },
  {
    id: 'concept-universe',
    title: 'Concept Universe',
    icon: Globe2,
    accent: '#818CF8',
    description:
      'Explore a cosmic constellation of 316 interconnected concept nodes and 682 semantic edges spanning Data Science, ML, and DL.',
    link: '/concept-universe',
    linkText: 'Explore Universe',
  },
  {
    id: 'ai-missions',
    title: 'Real-World AI Missions',
    icon: Target,
    accent: '#10B981',
    description:
      'Solve scenario-based algorithmic challenges, build customer churn detectors, and conquer step-by-step checkpoints.',
    link: '/missions',
    linkText: 'View AI Missions',
  },
];

export default function LandingPlatformHighlights() {
  const navigate = useNavigate();

  return (
    <section className="landing-platform" id="platform" aria-label="What Makes AI Learning Universe Different">
      <div className="landing-platform__container">
        <div className="landing-platform__header">
          <span className="landing-platform__kicker">What Makes Us Different</span>
          <h2 className="landing-platform__title">Built For Deep Intuitive Mastery</h2>
          <p className="landing-platform__desc">
            No passive video lectures or generic slides. AI Learning Universe combines mathematical rigor with hands-on computational laboratories running 100% locally.
          </p>
        </div>

        <div className="landing-platform__grid">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                className="platform-card"
                style={{ '--pillar-accent': pillar.accent }}
              >
                <div className="platform-card__icon-box">
                  <Icon size={22} style={{ color: pillar.accent }} />
                </div>
                <h3 className="platform-card__title">{pillar.title}</h3>
                <p className="platform-card__desc">{pillar.description}</p>
                <button
                  type="button"
                  className="platform-card__link"
                  onClick={() => navigate(pillar.link)}
                >
                  <span>{pillar.linkText}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
