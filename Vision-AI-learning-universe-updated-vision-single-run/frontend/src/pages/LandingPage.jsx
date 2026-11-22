import { useEffect } from 'react';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';
import LandingDomains from '../components/landing/LandingDomains';
import LandingPlatformHighlights from '../components/landing/LandingPlatformHighlights';
import LandingVisualEngine from '../components/landing/LandingVisualEngine';
import LandingMathematics from '../components/landing/LandingMathematics';
import LandingConceptUniverse from '../components/landing/LandingConceptUniverse';
import LandingDebugging from '../components/landing/LandingDebugging';
import LandingMissions from '../components/landing/LandingMissions';
import LandingProgress from '../components/landing/LandingProgress';
import LandingCTA from '../components/landing/LandingCTA';
import LandingFooter from '../components/landing/LandingFooter';
import './LandingPage.css';

export default function LandingPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="landing-page">
      {/* Sticky Cinematic Navbar */}
      <LandingNavbar />

      {/* Main Sections Hierarchy */}
      <main className="landing-page__main">
        {/* Section 1: Cinematic Deep Space Earth Horizon Hero */}
        <LandingHero />

        {/* Section 2: Choose Your Independent Learning Domain */}
        <LandingDomains />

        {/* Section 3: Platform Pillars — What Makes Us Different */}
        <LandingPlatformHighlights />

        {/* Section 4: The Visual Learning Engine */}
        <LandingVisualEngine />

        {/* Section 5: Mathematics Behind AI */}
        <LandingMathematics />

        {/* Section 6: Concept Universe Constellation */}
        <LandingConceptUniverse />

        {/* Section 7: Break It, Debug It, Understand It */}
        <LandingDebugging />

        {/* Section 8: AI Missions — Learn by Building */}
        <LandingMissions />

        {/* Section 9: Personal Learning Journey */}
        <LandingProgress />

        {/* Section 10: Final Call to Action */}
        <LandingCTA />
      </main>

      {/* Footer Sitemap */}
      <LandingFooter />
    </div>
  );
}
