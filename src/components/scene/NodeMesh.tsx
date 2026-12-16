import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { BlueprintNode, ScopeFilterMode } from '../../types/blueprint';
import { CATEGORY_META } from '../../data/categories';

interface NodeMeshProps {
  node: BlueprintNode;
  isSelected: boolean;
  isConnected: boolean;
  isFlowHighlighted: boolean;
  hasActiveSelection: boolean;
  scopeMode: ScopeFilterMode;
  showLabels: boolean;
  nodePositions?: Map<string, THREE.Vector3>;
  onSelect: (node: BlueprintNode) => void;
}

export interface NodeBounds {
  halfX: number;
  halfZ: number;
  minY: number;
  maxY: number;
}

export const DEFAULT_NODE_SIZE: [number, number, number] = [2.8, 1.1, 1.9];

export function getNodeSize(node: BlueprintNode) {
  return node.size ?? DEFAULT_NODE_SIZE;
}

// Group-local axis-aligned bounds of what NodeMesh renders. Mirrors the literals in
// geometryElement and the plinth below: update both places together.
export function getNodeGeometry(node: BlueprintNode): { body: NodeBounds; plinth: NodeBounds } {
  const [w, h, d] = getNodeSize(node);
  const m = Math.min(w, d);

  const plinth: NodeBounds = {
    halfX: (w + 0.18) / 2,
    halfZ: (d + 0.18) / 2,
    minY: -h / 2 - 0.08 - 0.07,
    maxY: -h / 2 - 0.08 + 0.07,
  };

  let body: NodeBounds;
  switch (node.shape) {
    case 'cylinder': {
      const r = m * 0.44;
      body = {
        halfX: r,
        halfZ: r,
        minY: Math.min(-h / 2, -h * 0.14 - 0.04),
        maxY: Math.max(h / 2, h * 0.24 + 0.04),
      };
      break;
    }
    case 'hex': {
      const r = m * 0.48;
      body = { halfX: r * Math.cos(Math.PI / 6), halfZ: r, minY: -h / 2, maxY: h / 2 };
      break;
    }
    case 'prism': {
      const half = m * 0.52 * Math.SQRT1_2;
      body = { halfX: half, halfZ: half, minY: -h / 2, maxY: h / 2 };
      break;
    }
    case 'stack':
      body = { halfX: w / 2, halfZ: d / 2, minY: -h * 0.44, maxY: h * 0.44 };
      break;
    case 'slab':
      body = { halfX: w / 2, halfZ: d / 2, minY: -h * 0.36, maxY: h * 0.36 };
      break;
    case 'tower':
      body = {
        halfX: w / 2,
        halfZ: d / 2,
        minY: -h * 0.575,
        maxY: Math.max(h * 0.575, h * 0.62 + 0.06),
      };
      break;
    case 'box':
    default:
      body = { halfX: w / 2, halfZ: d / 2, minY: -h / 2, maxY: h / 2 };
  }

  return { body, plinth };
}

export function getNodeTargetY(
  baseY: number,
  elevated: boolean,
  hovered: boolean,
  elapsedTime: number
) {
  return (
    baseY +
    (elevated ? 0.22 + Math.sin(elapsedTime * 2.4) * 0.05 : hovered ? 0.1 : 0)
  );
}

export function stepNodeY(currentY: number, targetY: number, delta: number) {
  return THREE.MathUtils.lerp(currentY, targetY, Math.min(1, delta * 8));
}

