import { ChevronLeft, ChevronRight, Pause, Play, Square } from 'lucide-react';
import { FlowStep } from '../../types/blueprint';

interface FlowPlayerProps {
  steps: FlowStep[];
  activeStepIndex: number | null;
  isPlaying: boolean;
  onStartOrTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStop: () => void;
}

export function FlowPlayer({
  steps,
  activeStepIndex,
  isPlaying,
  onStartOrTogglePlay,
  onPrev,
  onNext,
  onStop,
}: FlowPlayerProps) {
  const current = activeStepIndex !== null ? steps[activeStepIndex] : null;

  return (
    <div className="flow-player" role="region" aria-label="Guided Event Flow Walkthrough">
      <div className="flow-controls">
        <button
          type="button"
          className="flow-play-btn"
          onClick={onStartOrTogglePlay}
          title={isPlaying ? 'Pause guided tour' : 'Play step-by-step event flow'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span>{current ? (isPlaying ? 'Pause' : 'Resume') : 'Follow Event Flow'}</span>
        </button>

        {current && (
          <>
            <button type="button" className="icon-btn" onClick={onPrev} title="Previous step">
              <ChevronLeft size={15} />
            </button>
            <span className="flow-counter">
              {activeStepIndex! + 1} / {steps.length}
            </span>
            <button type="button" className="icon-btn" onClick={onNext} title="Next step">
              <ChevronRight size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={onStop} title="Stop walkthrough">
              <Square size={12} />
            </button>
          </>
        )}
      </div>

      {current ? (
        <div className="flow-narration">
          <strong>{current.title}:</strong> {current.narration}
        </div>
      ) : (
        <div className="flow-narration muted">
          Step through the end-to-end journey visually ({steps.length} stages) or click any 3D component to inspect it.
        </div>
      )}
    </div>
  );
}
