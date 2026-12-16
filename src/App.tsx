import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BLUEPRINT_VIEWS, VIEW_BY_ID } from './data/views';
import { BlueprintNode, ScopeFilterMode, ViewId } from './types/blueprint';
import { CameraPreset } from './components/scene/CameraRig';
import { SceneCanvas } from './components/scene/SceneCanvas';
import { ViewSidebar } from './components/ui/ViewSidebar';
import { TopBar } from './components/ui/TopBar';
import { InspectorPanel } from './components/ui/InspectorPanel';
import { LegendModal } from './components/ui/LegendModal';
import { FlowPlayer } from './components/ui/FlowPlayer';

export function App() {
  const [activeViewId, setActiveViewId] = useState<ViewId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<BlueprintNode | null>(null);
  const [scopeMode, setScopeMode] = useState<ScopeFilterMode>('all');
  const [animateFlow, setAnimateFlow] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [showLegend, setShowLegend] = useState(false);

  const [presetTrigger, setPresetTrigger] = useState<{ preset: CameraPreset; seq: number }>({
    preset: 'default',
    seq: 0,
  });
  const [focusPoint, setFocusPoint] = useState<[number, number, number] | null>(null);

  // Guided flow tour state (available on Views 1, 2, 7)
  const [flowStepIndex, setFlowStepIndex] = useState<number | null>(null);
  const [isFlowPlaying, setIsFlowPlaying] = useState(false);

  const activeView = useMemo(() => VIEW_BY_ID[activeViewId], [activeViewId]);

  const handleSelectView = useCallback((id: ViewId) => {
    setActiveViewId(id);
    setSelectedNode(null);
    setFocusPoint(null);
    setFlowStepIndex(null);
    setIsFlowPlaying(false);
    setPresetTrigger((prev) => ({ preset: 'default', seq: prev.seq + 1 }));
  }, []);

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    setFocusPoint(null);
    setPresetTrigger((prev) => ({ preset, seq: prev.seq + 1 }));
  }, []);

  const handleFocusNode = useCallback((node: BlueprintNode) => {
    setFocusPoint([node.position[0], node.position[1], node.position[2]]);
  }, []);

  // Auto-advance guided flow tour
  useEffect(() => {
    if (!isFlowPlaying || !activeView.flowSteps || activeView.flowSteps.length === 0) return;
    const timer = window.setInterval(() => {
      setFlowStepIndex((prev) => {
        const steps = activeView.flowSteps ?? [];
        if (prev === null) return 0;
        if (prev + 1 >= steps.length) {
          setIsFlowPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isFlowPlaying, activeView.flowSteps]);

  // Sync selected node & camera focus when flow step changes
  const flowActiveNodeId = useMemo(() => {
    if (flowStepIndex === null || !activeView.flowSteps) return null;
    return activeView.flowSteps[flowStepIndex]?.nodeId ?? null;
  }, [activeView.flowSteps, flowStepIndex]);

  useEffect(() => {
    if (!flowActiveNodeId) return;
    const node = activeView.nodes.find((n) => n.id === flowActiveNodeId) ?? null;
    if (node) {
      setSelectedNode(node);
      setFocusPoint([node.position[0], node.position[1], node.position[2]]);
    }
  }, [flowActiveNodeId, activeView.nodes]);

  const handleStartOrTogglePlay = useCallback(() => {
    if (!activeView.flowSteps || activeView.flowSteps.length === 0) return;
    if (flowStepIndex === null) {
      setFlowStepIndex(0);
      setIsFlowPlaying(true);
    } else {
      setIsFlowPlaying((p) => !p);
    }
  }, [activeView.flowSteps, flowStepIndex]);

  const handlePrevFlow = useCallback(() => {
    if (!activeView.flowSteps) return;
    setIsFlowPlaying(false);
    setFlowStepIndex((prev) => (prev === null ? 0 : Math.max(0, prev - 1)));
  }, [activeView.flowSteps]);

  const handleNextFlow = useCallback(() => {
    if (!activeView.flowSteps) return;
    setIsFlowPlaying(false);
    const maxIdx = activeView.flowSteps.length - 1;
    setFlowStepIndex((prev) => (prev === null ? 0 : Math.min(maxIdx, prev + 1)));
  }, [activeView.flowSteps]);

  const handleStopFlow = useCallback(() => {
    setIsFlowPlaying(false);
    setFlowStepIndex(null);
    setFocusPoint(null);
    setPresetTrigger((prev) => ({ preset: 'default', seq: prev.seq + 1 }));
  }, []);

  const currentIdx = BLUEPRINT_VIEWS.findIndex((v) => v.id === activeView.id);
  const prevView = currentIdx > 0 ? BLUEPRINT_VIEWS[currentIdx - 1] : null;
  const nextView =
    currentIdx < BLUEPRINT_VIEWS.length - 1 ? BLUEPRINT_VIEWS[currentIdx + 1] : null;

  return (
    <div className="app-shell">
      <TopBar
        viewNumber={activeView.number}
        viewTitle={activeView.title}
        isOverview={activeView.id === 'overview'}
        scopeMode={scopeMode}
        animateFlow={animateFlow}
        showLabels={showLabels}
        showEdgeLabels={showEdgeLabels}
        showLegend={showLegend}
        onChangeScopeMode={setScopeMode}
        onToggleAnimate={() => setAnimateFlow((v) => !v)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleEdgeLabels={() => setShowEdgeLabels((v) => !v)}
        onToggleLegend={() => setShowLegend((v) => !v)}
        onCameraPreset={handleCameraPreset}
        onReturnOverview={() => handleSelectView('overview')}
      />

      <div className="workspace-body">
        <ViewSidebar
          activeView={activeView}
          isOpen={sidebarOpen}
          onToggleOpen={() => setSidebarOpen((o) => !o)}
          onSelectView={handleSelectView}
        />

        <main className="canvas-stage">
          <div className="stage-top-strip">
            <div className="view-floating-badge">
              <div className="vfb-title">
                View {activeView.number}: {activeView.title}
              </div>
              <div className="vfb-sub">{activeView.subtitle}</div>
            </div>

            <div className="view-pager" aria-label="View pagination">
              <button
                type="button"
                className="icon-btn"
                disabled={!prevView}
                onClick={() => prevView && handleSelectView(prevView.id)}
                title={prevView ? `Previous: ${prevView.title}` : 'First view'}
              >
                <ChevronLeft size={15} />
              </button>
              <span className="pager-text">
                {activeView.number} / {BLUEPRINT_VIEWS.length}
              </span>
              <button
                type="button"
                className="icon-btn"
                disabled={!nextView}
                onClick={() => nextView && handleSelectView(nextView.id)}
                title={nextView ? `Next: ${nextView.title}` : 'Last view'}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <SceneCanvas
            view={activeView}
            selectedNode={selectedNode}
            flowActiveNodeId={flowActiveNodeId}
            scopeMode={scopeMode}
            animateFlow={animateFlow}
            showLabels={showLabels}
            showEdgeLabels={showEdgeLabels}
            presetTrigger={presetTrigger}
            focusPoint={focusPoint}
            onSelectNode={(node) => {
              setIsFlowPlaying(false);
              setFlowStepIndex(null);
              setSelectedNode(node);
            }}
          />

          {activeView.flowSteps && activeView.flowSteps.length > 0 && (
            <FlowPlayer
              steps={activeView.flowSteps}
              activeStepIndex={flowStepIndex}
              isPlaying={isFlowPlaying}
              onStartOrTogglePlay={handleStartOrTogglePlay}
              onPrev={handlePrevFlow}
              onNext={handleNextFlow}
              onStop={handleStopFlow}
            />
          )}

          {showLegend && <LegendModal onClose={() => setShowLegend(false)} />}
        </main>

        <InspectorPanel
          view={activeView}
          selectedNode={selectedNode}
          onSelectNode={(node) => {
            setIsFlowPlaying(false);
            setFlowStepIndex(null);
            setSelectedNode(node);
          }}
          onFocusNode={handleFocusNode}
          onStartFlowTour={
            activeView.flowSteps && activeView.flowSteps.length > 0
              ? () => {
                  setFlowStepIndex(0);
                  setIsFlowPlaying(true);
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
