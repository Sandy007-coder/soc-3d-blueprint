import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Crosshair,
  HelpCircle,
  Info,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_META } from '../../data/categories';
import { BlueprintNode, BlueprintView } from '../../types/blueprint';

interface InspectorPanelProps {
  view: BlueprintView;
  selectedNode: BlueprintNode | null;
  onSelectNode: (node: BlueprintNode | null) => void;
  onFocusNode: (node: BlueprintNode) => void;
  onStartFlowTour?: () => void;
}

export function InspectorPanel({
  view,
  selectedNode,
  onSelectNode,
  onFocusNode,
  onStartFlowTour,
}: InspectorPanelProps) {
  if (!selectedNode) {
    return (
      <aside className="inspector-panel" aria-label="View Guide and Component Explorer">
        <div className="inspector-header">
          <div>
            <span className="eyebrow">VIEW {view.number} OF 11</span>
            <h2>{view.title}</h2>
          </div>
        </div>

        <p className="inspector-subtitle">{view.subtitle}</p>

        <div className="info-card">
          <div className="info-card-title">
            <Info size={14} />
            <span>Plain-Language Summary</span>
          </div>
          <p>{view.summary}</p>
        </div>

        <div className="takeaway-card">
          <div className="info-card-title">
            <Lightbulb size={14} />
            <span>Key Architectural Takeaway</span>
          </div>
          <p>{view.keyTakeaway}</p>
        </div>

        {view.flowSteps && view.flowSteps.length > 0 && onStartFlowTour && (
          <button type="button" className="tour-launch-btn" onClick={onStartFlowTour}>
            <Sparkles size={15} />
            <span>Follow Step-by-Step Event Flow</span>
          </button>
        )}

        <div className="component-directory">
          <div className="directory-header">
            <span>Components in this View ({view.nodes.length})</span>
            <span className="directory-hint">Click any item or 3D block</span>
          </div>
          <div className="directory-list">
            {view.nodes.map((node) => {
              const meta = CATEGORY_META[node.category];
              return (
                <button
                  key={node.id}
                  type="button"
                  className="directory-item"
                  onClick={() => onSelectNode(node)}
                >
                  <span
                    className="dir-dot"
                    style={{ backgroundColor: node.scope === 'advanced' ? '#A78BFA' : meta.color }}
                  />
                  <span className="dir-text">
                    <span className="dir-name">{node.name}</span>
                    {node.subtitle && <span className="dir-sub">{node.subtitle}</span>}
                  </span>
                  <span className={`scope-chip ${node.scope}`}>
                    {node.scope === 'advanced' ? 'ADV' : 'MVP'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    );
  }

  const meta = CATEGORY_META[selectedNode.category];

  // Find directly connected 3D nodes for one-click navigation
  const upstreamNodes = view.edges
    .filter((e) => e.to === selectedNode.id)
    .map((e) => view.nodes.find((n) => n.id === e.from))
    .filter((n): n is BlueprintNode => Boolean(n));

  const downstreamNodes = view.edges
    .filter((e) => e.from === selectedNode.id)
    .map((e) => view.nodes.find((n) => n.id === e.to))
    .filter((n): n is BlueprintNode => Boolean(n));

  return (
    <aside className="inspector-panel" aria-label="Component Explanation">
      <div className="inspector-header">
        <div className="badge-row">
          <span
            className="category-chip"
            style={{
              borderColor: `${meta.color}66`,
              color: meta.color,
              backgroundColor: `${meta.color}18`,
            }}
          >
            {meta.label}
          </span>
          <span className={`scope-chip ${selectedNode.scope}`}>
            {selectedNode.scope === 'advanced' ? 'ADVANCED (Post-MVP)' : 'MVP CORE'}
          </span>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSelectNode(null)}
          title="Close component explanation"
          aria-label="Close component explanation"
        >
          <X size={16} />
        </button>
      </div>

      <h2 className="node-detail-title">{selectedNode.name}</h2>
      {selectedNode.subtitle && <p className="inspector-subtitle">{selectedNode.subtitle}</p>}

      <button
        type="button"
        className="focus-btn"
        onClick={() => onFocusNode(selectedNode)}
      >
        <Crosshair size={14} />
        <span>Focus Camera on Component</span>
      </button>

      <div className="explain-block">
        <div className="explain-label">What it does</div>
        <p>{selectedNode.whatItDoes}</p>
      </div>

      <div className="explain-block">
        <div className="explain-label">Why the system needs it</div>
        <p>{selectedNode.whyNeeded}</p>
      </div>

      {selectedNode.jargonTip && (
        <div className="jargon-card">
          <div className="jargon-title">
            <HelpCircle size={14} />
            <span>Term Explained: {selectedNode.jargonTip.term}</span>
          </div>
          <p>{selectedNode.jargonTip.meaning}</p>
        </div>
      )}

      <div className="io-grid">
        <div className="io-box">
          <div className="io-header">
            <ArrowDownLeft size={13} />
            <span>Input comes from</span>
          </div>
          <ul>
            {selectedNode.inputsFrom.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          {upstreamNodes.length > 0 && (
            <div className="jump-chips">
              {upstreamNodes.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="jump-chip"
                  onClick={() => onSelectNode(u)}
                >
                  ← {u.shortLabel ?? u.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="io-box">
          <div className="io-header">
            <ArrowUpRight size={13} />
            <span>Output goes to</span>
          </div>
          <ul>
            {selectedNode.outputsTo.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          {downstreamNodes.length > 0 && (
            <div className="jump-chips">
              {downstreamNodes.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="jump-chip"
                  onClick={() => onSelectNode(d)}
                >
                  {d.shortLabel ?? d.name} →
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedNode.keyFacts && selectedNode.keyFacts.length > 0 && (
        <div className="facts-box">
          <div className="explain-label">Blueprint Guarantees & Details</div>
          <ul>
            {selectedNode.keyFacts.map((fact, idx) => (
              <li key={idx}>
                <CheckCircle2 size={13} className="fact-icon" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
