import { X } from 'lucide-react';
import { CATEGORY_META, EDGE_KIND_COLORS } from '../../data/categories';

interface LegendModalProps {
  onClose: () => void;
}

export function LegendModal({ onClose }: LegendModalProps) {
  const categories = Object.values(CATEGORY_META);

  return (
    <div className="legend-card" role="dialog" aria-label="3D Architecture Legend">
      <div className="legend-header">
        <h3>Architecture Legend</h3>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close legend">
          <X size={15} />
        </button>
      </div>

      <div className="legend-section">
        <div className="legend-label">Component Categories</div>
        <div className="legend-grid">
          {categories.map((cat) => (
            <div key={cat.id} className="legend-item">
              <span className="legend-swatch" style={{ backgroundColor: cat.color }} />
              <div>
                <div className="legend-name">{cat.label}</div>
                <div className="legend-desc">{cat.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="legend-section">
        <div className="legend-label">MVP vs. Advanced & 3D Shapes</div>
        <div className="legend-rows">
          <div className="legend-row">
            <span className="scope-chip mvp">MVP</span>
            <span>Solid 3D blocks = Required core capabilities in the demonstrable MVP.</span>
          </div>
          <div className="legend-row">
            <span className="scope-chip advanced">ADV</span>
            <span>Purple wireframe halo + dashed pipes = Optional post-MVP enhancements.</span>
          </div>
          <div className="legend-row">
            <span className="shape-pill">Cylinders</span>
            <span>Persistent data stores (PostgreSQL, OpenSearch, Redis, Registries).</span>
          </div>
          <div className="legend-row">
            <span className="shape-pill">Hexagons</span>
            <span>Security barriers, RBAC, Audit chains, and Rule Evaluators.</span>
          </div>
          <div className="legend-row">
            <span className="shape-pill">Stacks / Prisms</span>
            <span>Buffered Redis Streams (stacks) & ML Anomaly Models (prisms).</span>
          </div>
        </div>
      </div>

      <div className="legend-section">
        <div className="legend-label">Directional Flow Arrows</div>
        <div className="edge-legend-row">
          <span>
            <i style={{ backgroundColor: EDGE_KIND_COLORS.data }} /> Log/Event Data
          </span>
          <span>
            <i style={{ backgroundColor: EDGE_KIND_COLORS.storage }} /> DB/Search I/O
          </span>
          <span>
            <i style={{ backgroundColor: EDGE_KIND_COLORS.alert }} /> Detections/Alerts
          </span>
          <span>
            <i style={{ backgroundColor: EDGE_KIND_COLORS.security }} /> ML / Security / Audit
          </span>
          <span>
            <i style={{ backgroundColor: EDGE_KIND_COLORS.control }} /> API / Workflow
          </span>
        </div>
      </div>
    </div>
  );
}
