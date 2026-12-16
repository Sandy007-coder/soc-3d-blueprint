import {
  BookOpen,
  Eye,
  EyeOff,
  Home,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Tag,
} from 'lucide-react';
import { ScopeFilterMode } from '../../types/blueprint';
import { CameraPreset } from '../scene/CameraRig';

interface TopBarProps {
  viewNumber: number;
  viewTitle: string;
  isOverview: boolean;
  scopeMode: ScopeFilterMode;
  animateFlow: boolean;
  showLabels: boolean;
  showEdgeLabels: boolean;
  showLegend: boolean;
  onChangeScopeMode: (mode: ScopeFilterMode) => void;
  onToggleAnimate: () => void;
  onToggleLabels: () => void;
  onToggleEdgeLabels: () => void;
  onToggleLegend: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onReturnOverview: () => void;
}

export function TopBar({
  viewNumber,
  viewTitle,
  isOverview,
  scopeMode,
  animateFlow,
  showLabels,
  showEdgeLabels,
  showLegend,
  onChangeScopeMode,
  onToggleAnimate,
  onToggleLabels,
  onToggleEdgeLabels,
  onToggleLegend,
  onCameraPreset,
  onReturnOverview,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-badge">
          <Shield size={18} />
        </div>
        <div className="brand-text">
          <div className="brand-title">
            <span>soc-platform</span>
            <span className="brand-pill">3D ARCHITECTURE BLUEPRINT</span>
          </div>
          <div className="brand-sub">
            View {viewNumber}/11: <strong>{viewTitle}</strong>
          </div>
        </div>
      </div>

      <div className="topbar-controls">
        {/* Scope Filter Switcher (MVP vs Advanced) */}
        <div className="segmented-control" role="group" aria-label="Feature scope visibility">
          <button
            type="button"
            className={`seg-btn ${scopeMode === 'all' ? 'is-active' : ''}`}
            onClick={() => onChangeScopeMode('all')}
            title="Show both MVP core and Advanced features"
          >
            All Features
          </button>
          <button
            type="button"
            className={`seg-btn ${scopeMode === 'mvp-only' ? 'is-active' : ''}`}
            onClick={() => onChangeScopeMode('mvp-only')}
            title="Focus exclusively on required MVP core components"
          >
            MVP Core Only
          </button>
          <button
            type="button"
            className={`seg-btn ${scopeMode === 'highlight-advanced' ? 'is-active' : ''}`}
            onClick={() => onChangeScopeMode('highlight-advanced')}
            title="Highlight optional post-MVP Advanced features"
          >
            Highlight ADV
          </button>
        </div>

        {/* Camera Controls */}
        <div className="control-group" role="group" aria-label="Camera controls">
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => onCameraPreset('default')}
            title="Reset camera to default isometric angle"
          >
            <RotateCcw size={14} />
            <span>Reset Camera</span>
          </button>
          <button
            type="button"
            className="ctrl-btn compact"
            onClick={() => onCameraPreset('top')}
            title="Top-down architectural view"
          >
            Top
          </button>
          <button
            type="button"
            className="ctrl-btn compact"
            onClick={() => onCameraPreset('front')}
            title="Front elevation view"
          >
            Front
          </button>
        </div>

        {/* Scene Visual Toggles */}
        <div className="control-group">
          <button
            type="button"
            className={`ctrl-btn compact ${animateFlow ? 'is-on' : ''}`}
            onClick={onToggleAnimate}
            title="Toggle animated data-flow particles"
          >
            {animateFlow ? <Pause size={13} /> : <Play size={13} />}
            <span>Flow</span>
          </button>
          <button
            type="button"
            className={`ctrl-btn compact ${showLabels ? 'is-on' : ''}`}
            onClick={onToggleLabels}
            title="Toggle 3D component labels"
          >
            {showLabels ? <Eye size={13} /> : <EyeOff size={13} />}
            <span>Labels</span>
          </button>
          <button
            type="button"
            className={`ctrl-btn compact ${showEdgeLabels ? 'is-on' : ''}`}
            onClick={onToggleEdgeLabels}
            title="Toggle all arrow protocol labels"
          >
            <Tag size={13} />
            <span>Arrows</span>
          </button>
          <button
            type="button"
            className={`ctrl-btn ${showLegend ? 'is-on' : ''}`}
            onClick={onToggleLegend}
            title="Open architectural legend"
          >
            <BookOpen size={14} />
            <span>Legend</span>
          </button>
          {!isOverview && (
            <button
              type="button"
              className="ctrl-btn accent-btn"
              onClick={onReturnOverview}
              title="Return to View 1 Overview"
            >
              <Home size={14} />
              <span>Overview</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
