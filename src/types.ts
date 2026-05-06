export type WorkspaceMode = 'analysis' | 'edit';
export type AppPage = 'overview' | 'topology' | 'simulation' | 'data';

export type NodeKind =
  | 'router'
  | 'switch'
  | 'firewall'
  | 'server'
  | 'wireless'
  | 'monitoring';

export type NodeStatus = 'healthy' | 'warning' | 'critical';
export type Criticality = 'low' | 'medium' | 'high';
export type Exposure = 'internal' | 'external' | 'partner';

export type RelationshipKind =
  | 'routes'
  | 'uplink'
  | 'protects'
  | 'observes'
  | 'serves'
  | 'manages';

export type SimulationAction =
  | 'isolate'
  | 'latency-spike'
  | 'firmware-upgrade'
  | 'acl-change';

export interface NodeMetric {
  label: string;
  value: number;
  unit?: string;
  trend: 'up' | 'down' | 'steady';
}

export interface NetworkNode {
  id: string;
  name: string;
  shortName: string;
  kind: NodeKind;
  layer: string;
  zone: string;
  description: string;
  status: NodeStatus;
  criticality: Criticality;
  exposure: Exposure;
  tags: string[];
  capabilities: string[];
  dependencies: string[];
  position: {
    x: number;
    y: number;
  };
  metrics: NodeMetric[];
}

export interface Relationship {
  id: string;
  source: string;
  target: string;
  kind: RelationshipKind;
  label: string;
  strength: number;
  latencyMs?: number;
}

export interface DatasetMeta {
  title: string;
  description: string;
  createdAt: string;
  author: string;
  source: string;
}

export interface SimulationScenario {
  id: string;
  action: SimulationAction;
  label: string;
  targetNodeId: string;
  description: string;
}

export interface TopologyDataset {
  version: string;
  meta: DatasetMeta;
  nodes: NetworkNode[];
  relationships: Relationship[];
  scenarios: SimulationScenario[];
}

export interface RoleInterpretation {
  summary: string;
  confidence: number;
  responsibilities: string[];
  risks: string[];
  leverage: string[];
}

export interface SimulationResult {
  action: SimulationAction;
  title: string;
  summary: string;
  blastRadius: 'contained' | 'elevated' | 'systemic';
  directImpacts: string[];
  downstreamNodeIds: string[];
  affectedRelationshipIds: string[];
  recommendations: string[];
}

export interface TreeGroup {
  id: string;
  label: string;
  nodes: NetworkNode[];
}

export interface TopologyFilters {
  search: string;
  layer: string;
  zone: string;
  status: NodeStatus | 'all';
}
