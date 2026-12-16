import { Html, RoundedBox } from '@react-three/drei';
import { BlueprintZone, ScopeFilterMode } from '../../types/blueprint';

interface ZonePlateProps {
  zone: BlueprintZone;
  scopeMode: ScopeFilterMode;
  showLabels: boolean;
}

export function ZonePlate({ zone, scopeMode, showLabels }: ZonePlateProps) {
  const [w, h, d] = zone.size;
  const isAdvanced = zone.scope === 'advanced';
  const dimmed =
    (scopeMode === 'mvp-only' && isAdvanced) ||
    (scopeMode === 'highlight-advanced' && !isAdvanced);

  const opacity = dimmed ? 0.14 : zone.style === 'enclosure' ? 0.24 : 0.34;
  const edgeOpacity = dimmed ? 0.18 : 0.72;

  return (
    <group position={zone.position}>
      <RoundedBox args={[w, h, d]} radius={0.12} smoothness={3} receiveShadow>
        <meshStandardMaterial
          color={zone.color}
          transparent
          opacity={opacity}
          roughness={0.65}
          metalness={0.25}
        />
      </RoundedBox>

      {/* Crisp glowing perimeter frame */}
      <lineSegments position={[0, h / 2 + 0.01, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(w, 0.02, d)]} />
        <lineBasicMaterial color={zone.color} transparent opacity={edgeOpacity} />
      </lineSegments>

      {showLabels && (
        <Html
          position={[-w / 2 + 0.4, h / 2 + 0.15, d / 2 - 0.3]}
          transform={false}
          zIndexRange={[10, 0]}
        >
          <div
            className="zone-pill"
            style={{
              borderColor: `${zone.color}88`,
              opacity: dimmed ? 0.35 : 1,
            }}
          >
            <span className="zone-pill-dot" style={{ backgroundColor: zone.color }} />
            <span className="zone-pill-title">{zone.label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

import * as THREE from 'three';
