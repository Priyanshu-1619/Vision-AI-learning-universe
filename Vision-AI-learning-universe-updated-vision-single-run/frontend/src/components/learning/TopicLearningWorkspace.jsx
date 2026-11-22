import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import TopicHeader from './TopicHeader';
import TopicELI5Card from './TopicELI5Card';
import TopicTakeawaysCard from './TopicTakeawaysCard';
import TopicActionBar from './TopicActionBar';
import TopicTableOfContents from './TopicTableOfContents';
import TopicContextualDrawer from './TopicContextualDrawer';
import TopicComparisonPanel from './TopicComparisonPanel';
import TopicMistakesPanel from './TopicMistakesPanel';
import TopicPracticeDrawer from './TopicPracticeDrawer';
import FloatingTopicNav from './FloatingTopicNav';
import ConceptExplanation from './ConceptExplanation';
import InteractiveVisualization from './InteractiveVisualization';
import MathematicsPanel from './MathematicsPanel';
import CodePlayground from './CodePlayground';
import LessonNavigation from './LessonNavigation';
import HinglishGraphExplainer from './HinglishGraphExplainer';
import {
  setTopicStatusInStorage,
  getTopicStatusFromStorage,
  markTopicStarted,
} from '../../services/roadmapProgressService';
import { markConceptExplored } from '../../concept-engine/ConceptEngine';
import './TopicLearningWorkspace.css';

/**
 * TopicLearningWorkspace
 * The master reusable 3-column learning workspace for every topic across DS, ML, and DL.
 * Left: Table of Contents (20% resizable)
 * Center Stage: Main Pedagogical Content (55% comfortable reading width)
 * Right: Dynamic Contextual Tool Drawer (25% resizable)
 * Floating: Corner Navigation Radar
 */
