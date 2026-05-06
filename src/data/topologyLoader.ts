import {
  Criticality,
  DatasetMeta,
  Exposure,
  NetworkNode,
  NodeMetric,
  NodeKind,
  NodeStatus,
  Relationship,
  RelationshipKind,
  SimulationScenario,
  SimulationAction,
  TopologyDataset,
} from '../types';

const nodeKinds: NodeKind[] = ['router', 'switch', 'firewall', 'server', 'wireless', 'monitoring'];
const statuses: NodeStatus[] = ['healthy', 'warning', 'critical'];
const criticalities: Criticality[] = ['low', 'medium', 'high'];
const exposures: Exposure[] = ['internal', 'external', 'partner'];
const relationshipKinds: RelationshipKind[] = ['routes', 'uplink', 'protects', 'observes', 'serves', 'manages'];
const simulationActions: SimulationAction[] = ['isolate', 'latency-spike', 'firmware-upgrade', 'acl-change'];
const trends: NodeMetric['trend'][] = ['up', 'down', 'steady'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const expectString = (value: unknown, field: string) => {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Field "${field}" must be a non-empty string.`);
  }
  return value;
};

const expectNumber = (value: unknown, field: string) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error(`Field "${field}" must be a number.`);
  }
  return value;
};

const parseMetric = (value: unknown, index: number): NodeMetric => {
  if (!isRecord(value)) {
    throw new Error(`Metric at index ${index} must be an object.`);
  }

  const trend = expectString(value.trend, `metrics[${index}].trend`);
  if (!trends.includes(trend as NodeMetric['trend'])) {
    throw new Error(`Metric trend "${trend}" is not supported.`);
  }

  return {
    label: expectString(value.label, `metrics[${index}].label`),
    value: expectNumber(value.value, `metrics[${index}].value`),
    unit: typeof value.unit === 'string' ? value.unit : undefined,
    trend: trend as NodeMetric['trend'],
  };
};

const parseNode = (value: unknown, index: number): NetworkNode => {
  if (!isRecord(value)) {
    throw new Error(`Node at index ${index} must be an object.`);
  }
  if (!isRecord(value.position)) {
    throw new Error(`Node "${index}" must contain a valid position object.`);
  }

  const kind = expectString(value.kind, `nodes[${index}].kind`);
  const status = expectString(value.status, `nodes[${index}].status`);
  const criticality = expectString(value.criticality, `nodes[${index}].criticality`);
  const exposure = expectString(value.exposure, `nodes[${index}].exposure`);

  if (!nodeKinds.includes(kind as NodeKind)) {
    throw new Error(`Node kind "${kind}" is not supported.`);
  }
  if (!statuses.includes(status as NodeStatus)) {
    throw new Error(`Node status "${status}" is not supported.`);
  }
  if (!criticalities.includes(criticality as Criticality)) {
    throw new Error(`Node criticality "${criticality}" is not supported.`);
  }
  if (!exposures.includes(exposure as Exposure)) {
    throw new Error(`Node exposure "${exposure}" is not supported.`);
  }

  return {
    id: expectString(value.id, `nodes[${index}].id`),
    name: expectString(value.name, `nodes[${index}].name`),
    shortName: expectString(value.shortName, `nodes[${index}].shortName`),
    kind: kind as NodeKind,
    layer: expectString(value.layer, `nodes[${index}].layer`),
    zone: expectString(value.zone, `nodes[${index}].zone`),
    description: expectString(value.description, `nodes[${index}].description`),
    status: status as NodeStatus,
    criticality: criticality as Criticality,
    exposure: exposure as Exposure,
    tags: Array.isArray(value.tags) ? value.tags.map((item, tagIndex) => expectString(item, `nodes[${index}].tags[${tagIndex}]`)) : [],
    capabilities: Array.isArray(value.capabilities)
      ? value.capabilities.map((item, capabilityIndex) =>
          expectString(item, `nodes[${index}].capabilities[${capabilityIndex}]`),
        )
      : [],
    dependencies: Array.isArray(value.dependencies)
      ? value.dependencies.map((item, dependencyIndex) =>
          expectString(item, `nodes[${index}].dependencies[${dependencyIndex}]`),
        )
      : [],
    position: {
      x: expectNumber(value.position.x, `nodes[${index}].position.x`),
      y: expectNumber(value.position.y, `nodes[${index}].position.y`),
    },
    metrics: Array.isArray(value.metrics)
      ? value.metrics.map((metric, metricIndex) => parseMetric(metric, metricIndex))
      : [],
  };
};

const parseRelationship = (value: unknown, index: number): Relationship => {
  if (!isRecord(value)) {
    throw new Error(`Relationship at index ${index} must be an object.`);
  }
  const kind = expectString(value.kind, `relationships[${index}].kind`);
  if (!relationshipKinds.includes(kind as RelationshipKind)) {
    throw new Error(`Relationship kind "${kind}" is not supported.`);
  }

  return {
    id: expectString(value.id, `relationships[${index}].id`),
    source: expectString(value.source, `relationships[${index}].source`),
    target: expectString(value.target, `relationships[${index}].target`),
    kind: kind as RelationshipKind,
    label: expectString(value.label, `relationships[${index}].label`),
    strength: expectNumber(value.strength, `relationships[${index}].strength`),
    latencyMs: typeof value.latencyMs === 'number' ? value.latencyMs : undefined,
  };
};

const parseScenario = (value: unknown, index: number): SimulationScenario => {
  if (!isRecord(value)) {
    throw new Error(`Scenario at index ${index} must be an object.`);
  }
  const action = expectString(value.action, `scenarios[${index}].action`);
  if (!simulationActions.includes(action as SimulationAction)) {
    throw new Error(`Simulation action "${action}" is not supported.`);
  }

  return {
    id: expectString(value.id, `scenarios[${index}].id`),
    action: action as SimulationAction,
    label: expectString(value.label, `scenarios[${index}].label`),
    targetNodeId: expectString(value.targetNodeId, `scenarios[${index}].targetNodeId`),
    description: expectString(value.description, `scenarios[${index}].description`),
  };
};

const parseMeta = (value: unknown): DatasetMeta => {
  if (!isRecord(value)) {
    throw new Error('Field "meta" must be an object.');
  }

  return {
    title: expectString(value.title, 'meta.title'),
    description: expectString(value.description, 'meta.description'),
    createdAt: expectString(value.createdAt, 'meta.createdAt'),
    author: expectString(value.author, 'meta.author'),
    source: expectString(value.source, 'meta.source'),
  };
};

const validateDatasetIntegrity = (dataset: TopologyDataset) => {
  const nodeIds = new Set<string>();
  const relationshipIds = new Set<string>();

  dataset.nodes.forEach((node) => {
    if (nodeIds.has(node.id)) {
      throw new Error(`Duplicate node id "${node.id}".`);
    }
    nodeIds.add(node.id);
  });

  dataset.relationships.forEach((relationship) => {
    if (relationshipIds.has(relationship.id)) {
      throw new Error(`Duplicate relationship id "${relationship.id}".`);
    }
    relationshipIds.add(relationship.id);

    if (!nodeIds.has(relationship.source)) {
      throw new Error(`Relationship "${relationship.id}" references unknown source "${relationship.source}".`);
    }
    if (!nodeIds.has(relationship.target)) {
      throw new Error(`Relationship "${relationship.id}" references unknown target "${relationship.target}".`);
    }
    if (relationship.strength < 0 || relationship.strength > 1) {
      throw new Error(`Relationship "${relationship.id}" has strength outside the 0-1 range.`);
    }
  });

  dataset.scenarios.forEach((scenario) => {
    if (!nodeIds.has(scenario.targetNodeId)) {
      throw new Error(`Scenario "${scenario.id}" references unknown target node "${scenario.targetNodeId}".`);
    }
  });
};

export const parseTopologyDataset = (raw: string): TopologyDataset => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Uploaded file is not valid JSON.');
  }

  if (!isRecord(parsed)) {
    throw new Error('Dataset root must be an object.');
  }

  const dataset: TopologyDataset = {
    version: expectString(parsed.version, 'version'),
    meta: parseMeta(parsed.meta),
    nodes: Array.isArray(parsed.nodes) ? parsed.nodes.map(parseNode) : [],
    relationships: Array.isArray(parsed.relationships)
      ? parsed.relationships.map(parseRelationship)
      : [],
    scenarios: Array.isArray(parsed.scenarios) ? parsed.scenarios.map(parseScenario) : [],
  };

  if (dataset.nodes.length === 0) {
    throw new Error('Dataset must contain at least one node.');
  }

  validateDatasetIntegrity(dataset);
  return dataset;
};