export function NodeMesh({
  node,
  isSelected,
  isConnected,
  isFlowHighlighted,
  hasActiveSelection,
  scopeMode,
  showLabels,
  nodePositions,
  onSelect,
}: NodeMeshProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const ownedPositionRef = useRef<THREE.Vector3 | null>(null);

  const meta = CATEGORY_META[node.category];
  const [w, h, d] = getNodeSize(node);
  const isAdvanced = node.scope === 'advanced';

  const isDimmedByScope =
    (scopeMode === 'mvp-only' && isAdvanced) ||
    (scopeMode === 'highlight-advanced' && !isAdvanced);

  const isDimmedBySelection =
    hasActiveSelection && !isSelected && !isConnected && !isFlowHighlighted;

  const opacity = isDimmedByScope
    ? 0.14
    : isDimmedBySelection
      ? 0.36
      : isAdvanced
        ? 0.72
        : 0.94;

  const baseColor = isAdvanced ? '#A78BFA' : meta.color;
  const emissiveIntensity =
    isSelected || isFlowHighlighted ? 0.55 : hovered ? 0.36 : isAdvanced ? 0.2 : 0.14;

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetY = getNodeTargetY(
        node.position[1],
        isSelected || isFlowHighlighted,
        hovered,
        state.clock.elapsedTime
      );
      groupRef.current.position.y = stepNodeY(groupRef.current.position.y, targetY, delta);

      if (nodePositions) {
        const entry = nodePositions.get(node.id);
        if (entry) {
          entry.copy(groupRef.current.position);
        } else {
          const created = groupRef.current.position.clone();
          ownedPositionRef.current = created;
          nodePositions.set(node.id, created);
        }
      }
    }
    if (ringRef.current && (isSelected || isFlowHighlighted)) {
      ringRef.current.rotation.z += delta * 0.8;
    }
  });

  useEffect(() => {
    return () => {
      const owned = ownedPositionRef.current;
      if (nodePositions && owned && nodePositions.get(node.id) === owned) {
        nodePositions.delete(node.id);
      }
      ownedPositionRef.current = null;
    };
  }, [nodePositions, node.id]);

  const labelY = h / 2 + 0.42;

  const geometryElement = useMemo(() => {
    const materialProps = {
      color: baseColor,
      emissive: baseColor,
      emissiveIntensity,
      roughness: 0.32,
      metalness: 0.38,
      transparent: opacity < 1,
      opacity,
    };

    switch (node.shape) {
      case 'cylinder':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[Math.min(w, d) * 0.42, Math.min(w, d) * 0.42, h, 28]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
            {/* Subtle DB disc rings */}
            <mesh position={[0, h * 0.24, 0]}>
              <cylinderGeometry args={[Math.min(w, d) * 0.44, Math.min(w, d) * 0.44, 0.08, 28]} />
              <meshStandardMaterial color="#0B1220" roughness={0.5} />
            </mesh>
            <mesh position={[0, -h * 0.14, 0]}>
              <cylinderGeometry args={[Math.min(w, d) * 0.44, Math.min(w, d) * 0.44, 0.08, 28]} />
              <meshStandardMaterial color="#0B1220" roughness={0.5} />
            </mesh>
          </group>
        );
      case 'hex':
        return (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[Math.min(w, d) * 0.48, Math.min(w, d) * 0.48, h, 6]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        );
      case 'prism':
        return (
          <mesh castShadow receiveShadow rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[Math.min(w, d) * 0.36, Math.min(w, d) * 0.52, h, 4]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        );
      case 'stack':
        return (
          <group>
            {[-0.3, 0, 0.3].map((offset, idx) => (
              <RoundedBox
                key={idx}
                args={[w * (1 - idx * 0.04), h * 0.28, d * (1 - idx * 0.04)]}
                position={[0, offset * h, 0]}
                radius={0.08}
                smoothness={3}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial {...materialProps} />
              </RoundedBox>
            ))}
          </group>
        );
      case 'slab':
        return (
          <RoundedBox args={[w, h * 0.72, d]} radius={0.14} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial {...materialProps} />
          </RoundedBox>
        );
      case 'tower':
        return (
          <group>
            <RoundedBox args={[w, h * 1.15, d]} radius={0.14} smoothness={4} castShadow receiveShadow>
              <meshStandardMaterial {...materialProps} />
            </RoundedBox>
            <RoundedBox
              args={[w * 0.7, 0.12, d * 0.7]}
              position={[0, h * 0.62, 0]}
              radius={0.04}
              smoothness={2}
            >
              <meshStandardMaterial
                color="#E6EBF5"
                emissive={baseColor}
                emissiveIntensity={0.8}
              />
            </RoundedBox>
          </group>
        );
      case 'box':
      default:
        return (
          <RoundedBox args={[w, h, d]} radius={0.12} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial {...materialProps} />
          </RoundedBox>
        );
    }
  }, [baseColor, d, emissiveIntensity, h, node.shape, opacity, w]);

  return (
    <group
      ref={groupRef}
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Dark metallic plinth under every node for crisp contrast */}
      <RoundedBox args={[w + 0.18, 0.14, d + 0.18]} position={[0, -h / 2 - 0.08, 0]} radius={0.05}>
        <meshStandardMaterial
          color="#0F172A"
          roughness={0.7}
          metalness={0.5}
          transparent={opacity < 1}
          opacity={Math.min(0.95, opacity + 0.1)}
        />
      </RoundedBox>

      {geometryElement}

      {/* Advanced dashed-feel wireframe halo */}
      {isAdvanced && (
        <mesh>
          <boxGeometry args={[w + 0.16, h + 0.16, d + 0.16]} />
          <meshBasicMaterial color="#A78BFA" wireframe transparent opacity={isDimmedByScope ? 0.12 : 0.45} />
        </mesh>
      )}

      {/* Selection / Flow Spotlight Ring */}
      {(isSelected || isFlowHighlighted) && (
        <mesh ref={ringRef} position={[0, -h / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.56, Math.max(w, d) * 0.66, 36]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Readable Label Badge */}
      {(showLabels || hovered || isSelected || isFlowHighlighted) && !isDimmedByScope && (
        <Html position={[0, labelY, 0]} center distanceFactor={21} zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(node);
            }}
            className={`node-label-badge ${isSelected || isFlowHighlighted ? 'is-selected' : ''} ${
              isAdvanced ? 'is-advanced' : ''
            }`}
            style={{
              borderColor: isSelected || isFlowHighlighted ? '#22D3EE' : `${baseColor}99`,
            }}
          >
            <span className="node-label-row">
              <span className="node-label-dot" style={{ backgroundColor: baseColor }} />
              <span className="node-label-text">{node.shortLabel ?? node.name}</span>
              {isAdvanced && <span className="node-adv-tag">ADV</span>}
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}