export default function TopicLearningWorkspace({
  concept,
  prevTopic,
  nextTopic,
  domainConcepts = [],
  labId,
  mathTopicId,
  insideModelTab,
  breakItScenario,
  whatIfExp,
  evolutionTarget,
}) {
  const navigate = useNavigate();

  // Column Resizing State
  const [leftWidth, setLeftWidth] = useState(20); // percentage
  const [rightWidth, setRightWidth] = useState(25); // percentage
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Active Tool & Section state
  const [activeTool, setActiveTool] = useState('visualizer');
  const [activeSection, setActiveSection] = useState('intro');

  // Exploration & Progress State
  const [completedSections, setCompletedSections] = useState(new Set(['intro']));
  const [isCompleted, setIsCompleted] = useState(false);

  // Sync completion status from roadmapProgressService
  useEffect(() => {
    if (concept?.id) {
      const current = getTopicStatusFromStorage(concept.id);
      setIsCompleted(current === 'completed');
      markConceptExplored(concept.id);
      markTopicStarted(concept.id, concept.domain || 'data-science');
    }
  }, [concept?.id, concept?.domain]);

  const handleToggleCompleted = () => {
    const nextState = !isCompleted;
    setIsCompleted(nextState);
    if (concept?.id) {
      setTopicStatusInStorage(
        concept.id,
        nextState ? 'completed' : 'in-progress',
        concept.domain || 'data-science',
        { estimatedMinutes: concept.estimatedMinutes || 12 }
      );
    }
  };

  // Section observer to update active section & completed progress as user scrolls
  useEffect(() => {
    const sectionIds = [
      'intro',
      'intuition',
      'takeaways',
      'how-it-works',
      'visualization',
      'mathematics',
      'code',
      'comparison',
      'mistakes',
      'practice',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveSection(id);
            setCompletedSections((prev) => new Set([...prev, id]));
          }
        }
      },
      { threshold: 0.25 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [concept?.id]);

  // Handle jump to section from TOC or Action Bar
  const handleScrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handle Action Bar selections (opens matching tool in contextual drawer and scrolls)
  const handleSelectActionBarTool = (toolId) => {
    setActiveTool(toolId);
    if (rightCollapsed) {
      setRightCollapsed(false);
    }
    // Also smooth-scroll to matching section in center stage
    const sectionMap = {
      visualizer: 'visualization',
      math: 'mathematics',
      code: 'code',
      diagram: 'how-it-works',
      compare: 'comparison',
      mistakes: 'mistakes',
    };
    if (sectionMap[toolId]) {
      handleScrollToSection(sectionMap[toolId]);
    }
  };

  // Drag Resizing Logic for Left Divider
  const isDraggingLeft = useRef(false);
  const handleLeftMouseDown = useCallback((e) => {
    e.preventDefault();
    isDraggingLeft.current = true;
    const onMouseMove = (moveEvent) => {
      if (!isDraggingLeft.current) return;
      const newPercent = (moveEvent.clientX / window.innerWidth) * 100;
      if (newPercent > 12 && newPercent < 35) {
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
      if (newPercent > 15 && newPercent < 45) {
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

  const totalSectionsCount = 10;
  const explorationPercent = Math.min(
    100,
    Math.round((completedSections.size / totalSectionsCount) * 100)
  );

  return (
    <div className="topic-workspace fade-in">
      {/* 1. LEFT COLUMN: Table of Contents */}
      <div
        className="topic-workspace__col topic-workspace__col--left"
        style={{
          width: leftCollapsed ? '54px' : `${leftWidth}%`,
          flexShrink: 0,
        }}
      >
        <TopicTableOfContents
          activeSection={activeSection}
          completedSections={completedSections}
          onSelectSection={handleScrollToSection}
          collapsed={leftCollapsed}
          onToggleCollapse={() => setLeftCollapsed(!leftCollapsed)}
          explorationPercent={explorationPercent}
        />
      </div>

      {/* Left Resizer Handle */}
      {!leftCollapsed && (
        <div
          className="workspace-resizer workspace-resizer--left"
          onMouseDown={handleLeftMouseDown}
          role="separator"
          aria-orientation="vertical"
        />
      )}

      {/* 2. CENTER STAGE: Main Learning Content */}
      <main className="topic-workspace__col topic-workspace__col--center">
        <div className="center-stage-container">
          {/* Section 1: Topic Header & Quick Metadata */}
          <div id="intro">
            <TopicHeader
              title={concept.title}
              subtitle={concept.summary || concept.definition}
              domain={concept.domain}
              category={concept.category}
              difficulty={concept.difficulty || 'intermediate'}
              estimatedMinutes={concept.estimatedMinutes || 12}
              prerequisites={concept.prerequisites || []}
              isCompleted={isCompleted}
              onToggleCompleted={handleToggleCompleted}
              accentColor="#38BDF8"
            />
          </div>

          {/* Section 2: ELI5 & Core Intuition Box */}
          <div id="intuition">
            <TopicELI5Card
              title={concept.title}
              eli5={concept.plainEnglish || concept.definition}
              whyItExists={concept.whyLearnThis}
              problemSolved={concept.problemSolved}
              analogy={concept.example}
            />
          </div>

          {/* Section 3: Key Takeaways (TL;DR) */}
          <div id="takeaways">
            <TopicTakeawaysCard
              title={concept.title}
              takeaways={concept.learningOutcomes || []}
            />
          </div>

          {/* Reusable Interactive Learning Action Bar */}
          <TopicActionBar
            activeAction={activeTool}
            onSelectAction={handleSelectActionBarTool}
          />

          {/* Section 4: How It Works & Structured Breakdown */}
          <div id="how-it-works">
            <ConceptExplanation
              sections={concept.sections || []}
              topicTitle={concept.title}
            />
          </div>

          {/* Section 5: Interactive Visualization & Parameter Explorer */}
          <div id="visualization" className="center-stage-section">
            <div className="section-header-row">
              <h3 className="center-stage-section-title">Interactive Visualization</h3>
              {/* Contextual Hinglish Explainer Button */}
              <HinglishGraphExplainer
                topicKey={concept.id}
                topicTitle={concept.title}
              />
            </div>
            <InteractiveVisualization
              conceptId={concept.id}
              conceptTitle={concept.title}
              labId={labId}
              mathTopicId={mathTopicId}
              insideModelTab={insideModelTab}
              breakItScenario={breakItScenario}
              whatIfExp={whatIfExp}
              evolutionTarget={evolutionTarget}
            />
          </div>

          {/* Section 6: Mathematical Foundation & Walkthrough */}
          <div id="mathematics" className="center-stage-section">
            <MathematicsPanel
              formulas={concept.mathematics?.formulas || []}
              mathExplanation={concept.mathematics?.explanation || ''}
              mathWalkthrough={concept.mathWalkthrough}
              mathTopicId={mathTopicId}
              topicTitle={concept.title}
            />
          </div>

          {/* Section 7: Practical Code Implementation */}
          <div id="code" className="center-stage-section">
            <CodePlayground
              codeExample={concept.codeExample}
              topicTitle={concept.title}
            />
          </div>

          {/* Section 8: Compare & Contrast */}
          <div id="comparison" className="center-stage-section">
            <TopicComparisonPanel
              title={concept.title}
              comparisons={concept.comparisons}
            />
          </div>

          {/* Section 9: Common Mistakes & Edge Cases */}
          <div id="mistakes" className="center-stage-section">
            <TopicMistakesPanel
              title={concept.title}
              mistakes={concept.mistakes}
            />
          </div>

          {/* Section 10: Active Recall & Practice Drawer */}
          <div id="practice" className="center-stage-section">
            <TopicPracticeDrawer
              topicId={concept.id}
              title={concept.title}
              quiz={concept.quiz || []}
              flashcards={concept.flashcards || []}
              onProgressUpdate={(evt) => {
                setCompletedSections((prev) => new Set([...prev, 'practice']));
              }}
            />
          </div>

          {/* Footer Navigation: Previous & Next Topic */}
          <LessonNavigation
            concept={concept}
            prevConcept={prevTopic}
            nextConcept={nextTopic}
            relatedConcepts={concept.relatedTopics || []}
          />
        </div>
      </main>

      {/* Right Resizer Handle */}
      {!rightCollapsed && (
        <div
          className="workspace-resizer workspace-resizer--right"
          onMouseDown={handleRightMouseDown}
          role="separator"
          aria-orientation="vertical"
        />
      )}

      {/* 3. RIGHT COLUMN: Dynamic Contextual Tool Drawer */}
      <div
        className="topic-workspace__col topic-workspace__col--right"
        style={{
          width: rightCollapsed ? '48px' : `${rightWidth}%`,
          flexShrink: 0,
        }}
      >
        <TopicContextualDrawer
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          concept={concept}
          labId={labId}
          mathTopicId={mathTopicId}
          insideModelTab={insideModelTab}
          breakItScenario={breakItScenario}
          whatIfExp={whatIfExp}
          evolutionTarget={evolutionTarget}
          collapsed={rightCollapsed}
          onToggleCollapse={() => setRightCollapsed(!rightCollapsed)}
        />
      </div>

      {/* Floating Corner Navigation Radar */}
      <FloatingTopicNav
        currentTopic={concept}
        prevTopic={prevTopic}
        nextTopic={nextTopic}
        domain={concept.domain || 'data-science'}
        onReturnToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
    </div>
  );
}
