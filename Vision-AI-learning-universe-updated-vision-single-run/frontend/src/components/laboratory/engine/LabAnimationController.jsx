import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, FastForward } from 'lucide-react';
import './LabAnimationController.css';

/**
 * LabAnimationController
 * Reusable animation playback and step-by-step execution bar.
 * Controls iterations, learning steps, epochs, and simulation playback.
 */
export default function LabAnimationController({
  currentStep = 0,
  totalSteps = 20,
  isPlaying = false,
  onPlay = null,
  onPause = null,
  onStepChange = null,
  onReset = null,
  stepLabel = 'Iteration',
  fps = 3,
  onFpsChange = null,
}) {
  const [internalPlaying, setInternalPlaying] = useState(isPlaying);
  const activePlaying = onPlay ? isPlaying : internalPlaying;

  // Auto-advance steps if playing
  useEffect(() => {
    let timer = null;
    if (activePlaying && onStepChange) {
      timer = setInterval(() => {
        onStepChange((prev) => {
          if (prev >= totalSteps - 1) {
            if (onPause) onPause();
            else setInternalPlaying(false);
            return totalSteps - 1;
          }
          return prev + 1;
        });
      }, 1000 / fps);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activePlaying, fps, totalSteps, onStepChange, onPause]);

  const handleTogglePlay = () => {
    if (activePlaying) {
      if (onPause) onPause();
      else setInternalPlaying(false);
    } else {
      if (currentStep >= totalSteps - 1 && onStepChange) {
        onStepChange(0);
      }
      if (onPlay) onPlay();
      else setInternalPlaying(true);
    }
  };

  const handlePrev = () => {
    if (onStepChange && currentStep > 0) {
      onStepChange(currentStep - 1);
    }
  };

  const handleNext = () => {
    if (onStepChange && currentStep < totalSteps - 1) {
      onStepChange(currentStep + 1);
    }
  };

  return (
    <div className="lab-animation-controller">
      <div className="anim-control-head">
        <span className="anim-step-badge">
          {stepLabel}: {currentStep + 1} / {totalSteps}
        </span>

        {/* Speed Selector */}
        {onFpsChange && (
          <div className="anim-speed-selector">
            <span className="speed-label">Speed:</span>
            {[1, 3, 6, 12].map((val) => (
              <button
                key={val}
                type="button"
                className={`speed-pill ${fps === val ? 'speed-pill--active' : ''}`}
                onClick={() => onFpsChange(val)}
              >
                {val}x
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="anim-control-buttons">
        {onReset && (
          <button
            type="button"
            className="btn-anim-nav"
            onClick={onReset}
            title="Reset to step 0"
          >
            <RotateCcw size={14} />
          </button>
        )}

        <button
          type="button"
          className="btn-anim-nav"
          onClick={handlePrev}
          disabled={currentStep <= 0}
          title="Previous Step"
        >
          <SkipBack size={14} />
        </button>

        <button
          type="button"
          className={`btn-anim-play ${activePlaying ? 'btn-anim-play--playing' : ''}`}
          onClick={handleTogglePlay}
          title={activePlaying ? 'Pause Animation' : 'Play Step-by-Step'}
        >
          {activePlaying ? <Pause size={16} /> : <Play size={16} />}
          <span>{activePlaying ? 'Pause' : 'Play'}</span>
        </button>

        <button
          type="button"
          className="btn-anim-nav"
          onClick={handleNext}
          disabled={currentStep >= totalSteps - 1}
          title="Next Step"
        >
          <SkipForward size={14} />
        </button>
      </div>

      {/* Progress Slider Track */}
      {onStepChange && (
        <input
          type="range"
          className="anim-progress-slider"
          min={0}
          max={totalSteps - 1}
          value={currentStep}
          onChange={(e) => onStepChange(parseInt(e.target.value, 10))}
        />
      )}
    </div>
  );
}
