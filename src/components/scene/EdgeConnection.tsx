import { useMemo, useRef } from 'react';
import type { ElementRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { BlueprintEdge, BlueprintNode, ScopeFilterMode } from '../../types/blueprint';
import { EDGE_KIND_COLORS } from '../../data/categories';
import { getNodeGeometry } from './NodeMesh';

interface EdgeConnectionProps {
  edge: BlueprintEdge;
  fromNode: BlueprintNode;
  toNode: BlueprintNode;
  isHighlighted: boolean;
  hasActiveSelection: boolean;
  scopeMode: ScopeFilterMode;
  animateFlow: boolean;
  showEdgeLabels: boolean;
  nodePositions?: Map<string, THREE.Vector3>;
}

type NodeGeometry = ReturnType<typeof getNodeGeometry>;
type LineObject = ElementRef<typeof Line>;

interface EdgeArrow {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
}

interface EdgeGeometryState {
  curve: THREE.CatmullRomCurve3;
  controlPoints: THREE.Vector3[];
  hasWaypoints: boolean;
  fromCenter: THREE.Vector3;
  toCenter: THREE.Vector3;
  fromBounds: NodeGeometry;
  toBounds: NodeGeometry;
  points: [number, number, number][];
  arrows: EdgeArrow[];
  labelPos: THREE.Vector3;
}

const CURVE_SEGMENTS = 36;
const ARROW_T = 0.84;
const MOVE_EPSILON_SQ = 1e-10;

const UP = new THREE.Vector3(0, 1, 0);
const scratchFrom = new THREE.Vector3();
const scratchTo = new THREE.Vector3();
const scratchDir = new THREE.Vector3();
const scratchPoint = new THREE.Vector3();
const scratchTangent = new THREE.Vector3();
const slab = { near: 0, far: 0, miss: false };

function readCenter(
  registry: Map<string, THREE.Vector3> | undefined,
  node: BlueprintNode,
  out: THREE.Vector3
) {
  const live = registry?.get(node.id);
  if (live) return out.copy(live);
  return out.set(node.position[0], node.position[1], node.position[2]);
}

function axisExit(d: number, lo: number, hi: number) {
  if (d > 0) return hi / d;
  if (d < 0) return lo / d;
  return Infinity;
}

function intersectSlab(d: number, lo: number, hi: number) {
  if (d === 0) {
    if (lo > 0 || hi < 0) slab.miss = true;
    return;
  }
  const a = lo / d;
  const b = hi / d;
  slab.near = Math.max(slab.near, Math.min(a, b));
  slab.far = Math.min(slab.far, Math.max(a, b));
}

// Parameter t along center + dir * t where the ray leaves the node. t < 1 means the exit
// lies before the next control point; otherwise there is nothing sensible to trim.
function exitParam(dir: THREE.Vector3, bounds: NodeGeometry) {
  const { body, plinth } = bounds;
  const bodyExit = Math.min(
    axisExit(dir.x, -body.halfX, body.halfX),
    axisExit(dir.y, body.minY, body.maxY),
    axisExit(dir.z, -body.halfZ, body.halfZ)
  );
  if (!Number.isFinite(bodyExit) || bodyExit <= 0 || bodyExit >= 1) return 0;

  slab.near = -Infinity;
  slab.far = Infinity;
  slab.miss = false;
  intersectSlab(dir.x, -plinth.halfX, plinth.halfX);
  intersectSlab(dir.y, plinth.minY, plinth.maxY);
  intersectSlab(dir.z, -plinth.halfZ, plinth.halfZ);

  const crossesPlinth = !slab.miss && slab.near <= slab.far && slab.far > 0 && slab.far < 1;
  return crossesPlinth ? Math.max(bodyExit, slab.far) : bodyExit;
}

function placeOnSurface(
  out: THREE.Vector3,
  center: THREE.Vector3,
  toward: THREE.Vector3,
  bounds: NodeGeometry
) {
  scratchDir.subVectors(toward, center);
  const t = exitParam(scratchDir, bounds);
  out.copy(center).addScaledVector(scratchDir, t);
}

function refreshEdgeGeometry(g: EdgeGeometryState, from: THREE.Vector3, to: THREE.Vector3) {
  g.fromCenter.copy(from);
  g.toCenter.copy(to);

  const cp = g.controlPoints;
  const last = cp.length - 1;
  if (!g.hasWaypoints) {
    cp[1].lerpVectors(from, to, 0.5);
    cp[1].y += 0.35;
  }
  placeOnSurface(cp[0], from, cp[1], g.fromBounds);
  placeOnSurface(cp[last], to, cp[last - 1], g.toBounds);

  g.curve.updateArcLengths();

  for (let i = 0; i <= CURVE_SEGMENTS; i += 1) {
    g.curve.getPoint(i / CURVE_SEGMENTS, scratchPoint);
    const p = g.points[i];
    p[0] = scratchPoint.x;
    p[1] = scratchPoint.y;
    p[2] = scratchPoint.z;
  }

  g.curve.getPointAt(ARROW_T, g.arrows[0].position);
  g.curve.getTangentAt(ARROW_T, scratchTangent).normalize();
  g.arrows[0].quaternion.setFromUnitVectors(UP, scratchTangent);

  if (g.arrows.length > 1) {
    g.curve.getPointAt(1 - ARROW_T, g.arrows[1].position);
    g.curve.getTangentAt(1 - ARROW_T, scratchTangent).normalize().negate();
    g.arrows[1].quaternion.setFromUnitVectors(UP, scratchTangent);
  }

  g.curve.getPointAt(0.5, g.labelPos);
  g.labelPos.y += 0.25;
}

function createEdgeGeometry(
  waypoints: BlueprintEdge['waypoints'],
  bidirectional: boolean,
  fromNode: BlueprintNode,
  toNode: BlueprintNode,
  registry: Map<string, THREE.Vector3> | undefined
): EdgeGeometryState {
  const hasWaypoints = Boolean(waypoints && waypoints.length > 0);
  const controlPoints: THREE.Vector3[] = [new THREE.Vector3()];
  if (waypoints && hasWaypoints) {
    for (const wp of waypoints) {
      controlPoints.push(new THREE.Vector3(wp[0], wp[1], wp[2]));
    }
  } else {
    controlPoints.push(new THREE.Vector3());
  }
  controlPoints.push(new THREE.Vector3());

  const state: EdgeGeometryState = {
    curve: new THREE.CatmullRomCurve3(controlPoints, false, 'catmullrom', 0.25),
    controlPoints,
    hasWaypoints,
    fromCenter: new THREE.Vector3(),
    toCenter: new THREE.Vector3(),
    fromBounds: getNodeGeometry(fromNode),
    toBounds: getNodeGeometry(toNode),
    points: Array.from({ length: CURVE_SEGMENTS + 1 }, () => [0, 0, 0] as [number, number, number]),
    arrows: Array.from({ length: bidirectional ? 2 : 1 }, () => ({
      position: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
    })),
    labelPos: new THREE.Vector3(),
  };

  readCenter(registry, fromNode, scratchFrom);
  readCenter(registry, toNode, scratchTo);
  refreshEdgeGeometry(state, scratchFrom, scratchTo);
  return state;
}

// Drei's Line builds its geometry once from the points prop. Rewriting the buffers it
// already owns avoids re-creating GPU attributes on every movement. This relies on the
// layout of three's LineGeometry, so it is guarded and falls back to setPositions.
function writeSegmentPositions(geometry: LineObject['geometry'], points: [number, number, number][]) {
  const segments = points.length - 1;
  const start = geometry.attributes.instanceStart;
  if (!(start instanceof THREE.InterleavedBufferAttribute) || start.count !== segments) return false;
  const array = start.data.array;
  if (!(array instanceof Float32Array)) return false;

  for (let i = 0; i < segments; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const o = i * 6;
    array[o] = a[0];
    array[o + 1] = a[1];
    array[o + 2] = a[2];
    array[o + 3] = b[0];
    array[o + 4] = b[1];
    array[o + 5] = b[2];
  }
  start.data.needsUpdate = true;
  return true;
}

function writeSegmentDistances(geometry: LineObject['geometry'], points: [number, number, number][]) {
  const segments = points.length - 1;
  const distStart = geometry.attributes.instanceDistanceStart;
  if (!(distStart instanceof THREE.InterleavedBufferAttribute) || distStart.count !== segments) return false;
  const array = distStart.data.array;
  if (!(array instanceof Float32Array)) return false;

  let travelled = 0;
  for (let i = 0; i < segments; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    array[i * 2] = travelled;
    travelled += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    array[i * 2 + 1] = travelled;
  }
  distStart.data.needsUpdate = true;
  return true;
}

function updateLineGeometry(line: LineObject, points: [number, number, number][], dashed: boolean) {
  const geometry = line.geometry;
  if (writeSegmentPositions(geometry, points) && (!dashed || writeSegmentDistances(geometry, points))) {
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return;
  }
  if ('setPositions' in geometry) {
    const flat: number[] = [];
    for (const p of points) flat.push(p[0], p[1], p[2]);
    geometry.setPositions(flat);
  }
  line.computeLineDistances();
}

export function EdgeConnection({
  edge,
  fromNode,
  toNode,
  isHighlighted,
  hasActiveSelection,
  scopeMode,
  animateFlow,
  showEdgeLabels,
  nodePositions,
}: EdgeConnectionProps) {
  const particleRef = useRef<THREE.Mesh | null>(null);
  const particle2Ref = useRef<THREE.Mesh | null>(null);
  const lineRef = useRef<LineObject | null>(null);
  const arrowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const labelRef = useRef<THREE.Group | null>(null);

  const isAdvanced = edge.scope === 'advanced' || fromNode.scope === 'advanced' || toNode.scope === 'advanced';
  const isBidirectional = edge.direction === 'bidirectional';
  const dimmedByScope =
    (scopeMode === 'mvp-only' && isAdvanced) ||
    (scopeMode === 'highlight-advanced' && !isAdvanced);

  const color = isAdvanced ? '#A78BFA' : EDGE_KIND_COLORS[edge.kind ?? 'data'] ?? '#22D3EE';

  const geometry = useMemo(
    () => createEdgeGeometry(edge.waypoints, isBidirectional, fromNode, toNode, nodePositions),
    [edge.waypoints, isBidirectional, fromNode, toNode, nodePositions]
  );

  const offsetSeed = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < edge.id.length; i += 1) {
      hash = (hash * 31 + edge.id.charCodeAt(i)) % 100;
    }
    return hash / 100;
  }, [edge.id]);

  useFrame((state) => {
    readCenter(nodePositions, fromNode, scratchFrom);
    readCenter(nodePositions, toNode, scratchTo);

    if (
      scratchFrom.distanceToSquared(geometry.fromCenter) > MOVE_EPSILON_SQ ||
      scratchTo.distanceToSquared(geometry.toCenter) > MOVE_EPSILON_SQ
    ) {
      refreshEdgeGeometry(geometry, scratchFrom, scratchTo);

      const line = lineRef.current;
      if (line) updateLineGeometry(line, geometry.points, isAdvanced);

      for (let i = 0; i < geometry.arrows.length; i += 1) {
        const mesh = arrowRefs.current[i];
        if (mesh) {
          mesh.position.copy(geometry.arrows[i].position);
          mesh.quaternion.copy(geometry.arrows[i].quaternion);
        }
      }

      labelRef.current?.position.copy(geometry.labelPos);
    }

    if (!animateFlow || dimmedByScope) return;
    const speed = isHighlighted ? 0.38 : 0.2;
    const t1 = (state.clock.elapsedTime * speed + offsetSeed) % 1;
    const t2 = isBidirectional ? 1 - t1 : (t1 + 0.5) % 1;
    if (particleRef.current) {
      particleRef.current.position.copy(geometry.curve.getPointAt(t1, scratchPoint));
    }
    if (particle2Ref.current) {
      particle2Ref.current.position.copy(geometry.curve.getPointAt(t2, scratchPoint));
    }
  });

  if (dimmedByScope && scopeMode === 'mvp-only') {
    return null;
  }

  const lineOpacity = dimmedByScope
    ? 0.1
    : isHighlighted
      ? 0.95
      : hasActiveSelection
        ? 0.2
        : isAdvanced
          ? 0.55
          : 0.65;

  return (
    <group>
      <Line
        ref={lineRef}
        points={geometry.points}
        color={color}
        lineWidth={isHighlighted ? 2.6 : 1.5}
        transparent
        opacity={lineOpacity}
        dashed={isAdvanced}
        dashSize={0.4}
        gapSize={0.25}
      />

      {/* Directional arrow cones (one for forward edges, two for bidirectional) */}
      {geometry.arrows.map((arrow, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            arrowRefs.current[index] = mesh;
          }}
          position={arrow.position}
          quaternion={arrow.quaternion}
        >
          <coneGeometry args={[isHighlighted ? 0.18 : 0.13, isHighlighted ? 0.42 : 0.32, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isHighlighted ? 0.8 : 0.35}
            transparent
            opacity={lineOpacity}
          />
        </mesh>
      ))}

      {/* Moving Data Flow Particles */}
      {animateFlow && !dimmedByScope && (
        <>
          <mesh ref={particleRef}>
            <sphereGeometry args={[isHighlighted ? 0.13 : 0.09, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={isHighlighted ? 0.95 : 0.72} />
          </mesh>
          <mesh ref={particle2Ref}>
            <sphereGeometry args={[isHighlighted ? 0.11 : 0.08, 10, 10]} />
            <meshBasicMaterial color={color} transparent opacity={isHighlighted ? 0.9 : 0.6} />
          </mesh>
        </>
      )}

      {/* Edge Protocol/Role Label when highlighted or toggled */}
      {(isHighlighted || showEdgeLabels) && edge.label && !dimmedByScope && (
        <group ref={labelRef} position={geometry.labelPos}>
          <Html center zIndexRange={[15, 0]}>
            <div className="edge-label-pill" style={{ borderColor: `${color}88` }}>
              {edge.label}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}