import { useState } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import {
  markConceptExplored,
} from '../../concept-engine/ConceptEngine';
import {
  markTopicCompleted,
} from '../../services/roadmapProgressService';
import './KnowledgeCheck.css';

export default function KnowledgeCheck({
  quiz = [],
  conceptId,
  conceptDomain = 'data-science',
  onComplete,
}) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showExplanations, setShowExplanations] = useState({});

  if (!quiz || quiz.length === 0) return null;

  const handleSelectOption = (qIdx, optIdx) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx,
    }));
    setShowExplanations((prev) => ({
      ...prev,
      [qIdx]: true,
    }));

    // Check if all questions are answered correctly
    const updated = { ...selectedAnswers, [qIdx]: optIdx };
    const allAnswered = quiz.every((q, idx) => updated[idx] !== undefined);
    const allCorrect = quiz.every((q, idx) => updated[idx] === q.correct);

    if (allAnswered && allCorrect && conceptId) {
      markConceptExplored(conceptId);
      markTopicCompleted(conceptId, conceptDomain);
      if (onComplete) onComplete();
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowExplanations({});
  };

  const correctCount = quiz.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.correct ? acc + 1 : acc),
    0
  );

  const allDone = Object.keys(selectedAnswers).length === quiz.length;
  const isMastered = allDone && correctCount === quiz.length;

  return (
    <section className="knowledge-check-section" id="quiz">
      <div className="knowledge-check__head">
        <div className="knowledge-check__kicker-wrap">
          <HelpCircle size={18} className="knowledge-check__kicker-icon" />
          <span className="knowledge-check__kicker">Assessment</span>
        </div>
        <div className="knowledge-check__title-row">
          <div>
            <h2 className="knowledge-check__title">Knowledge Check</h2>
            <p className="knowledge-check__desc">
              Test your understanding with conceptual questions. Answer correctly to solidify your learning and mark this topic complete.
            </p>
          </div>

          {allDone && (
            <div className="knowledge-check__score-badge">
              <Trophy size={16} className={isMastered ? 'score-icon--mastered' : ''} />
              <span>
                Score: {correctCount}/{quiz.length}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="knowledge-check__questions">
        {quiz.map((q, qIdx) => {
          const userAns = selectedAnswers[qIdx];
          const hasAnswered = userAns !== undefined;
          const isCorrect = userAns === q.correct;

          return (
            <Card key={qIdx} hoverable={false} className="quiz-question-card">
              <div className="quiz-question__header">
                <span className="quiz-question__number">Question {qIdx + 1} of {quiz.length}</span>
                {hasAnswered && (
                  <span
                    className={`quiz-question__status-tag ${
                      isCorrect ? 'status-tag--correct' : 'status-tag--incorrect'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={13} /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle size={13} /> Review Concept
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="quiz-question__text">{q.question}</h3>

              {/* Options */}
              <div className="quiz-options-list">
                {q.options.map((optionText, optIdx) => {
                  const isSelected = userAns === optIdx;
                  const isThisCorrect = optIdx === q.correct;

                  let optClass = 'quiz-option-btn';
                  if (hasAnswered) {
                    if (isThisCorrect) {
                      optClass += ' quiz-option-btn--correct';
                    } else if (isSelected && !isThisCorrect) {
                      optClass += ' quiz-option-btn--incorrect';
                    } else {
                      optClass += ' quiz-option-btn--dimmed';
                    }
                  } else if (isSelected) {
                    optClass += ' quiz-option-btn--selected';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      className={optClass}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      disabled={hasAnswered}
                    >
                      <span className="quiz-option-letter">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="quiz-option-label">{optionText}</span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation Feedback */}
              {hasAnswered && showExplanations[qIdx] && (
                <div
                  className={`quiz-explanation-box ${
                    isCorrect ? 'quiz-explanation-box--correct' : 'quiz-explanation-box--incorrect'
                  }`}
                >
                  <span className="quiz-explanation-label">
                    {isCorrect ? 'Why this is correct:' : 'Explanation:'}
                  </span>
                  <p className="quiz-explanation-text">{q.explanation}</p>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {allDone && (
        <div className="knowledge-check__footer">
          {isMastered ? (
            <div className="quiz-congrats-box">
              <CheckCircle2 size={24} className="quiz-congrats-icon" />
              <div>
                <h4 className="quiz-congrats-title">Concept Mastered!</h4>
                <p className="quiz-congrats-desc">
                  You answered all questions correctly. This topic has been marked as complete in your curriculum and synchronized with the backend.
                </p>
              </div>
            </div>
          ) : (
            <button type="button" className="quiz-retry-btn" onClick={handleReset}>
              <RotateCcw size={14} />
              <span>Retry Knowledge Check</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
