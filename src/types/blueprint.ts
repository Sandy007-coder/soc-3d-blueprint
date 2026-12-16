export type ViewId =
  | 'overview'
  | 'data-flow'
  | 'backend'
  | 'ingestion'
  | 'detection-ml'
  | 'storage'
  | 'workflow-rbac'
  | 'security'
  | 'frontend'
  | 'deployment'
  | 'mvp-advanced';

export type NodeCategory =
  | 'source'
  | 'pipeline'
  | 'detection'
  | 'ml'
  | 'storage'
  | 'backend'
  | 'frontend'
  | 'security'
  | 'governance'
  | 'infra';

export type NodeShape =
  | 'box'
  | 'cylinder'
  | 'slab'
  | 'hex'
  | 'prism'
  | 'stack'
  | 'tower';

export type FeatureScope = 'mvp' | 'advanced';

export type ScopeFilterMode = 'all' | 'mvp-only' | 'highlight-advanced';

export interface BlueprintNode {
  id: string;
  name: string;
  shortLabel?: string;
  subtitle?: string;
  category: NodeCategory;
  scope: FeatureScope;
  shape: NodeShape;
  position: [number, number, number];
  size?: [number, number, number];
  zone?: string;
  badge?: string;
  whatItDoes: string;
  whyNeeded: string;
  inputsFrom: string[];
  outputsTo: string[];
  jargonTip?: {
    term: string;
    meaning: string;
  };
  keyFacts?: string[];
}

export interface BlueprintZone {
  id: string;
  label: string;
  subtitle?: string;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  scope?: FeatureScope;
  style?: 'plate' | 'enclosure';
}

export interface BlueprintEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  direction?: 'forward' | 'bidirectional';
  scope?: FeatureScope;
  kind?: 'data' | 'control' | 'storage' | 'alert' | 'security';
  waypoints?: [number, number, number][];
}

export interface FlowStep {
  nodeId: string;
  stepNumber: number;
  title: string;
  narration: string;
}

export interface BlueprintView {
  id: ViewId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  summary: string;
  keyTakeaway: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  zones: BlueprintZone[];
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
  flowSteps?: FlowStep[];
}
