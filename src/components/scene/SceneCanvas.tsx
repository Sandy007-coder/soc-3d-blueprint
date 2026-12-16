import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import type { Vector3 } from 'three';
import { BlueprintNode, BlueprintView, ScopeFilterMode } from '../../types/blueprint';
import { CameraPreset, CameraRig } from './CameraRig';
import { ZonePlate } from './ZonePlate';
import { NodeMesh } from './NodeMesh';
import { EdgeConnection } from './EdgeConnection';

interface SceneCanvasProps {
  view: BlueprintView;
  selectedNode: BlueprintNode | null;
  flowActiveNodeId: string | null;
  scopeMode: ScopeFilterMode;
  animateFlow: boolean;
  showLabels: boolean;
  showEdgeLabels: boolean;
  presetTrigger: { preset: CameraPreset; seq: number };
  focusPoint: [number, number, number] | null;
  onSelectNode: (node: BlueprintNode | null) => void;
}

export function SceneCanvas({
  view,
  selectedNode,
  flowActiveNodeId,
  scopeMode,
  animateFlow,
  showLabels,
  showEdgeLabels,
  presetTrigger,
  focusPoint,
  onSelectNode,
}: SceneCanvasProps) {
  const nodeMap = useMemo(() => {
    const map = new Map<string, BlueprintNode>();
    for (const n of view.nodes) {
      map.set(n.id, n);
    }
    return map;
  }, [view.nodes]);

  const nodePositions = useMemo(() => new Map<string, Vector3>(), []);

  useEffect(() => {
    nodePositions.forEach((_, id) => {
      if (!nodeMap.has(id)) nodePositions.delete(id);
    });
  }, [nodeMap, nodePositions]);

  const activeNodeId = flowActiveNodeId ?? selectedNode?.id ?? null;

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeNodeId) return set;
    for (const edge of view.edges) {
      if (edge.from === activeNodeId) set.add(edge.to);
      if (edge.to === activeNodeId) set.add(edge.from);
    }
    return set;
  }, [activeNodeId, view.edges]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: view.cameraPosition, fov: 42, near: 0.1, far: 160 }}
      onPointerMissed={() => onSelectNode(null)}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#080E1A']} />
      <fog attach="fog" args={['#080E1A', 42, 95]} />

      {/* Subtle studio cybersecurity lighting */}
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[18, 28, 16]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />
      <pointLight position={[-16, 12, -12]} intensity={0.75} color="#22D3EE" />
      <pointLight position={[14, 10, 14]} intensity={0.55} color="#A78BFA" />

      {/* Subtle architectural floor grid */}
      <Grid
        position={[0, -0.62, 0]}
        args={[48, 48]}
        cellSize={1.5}
        cellThickness={0.6}
        cellColor="#17253D"
        sectionSize={6}
        sectionThickness={1.1}
        sectionColor="#243B61"
        fadeDistance={46}
        fadeStrength={1.2}
      />

      <CameraRig
        targetPosition={view.cameraPosition}
        targetLookAt={view.cameraTarget}
        presetTrigger={presetTrigger}
        focusPoint={focusPoint}
      />

      {/* Architectural Zone Plates */}
      {view.zones.map((zone) => (
        <ZonePlate
          key={zone.id}
          zone={zone}
          scopeMode={scopeMode}
          showLabels={showLabels}
        />
      ))}

      {/* Directional Pipes & Flow Particles */}
      {view.edges.map((edge) => {
        const fromNode = nodeMap.get(edge.from);
        const toNode = nodeMap.get(edge.to);
        if (!fromNode || !toNode) return null;
        const isHighlighted =
          activeNodeId !== null && (edge.from === activeNodeId || edge.to === activeNodeId);

        return (
          <EdgeConnection
            key={edge.id}
            edge={edge}
            fromNode={fromNode}
            toNode={toNode}
            isHighlighted={isHighlighted}
            hasActiveSelection={activeNodeId !== null}
            scopeMode={scopeMode}
            animateFlow={animateFlow}
            showEdgeLabels={showEdgeLabels}
            nodePositions={nodePositions}
          />
        );
      })}

      {/* 3D Component Nodes */}
      {view.nodes.map((node) => (
        <NodeMesh
          key={node.id}
          node={node}
          isSelected={selectedNode?.id === node.id}
          isConnected={connectedNodeIds.has(node.id)}
          isFlowHighlighted={flowActiveNodeId === node.id}
          hasActiveSelection={activeNodeId !== null}
          scopeMode={scopeMode}
          showLabels={showLabels}
          nodePositions={nodePositions}
          onSelect={(n) => onSelectNode(n)}
        />
      ))}
    </Canvas>
  );
}