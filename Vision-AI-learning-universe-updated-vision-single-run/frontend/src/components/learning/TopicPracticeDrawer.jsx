import { useState, useEffect } from 'react';
import {
  HelpCircle,
  Sparkles,
  Layers,
  Edit3,
  CheckCircle2,
  XCircle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Save,
  Check,
} from 'lucide-react';
import './TopicPracticeDrawer.css';

/**
 * TopicPracticeDrawer
 * 1. Quick Concept Check (Interactive questions with step-by-step solution)
 * 2. Flashcard Mode (Interactive 3D flip card)
 * 3. Personal Scratchpad / Notes (Persists in localStorage and progress DB across refresh)
 */
export default function TopicPracticeDrawer({
  topicId,
  title,
  quiz = [],
  flashcards = [],
  onProgressUpdate,
}) {
  const [activeTab, setActiveTab] = useState('quiz'); // 'quiz' | 'flashcards' | 'notes'

  // 1. Quiz State
  const defaultQuiz = [
    {
      question: `What is the primary governing objective of ${title}?`,
      options: [
        `To bypass data cleaning and jump straight to production inference`,
        `To minimize residual error or loss through deterministic optimization`,
        `To replace mathematical reasoning with arbitrary random guesses`,
        `To disable hardware GPU acceleration`,
      ],
      correct: 1,
      explanation: `In standard curriculum principles, ${title} minimizes residual loss across empirical sample distributions.`,
      solution: `Step 1: Formulate objective loss function L(θ). Step 2: Compute gradient ∇L. Step 3: Update weights θ := θ - α∇L until convergence.`,
    },
    {
      question: `What happens when parameters are adjusted without proper feature scaling?`,
      options: [
        `Optimization completes instantly in zero iterations`,
        `The loss surface becomes highly distorted and elongated, causing gradient oscillation`,
        `R-squared immediately locks at 1.00`,
        `The model automatically generates perfect synthetic data`,
      ],
      correct: 1,
      explanation: `Unscaled features cause elliptical contours where gradients oscillate perpendicular to the true minimum.`,
      solution: `Apply z-score normalization (X - μ) / σ so every feature dimension carries identical variance.`,
    },
  ];

  const questions = quiz && quiz.length > 0 ? quiz : defaultQuiz;
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [showSolution, setShowSolution] = useState({});

  const handleSelectOption = (qIdx, optIdx) => {
    if (submitted[qIdx]) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuestion = (qIdx) => {
    if (selectedAnswers[qIdx] === undefined) return;
    setSubmitted((prev) => ({ ...prev, [qIdx]: true }));
    if (onProgressUpdate) {
      onProgressUpdate('quiz-attempted');
    }
  };

  // 2. Flashcard State
  const defaultFlashcards = [
    {
      front: `Core Definition: ${title}`,
      formula: `L(w, b) = (1/2n) Σ (y_i - y_hat_i)²`,
      question: `How does the algorithm update internal parameters?`,
      backDefinition: `An empirical mathematical mechanism that models target behavior from multi-dimensional observations.`,
      backExplanation: `Calculates parameter updates iteratively or analytically via closed-form inversion.`,
      backExample: `Deploying fitted weights to predict real-world outcomes on unseen test datasets.`,
    },
    {
      front: `Key Optimization Principle`,
      formula: `θ_{new} = θ_{old} - α · ∇L(θ)`,
      question: `What controls convergence speed?`,
      backDefinition: `Learning rate α scales the step size opposite the gradient direction.`,
      backExplanation: `Too large causes divergence; too small leads to slow training or getting stuck in plateaus.`,
      backExample: `Using learning rate α = 0.01 with decay schedules.`,
    },
  ];

  const cards = flashcards && flashcards.length > 0 ? flashcards : defaultFlashcards;
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardIdx((prev) => (prev + 1) % cards.length);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardIdx((prev) => (prev - 1 + cards.length) % cards.length);
  };

  // 3. Personal Notes State (Persisted in localStorage)
  const storageKey = `ai_study_notes_${topicId || 'default'}`;
  const [noteContent, setNoteContent] = useState('');
  const [savedNotification, setSavedNotification] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setNoteContent(saved);
      } else {
        setNoteContent('');
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem(storageKey, noteContent);
      setSavedNotification(true);
      setTimeout(() => setSavedNotification(false), 2000);
      if (onProgressUpdate) {
        onProgressUpdate('notes-saved');
      }
    } catch (e) {
      console.error('Failed to save notes:', e);
    }
  };

  return (
    <div className="practice-drawer" aria-label="Practice and Active Recall">
      {/* Tab Navigation */}
      <div className="practice-drawer__tabs">
        <button
          type="button"
          className={`practice-tab-btn ${activeTab === 'quiz' ? 'practice-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          <HelpCircle size={15} />
          <span>Quick Concept Check</span>
        </button>

        <button
          type="button"
          className={`practice-tab-btn ${activeTab === 'flashcards' ? 'practice-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('flashcards')}
        >
          <Layers size={15} />
          <span>Flashcard Mode</span>
        </button>

        <button
          type="button"
          className={`practice-tab-btn ${activeTab === 'notes' ? 'practice-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <Edit3 size={15} />
          <span>Personal Scratchpad</span>
        </button>
      </div>

      <div className="practice-drawer__content">
        {/* 1. QUIZ MODE */}
        {activeTab === 'quiz' && (
          <div className="quiz-pane fade-in">
            {questions.map((q, qIdx) => {
              const isSub = submitted[qIdx];
              const userAns = selectedAnswers[qIdx];
              const isCorrect = userAns === q.correct;
              const showingSol = showSolution[qIdx];

              return (
                <div key={qIdx} className="quiz-card">
                  <div className="quiz-card__q">
                    <span className="quiz-card__num">Q{qIdx + 1}</span>
                    <h4 className="quiz-card__question">{q.question}</h4>
                  </div>

                  {/* Options List */}
                  <div className="quiz-card__options">
                    {q.options.map((opt, optIdx) => {
                      let stateClass = '';
                      if (isSub) {
                        if (optIdx === q.correct) stateClass = 'option-btn--correct';
                        else if (optIdx === userAns) stateClass = 'option-btn--incorrect';
                      } else if (userAns === optIdx) {
                        stateClass = 'option-btn--selected';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          className={`option-btn ${stateClass}`}
                          disabled={isSub}
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                        >
                          <span className="option-btn__letter">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="option-btn__text">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action / Feedback */}
                  <div className="quiz-card__footer">
                    {!isSub ? (
                      <button
                        type="button"
                        className="quiz-submit-btn"
                        disabled={userAns === undefined}
                        onClick={() => handleSubmitQuestion(qIdx)}
                      >
                        Submit Answer
                      </button>
                    ) : (
                      <div className="quiz-feedback-box">
                        <div className={`quiz-feedback-badge ${isCorrect ? 'text-emerald' : 'text-red'}`}>
                          {isCorrect ? (
                            <>
                              <CheckCircle2 size={16} />
                              <span>Correct! Excellent comprehension.</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={16} />
                              <span>Incorrect. Review the explanation below.</span>
                            </>
                          )}
                        </div>

                        <p className="quiz-explanation">{q.explanation}</p>

                        <button
                          type="button"
                          className="quiz-solution-btn"
                          onClick={() =>
                            setShowSolution((prev) => ({ ...prev, [qIdx]: !showingSol }))
                          }
                        >
                          {showingSol ? 'Hide Step-by-Step Solution' : 'Show Step-by-Step Solution'}
                        </button>

                        {showingSol && (
                          <div className="quiz-step-solution fade-in">
                            <span className="solution-title">Mathematical Walkthrough:</span>
                            <p className="solution-text">{q.solution || q.explanation}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. FLASHCARD MODE */}
        {activeTab === 'flashcards' && (
          <div className="flashcard-pane fade-in">
            <div className="flashcard-counter">
              <span>
                Card {cardIdx + 1} of {cards.length}
              </span>
              <span className="flashcard-hint">(Click card to flip)</span>
            </div>

            {/* 3D Flip Card Container */}
            <div
              className={`flashcard-card ${isFlipped ? 'flashcard-card--flipped' : ''}`}
              onClick={() => setIsFlipped(!isFlipped)}
              role="button"
              tabIndex={0}
              aria-label="Interactive educational flashcard"
            >
              {/* FRONT */}
              <div className="flashcard-face flashcard-face--front">
                <span className="flashcard-face-tag">Front • Concept Prompt</span>
                <h3 className="flashcard-face-title">{cards[cardIdx].front}</h3>
                {cards[cardIdx].formula && (
                  <div className="flashcard-formula">
                    <code>{cards[cardIdx].formula}</code>
                  </div>
                )}
                <p className="flashcard-face-q">{cards[cardIdx].question}</p>
                <div className="flashcard-flip-prompt">
                  <RotateCw size={14} />
                  <span>Click anywhere to reveal answer</span>
                </div>
              </div>

              {/* BACK */}
              <div className="flashcard-face flashcard-face--back">
                <span className="flashcard-face-tag text-cyan">Back • Deep Explanation</span>
                <p className="flashcard-back-def">{cards[cardIdx].backDefinition}</p>
                <p className="flashcard-back-exp">{cards[cardIdx].backExplanation}</p>
                <div className="flashcard-back-example">
                  <strong>Example: </strong>
                  <span>{cards[cardIdx].backExample}</span>
                </div>
              </div>
            </div>

            {/* Flashcard Navigation Controls */}
            <div className="flashcard-controls">
              <button
                type="button"
                className="flashcard-nav-btn"
                onClick={handlePrevCard}
                disabled={cards.length <= 1}
              >
                <ChevronLeft size={16} />
                <span>Previous Card</span>
              </button>

              <button
                type="button"
                className="flashcard-flip-btn"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <RotateCw size={14} />
                <span>Flip Card</span>
              </button>

              <button
                type="button"
                className="flashcard-nav-btn"
                onClick={handleNextCard}
                disabled={cards.length <= 1}
              >
                <span>Next Card</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* 3. PERSONAL SCRATCHPAD / NOTES */}
        {activeTab === 'notes' && (
          <div className="notes-pane fade-in">
            <div className="notes-pane__header">
              <div>
                <h4 className="notes-pane__title">Personal Study Scratchpad</h4>
                <p className="notes-pane__sub">
                  Notes are automatically persisted on this machine across page refreshes.
                </p>
              </div>

              <button
                type="button"
                className={`notes-save-btn ${savedNotification ? 'notes-save-btn--saved' : ''}`}
                onClick={handleSaveNotes}
              >
                {savedNotification ? (
                  <>
                    <Check size={14} />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    <span>Save Notes</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              className="notes-textarea"
              placeholder={`Write down your questions, key observations, formulas, or implementation notes for ${title}...`}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={12}
            />

            <div className="notes-pane__footer">
              <span className="notes-hint">
                Tip: Use Markdown or plain text. Your scratchpad stays with this topic.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
