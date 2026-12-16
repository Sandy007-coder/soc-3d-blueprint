import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  GitBranch,
  Home,
  Layers,
  LayoutDashboard,
  Lock,
  Network,
  Server,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { BLUEPRINT_VIEWS } from '../../data/views';
import { BlueprintView, ViewId } from '../../types/blueprint';

interface ViewSidebarProps {
  activeView: BlueprintView;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectView: (id: ViewId) => void;
}

const VIEW_ICONS: Record<ViewId, typeof Layers> = {
  overview: Home,
  'data-flow': GitBranch,
  backend: Server,
  ingestion: Activity,
  'detection-ml': Cpu,
  storage: Database,
  'workflow-rbac': ShieldAlert,
  security: Lock,
  frontend: LayoutDashboard,
  deployment: Network,
  'mvp-advanced': Sparkles,
};

export function ViewSidebar({
  activeView,
  isOpen,
  onToggleOpen,
  onSelectView,
}: ViewSidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? 'is-open' : 'is-collapsed'}`} aria-label="Architecture Views">
      <div className="sidebar-header">
        {isOpen && (
          <div className="sidebar-title-wrap">
            <Layers size={15} className="accent-icon" />
            <span>11 Blueprint Views</span>
          </div>
        )}
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleOpen}
          title={isOpen ? 'Collapse navigation' : 'Expand navigation'}
          aria-label={isOpen ? 'Collapse navigation' : 'Expand navigation'}
        >
          {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {activeView.id !== 'overview' && (
        <div className="sidebar-overview-wrap">
          <button
            type="button"
            className="overview-return-btn"
            onClick={() => onSelectView('overview')}
            title="Return to Main 3D System Overview"
          >
            <Home size={14} />
            {isOpen && <span>Return to System Overview</span>}
          </button>
        </div>
      )}

      <nav className="sidebar-nav">
        {BLUEPRINT_VIEWS.map((view) => {
          const Icon = VIEW_ICONS[view.id];
          const isActive = view.id === activeView.id;
          return (
            <button
              key={view.id}
              type="button"
              onClick={() => onSelectView(view.id)}
              className={`view-nav-item ${isActive ? 'is-active' : ''}`}
              title={`${view.number}. ${view.title}`}
            >
              <span className="view-num">{String(view.number).padStart(2, '0')}</span>
              <Icon size={15} className="view-icon" />
              {isOpen && (
                <span className="view-label-col">
                  <span className="view-short">{view.shortTitle}</span>
                  <span className="view-count">{view.nodes.length} nodes</span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {isOpen && (
        <div className="sidebar-footer">
          <div className="controls-hint">
            <div><strong>Left drag:</strong> Rotate 3D</div>
            <div><strong>Right drag:</strong> Pan</div>
            <div><strong>Scroll:</strong> Zoom</div>
            <div><strong>Click node:</strong> Explain</div>
          </div>
        </div>
      )}
    </aside>
  );
}
