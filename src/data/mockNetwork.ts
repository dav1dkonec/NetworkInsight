import {
  NetworkNode,
  NodeKind,
  NodeStatus,
  Relationship,
  RoleInterpretation,
  SimulationAction,
  SimulationResult,
  SimulationScenario,
  TopologyDataset,
  TopologyFilters,
  TreeGroup,
} from '../types';

const baseNodes: NetworkNode[] = [
  {
    id: 'edge-rtr',
    name: 'Edge Router',
    shortName: 'ER',
    kind: 'router',
    layer: 'Perimeter',
    zone: 'WAN Edge',
    description: 'Primary border router connecting the organization to the ISP and advertising routes.',
    status: 'healthy',
    criticality: 'high',
    exposure: 'external',
    tags: ['bgp', 'wan', 'internet'],
    capabilities: ['Route advertisement', 'Edge failover', 'Traffic ingress'],
    dependencies: ['perimeter-fw', 'core-sw-a', 'core-sw-b'],
    position: { x: 120, y: 320 },
    metrics: [
      { label: 'Throughput', value: 7.8, unit: 'Gbps', trend: 'up' },
      { label: 'Peers', value: 2, trend: 'steady' },
      { label: 'Drops', value: 0.03, unit: '%', trend: 'steady' },
    ],
  },
  {
    id: 'perimeter-fw',
    name: 'Perimeter Firewall',
    shortName: 'FW',
    kind: 'firewall',
    layer: 'Perimeter',
    zone: 'Security',
    description: 'Inspects north-south traffic, applies ACLs and enforces segmentation policies.',
    status: 'warning',
    criticality: 'high',
    exposure: 'external',
    tags: ['acl', 'inspection', 'segmentation'],
    capabilities: ['ACL enforcement', 'NAT', 'Threat filtering'],
    dependencies: ['edge-rtr', 'noc-monitor'],
    position: { x: 310, y: 320 },
    metrics: [
      { label: 'Sessions', value: 64, unit: 'k', trend: 'up' },
      { label: 'CPU', value: 71, unit: '%', trend: 'up' },
      { label: 'Denied', value: 2.4, unit: '%', trend: 'up' },
    ],
  },
  {
    id: 'core-sw-a',
    name: 'Core Switch A',
    shortName: 'CA',
    kind: 'switch',
    layer: 'Core',
    zone: 'Server Room',
    description: 'Primary core switch carrying inter-VLAN and uplink traffic between campus segments.',
    status: 'healthy',
    criticality: 'high',
    exposure: 'internal',
    tags: ['backbone', 'core', 'redundant'],
    capabilities: ['Core transit', 'VLAN aggregation', 'Uplink distribution'],
    dependencies: ['dist-north', 'dist-south', 'dns-01', 'dhcp-01', 'noc-monitor'],
    position: { x: 560, y: 230 },
    metrics: [
      { label: 'Utilization', value: 58, unit: '%', trend: 'up' },
      { label: 'Ports up', value: 46, trend: 'steady' },
      { label: 'Errors', value: 0.02, unit: '%', trend: 'down' },
    ],
  },
  {
    id: 'core-sw-b',
    name: 'Core Switch B',
    shortName: 'CB',
    kind: 'switch',
    layer: 'Core',
    zone: 'Server Room',
    description: 'Secondary core switch providing failover and service uplinks for internal LAN traffic.',
    status: 'healthy',
    criticality: 'high',
    exposure: 'internal',
    tags: ['backbone', 'core', 'redundant'],
    capabilities: ['Core transit', 'Failover path', 'Uplink distribution'],
    dependencies: ['dist-east', 'dist-west', 'dns-01', 'dhcp-01'],
    position: { x: 560, y: 410 },
    metrics: [
      { label: 'Utilization', value: 44, unit: '%', trend: 'steady' },
      { label: 'Ports up', value: 42, trend: 'steady' },
      { label: 'Errors', value: 0.01, unit: '%', trend: 'steady' },
    ],
  },
  {
    id: 'dns-01',
    name: 'DNS Server',
    shortName: 'DNS',
    kind: 'server',
    layer: 'Services',
    zone: 'Server Room',
    description: 'Internal DNS service resolving hostnames for wired and wireless clients.',
    status: 'healthy',
    criticality: 'medium',
    exposure: 'internal',
    tags: ['dns', 'naming'],
    capabilities: ['Recursive lookups', 'Zone hosting', 'Forwarding'],
    dependencies: ['core-sw-a', 'core-sw-b', 'noc-monitor'],
    position: { x: 760, y: 140 },
    metrics: [
      { label: 'Queries', value: 42, unit: 'k/min', trend: 'up' },
      { label: 'Cache hit', value: 89, unit: '%', trend: 'steady' },
      { label: 'Timeouts', value: 0.4, unit: '%', trend: 'down' },
    ],
  },
  {
    id: 'dhcp-01',
    name: 'DHCP Server',
    shortName: 'DHC',
    kind: 'server',
    layer: 'Services',
    zone: 'Server Room',
    description: 'Leases IP addresses and network parameters to endpoints joining LAN and Wi-Fi.',
    status: 'healthy',
    criticality: 'medium',
    exposure: 'internal',
    tags: ['dhcp', 'addressing'],
    capabilities: ['Lease assignment', 'Scope management', 'Reservation handling'],
    dependencies: ['core-sw-a', 'core-sw-b', 'noc-monitor'],
    position: { x: 760, y: 505 },
    metrics: [
      { label: 'Active leases', value: 184, trend: 'up' },
      { label: 'Free pool', value: 31, unit: '%', trend: 'down' },
      { label: 'Failures', value: 0.1, unit: '%', trend: 'steady' },
    ],
  },
  {
    id: 'noc-monitor',
    name: 'NOC Monitor',
    shortName: 'NOC',
    kind: 'monitoring',
    layer: 'Operations',
    zone: 'NOC',
    description: 'Collects SNMP, flow and alerting data and exposes network health to operators.',
    status: 'healthy',
    criticality: 'medium',
    exposure: 'internal',
    tags: ['snmp', 'telemetry', 'alerts'],
    capabilities: ['Alerting', 'SNMP polling', 'Flow collection'],
    dependencies: ['core-sw-a', 'core-sw-b', 'perimeter-fw'],
    position: { x: 930, y: 320 },
    metrics: [
      { label: 'Checks', value: 2.4, unit: 'k/min', trend: 'up' },
      { label: 'Alerts', value: 9, unit: '/hour', trend: 'down' },
      { label: 'Coverage', value: 96, unit: '%', trend: 'steady' },
    ],
  },
];

const baseRelationships: Relationship[] = [
  {
    id: 'rel-edge-fw',
    source: 'edge-rtr',
    target: 'perimeter-fw',
    kind: 'routes',
    label: 'wan ingress',
    strength: 0.92,
    latencyMs: 8,
  },
  {
    id: 'rel-fw-core-a',
    source: 'perimeter-fw',
    target: 'core-sw-a',
    kind: 'protects',
    label: 'north core',
    strength: 0.88,
    latencyMs: 7,
  },
  {
    id: 'rel-fw-core-b',
    source: 'perimeter-fw',
    target: 'core-sw-b',
    kind: 'protects',
    label: 'south core',
    strength: 0.86,
    latencyMs: 7,
  },
  {
    id: 'rel-core-dns-a',
    source: 'core-sw-a',
    target: 'dns-01',
    kind: 'serves',
    label: 'dns upstream',
    strength: 0.83,
    latencyMs: 2,
  },
  {
    id: 'rel-core-dns-b',
    source: 'core-sw-b',
    target: 'dns-01',
    kind: 'serves',
    label: 'dns failover',
    strength: 0.79,
    latencyMs: 3,
  },
  {
    id: 'rel-core-dhcp-a',
    source: 'core-sw-a',
    target: 'dhcp-01',
    kind: 'serves',
    label: 'dhcp upstream',
    strength: 0.81,
    latencyMs: 2,
  },
  {
    id: 'rel-core-dhcp-b',
    source: 'core-sw-b',
    target: 'dhcp-01',
    kind: 'serves',
    label: 'dhcp failover',
    strength: 0.78,
    latencyMs: 3,
  },
  {
    id: 'rel-core-noc-a',
    source: 'core-sw-a',
    target: 'noc-monitor',
    kind: 'observes',
    label: 'telemetry north',
    strength: 0.64,
    latencyMs: 4,
  },
  {
    id: 'rel-core-noc-b',
    source: 'core-sw-b',
    target: 'noc-monitor',
    kind: 'observes',
    label: 'telemetry south',
    strength: 0.62,
    latencyMs: 4,
  },
  {
    id: 'rel-fw-noc',
    source: 'perimeter-fw',
    target: 'noc-monitor',
    kind: 'observes',
    label: 'security alerts',
    strength: 0.66,
    latencyMs: 6,
  },
];

const accessNodeTemplates = [
  {
    distributionId: 'dist-north',
    distributionName: 'Distribution North',
    distributionShortName: 'DN',
    zone: 'North Wing',
    accessCount: 11,
    wirelessCount: 1,
    offsetY: 0,
  },
  {
    distributionId: 'dist-south',
    distributionName: 'Distribution South',
    distributionShortName: 'DS',
    zone: 'South Wing',
    accessCount: 11,
    wirelessCount: 1,
    offsetY: 200,
  },
  {
    distributionId: 'dist-east',
    distributionName: 'Distribution East',
    distributionShortName: 'DE',
    zone: 'East Wing',
    accessCount: 10,
    wirelessCount: 0,
    offsetY: 400,
  },
  {
    distributionId: 'dist-west',
    distributionName: 'Distribution West',
    distributionShortName: 'DW',
    zone: 'West Wing',
    accessCount: 10,
    wirelessCount: 0,
    offsetY: 600,
  },
];

const statusCycle: NodeStatus[] = ['healthy', 'healthy', 'healthy', 'warning', 'healthy', 'critical'];

const createGeneratedNodes = () => {
  const nodes: NetworkNode[] = [];
  const relationships: Relationship[] = [];

  accessNodeTemplates.forEach((template, templateIndex) => {
    const coreTarget = templateIndex < 2 ? 'core-sw-a' : 'core-sw-b';
    const distributionNode: NetworkNode = {
      id: template.distributionId,
      name: template.distributionName,
      shortName: template.distributionShortName,
      kind: 'switch',
      layer: 'Distribution',
      zone: template.zone,
      description: `Aggregation switch distributing access traffic for ${template.zone.toLowerCase()}.`,
      status: templateIndex === 1 ? 'warning' : 'healthy',
      criticality: 'high',
      exposure: 'internal',
      tags: ['distribution', 'aggregation'],
      capabilities: ['Floor aggregation', 'Policy relay', 'Downstream uplinks'],
      dependencies: [coreTarget, 'dns-01', 'dhcp-01', 'noc-monitor'],
      position: { x: 980, y: 180 + template.offsetY },
      metrics: [
        { label: 'Uplinks', value: 6, trend: 'steady' },
        { label: 'Queue', value: 8 + templateIndex * 3, unit: 'frames', trend: 'up' },
        { label: 'Broadcast', value: 2.2 + templateIndex * 0.4, unit: '%', trend: 'steady' },
      ],
    };
    nodes.push(distributionNode);
    relationships.push({
      id: `rel-${coreTarget}-${template.distributionId}`,
      source: coreTarget,
      target: template.distributionId,
      kind: 'uplink',
      label: `${template.zone.toLowerCase()} uplink`,
      strength: 0.89 - templateIndex * 0.03,
      latencyMs: 3,
    });

    for (let index = 0; index < template.accessCount; index += 1) {
      const sequence = index + 1;
      const nodeId = `${template.distributionId}-acc-${sequence}`;
      const nodePositionX = 1320 + (index % 5) * 200;
      const nodePositionY = 90 + template.offsetY + Math.floor(index / 5) * 120;
      const status = statusCycle[(templateIndex + index) % statusCycle.length];

      nodes.push({
        id: nodeId,
        name: `${template.zone} Access ${sequence}`,
        shortName: `${template.distributionShortName}${sequence}`,
        kind: 'switch',
        layer: 'Access',
        zone: template.zone,
        description: `Access switch delivering LAN connectivity to desks and room clusters in ${template.zone.toLowerCase()}.`,
        status,
        criticality: index % 6 === 0 ? 'medium' : 'low',
        exposure: 'internal',
        tags: ['edge-access', index % 2 === 0 ? 'poe' : 'desk'],
        capabilities: ['Endpoint access', 'Port security', 'VLAN delivery'],
        dependencies: [template.distributionId, 'dns-01', 'dhcp-01'],
        position: { x: nodePositionX, y: nodePositionY },
        metrics: [
          { label: 'Clients', value: 22 + sequence * 3, trend: sequence % 2 === 0 ? 'up' : 'steady' },
          { label: 'Errors', value: Number((sequence * 0.14).toFixed(2)), unit: '%', trend: status === 'warning' ? 'up' : 'steady' },
          { label: 'PoE load', value: 34 + (sequence % 5) * 7, unit: '%', trend: 'steady' },
        ],
      });

      relationships.push({
        id: `rel-${template.distributionId}-${nodeId}`,
        source: template.distributionId,
        target: nodeId,
        kind: 'uplink',
        label: `edge ${sequence}`,
        strength: 0.67 + (sequence % 5) * 0.04,
        latencyMs: 2 + (sequence % 3),
      });
      relationships.push({
        id: `rel-${nodeId}-dns`,
        source: nodeId,
        target: 'dns-01',
        kind: 'serves',
        label: 'client dns',
        strength: 0.68,
        latencyMs: 5 + (sequence % 3),
      });
      relationships.push({
        id: `rel-${nodeId}-dhcp`,
        source: nodeId,
        target: 'dhcp-01',
        kind: 'serves',
        label: 'client dhcp',
        strength: 0.7,
        latencyMs: 6 + (sequence % 3),
      });
    }

    for (let index = 0; index < template.wirelessCount; index += 1) {
      const nodeId = `${template.distributionId}-wlc-${index + 1}`;
      nodes.push({
        id: nodeId,
        name: `${template.zone} Wireless Controller`,
        shortName: `${template.distributionShortName}W`,
        kind: 'wireless',
        layer: 'Access',
        zone: `${template.zone} Wi-Fi`,
        description: `Wireless aggregation for access points and SSIDs in ${template.zone.toLowerCase()}.`,
        status: 'healthy',
        criticality: 'medium',
        exposure: 'partner',
        tags: ['wifi', 'ssid', 'roaming'],
        capabilities: ['AP control', 'SSID policy', 'Roaming optimization'],
        dependencies: [template.distributionId, 'dns-01', 'dhcp-01'],
        position: { x: 1320, y: 450 + template.offsetY },
        metrics: [
          { label: 'APs', value: 14 + templateIndex * 3, trend: 'steady' },
          { label: 'Clients', value: 84 + templateIndex * 22, trend: 'up' },
          { label: 'Retries', value: 2 + templateIndex * 0.3, unit: '%', trend: 'steady' },
        ],
      });
      relationships.push({
        id: `rel-${template.distributionId}-${nodeId}`,
        source: template.distributionId,
        target: nodeId,
        kind: 'manages',
        label: 'wifi aggregation',
        strength: 0.72,
        latencyMs: 5,
      });
      relationships.push({
        id: `rel-${nodeId}-dns`,
        source: nodeId,
        target: 'dns-01',
        kind: 'serves',
        label: 'wifi dns',
        strength: 0.59,
        latencyMs: 8,
      });
      relationships.push({
        id: `rel-${nodeId}-dhcp`,
        source: nodeId,
        target: 'dhcp-01',
        kind: 'serves',
        label: 'wifi dhcp',
        strength: 0.63,
        latencyMs: 8,
      });
    }
  });

  return { nodes, relationships };
};

const generated = createGeneratedNodes();

const scenarios: SimulationScenario[] = [
  {
    id: 'scenario-latency-core',
    action: 'latency-spike',
    label: 'Latency on Core Switch A',
    targetNodeId: 'core-sw-a',
    description: 'Simulates congestion on the main core path affecting multiple distribution segments.',
  },
  {
    id: 'scenario-isolate-fw',
    action: 'isolate',
    label: 'Isolate Perimeter Firewall',
    targetNodeId: 'perimeter-fw',
    description: 'Models emergency isolation of the north-south security boundary.',
  },
  {
    id: 'scenario-upgrade-dist',
    action: 'firmware-upgrade',
    label: 'Upgrade Distribution North',
    targetNodeId: 'dist-north',
    description: 'Tests maintenance impact for a major aggregation switch.',
  },
];

export const mockDataset: TopologyDataset = {
  version: '1.0',
  meta: {
    title: 'Campus LAN Demo',
    description: 'Demo network topology sized to show dashboard behavior on roughly fifty nodes.',
    createdAt: '2026-04-18T12:00:00Z',
    author: 'Network Insight Demo',
    source: 'mock',
  },
  nodes: [...baseNodes, ...generated.nodes],
  relationships: [...baseRelationships, ...generated.relationships],
  scenarios,
};

const interpretationLibrary: Record<NodeKind, Omit<RoleInterpretation, 'confidence'>> = {
  router: {
    summary: 'Acts as the network border and determines how external traffic enters and leaves the organization.',
    responsibilities: ['Maintain external routes', 'Absorb edge failures', 'Preserve upstream reachability'],
    risks: ['Route instability affects the whole network', 'WAN edge faults quickly become user-visible'],
    leverage: ['Compare primary and fallback paths', 'Validate whether perimeter policies still permit traffic'],
  },
  switch: {
    summary: 'Provides switching fabric between VLANs and segments and determines whether a fault stays local or spreads.',
    responsibilities: ['Forward frames', 'Distribute uplinks', 'Aggregate endpoint segments'],
    risks: ['Oversubscription degrades multiple zones', 'Loop or uplink faults amplify quickly'],
    leverage: ['Track broadcast concentration', 'Evaluate whether downstream segments still have a safe path'],
  },
  firewall: {
    summary: 'Enforces trust boundaries and traffic policy at the edge of protected network segments.',
    responsibilities: ['Apply ACL policy', 'Inspect flows', 'Segment risky traffic'],
    risks: ['ACL mistakes block healthy traffic', 'Inspection saturation raises perimeter latency'],
    leverage: ['Test policy changes before rollout', 'Check whether the blast radius stays within one boundary'],
  },
  server: {
    summary: 'Supplies core infrastructure services that endpoints depend on before higher-level communication can work.',
    responsibilities: ['Provide foundational service', 'Answer client requests', 'Support endpoint onboarding'],
    risks: ['Service unavailability creates broad secondary symptoms', 'Timeouts may look like unrelated access faults'],
    leverage: ['Correlate client issues with service reachability', 'Estimate how long segments can tolerate degradation'],
  },
  wireless: {
    summary: 'Coordinates wireless access behavior and concentrates many mobile clients behind one control point.',
    responsibilities: ['Manage SSIDs', 'Coordinate APs', 'Control roaming behavior'],
    risks: ['Controller issues impact many clients at once', 'Policy drift causes inconsistent wireless access'],
    leverage: ['Compare wired and wireless blast radius', 'Stage firmware changes outside peak client periods'],
  },
  monitoring: {
    summary: 'Turns telemetry into operator visibility and helps confirm where topology degradation begins.',
    responsibilities: ['Poll devices', 'Correlate alarms', 'Expose health signals'],
    risks: ['Blind spots hide true failure scope', 'Alert noise delays intervention'],
    leverage: ['Verify simulated impact quickly', 'Highlight the first devices that would lose observability'],
  },
};

export const buildTreeGroups = (nodes: NetworkNode[]): TreeGroup[] =>
  [...new Set(nodes.map((node) => node.layer))].map((layer) => ({
    id: layer.toLowerCase().replace(/\s+/g, '-'),
    label: layer,
    nodes: nodes
      .filter((node) => node.layer === layer)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));

export const getNodeById = (nodes: NetworkNode[], nodeId: string) =>
  nodes.find((node) => node.id === nodeId);

export const getNeighborIds = (nodeId: string, relationships: Relationship[]) =>
  relationships.reduce<string[]>((acc, relation) => {
    if (relation.source === nodeId) {
      acc.push(relation.target);
    }
    if (relation.target === nodeId) {
      acc.push(relation.source);
    }
    return acc;
  }, []);

export const getRoleInterpretation = (
  node: NetworkNode,
  relationships: Relationship[],
): RoleInterpretation => {
  const neighbors = getNeighborIds(node.id, relationships);
  const libraryEntry = interpretationLibrary[node.kind];
  const confidence = Math.min(97, 68 + neighbors.length * 2 + node.capabilities.length);

  return {
    ...libraryEntry,
    confidence,
    summary: `${libraryEntry.summary} ${node.name} currently touches ${neighbors.length} adjacent links across ${node.layer.toLowerCase()} operations.`,
  };
};

export const simulateNodeChange = (
  node: NetworkNode,
  relationships: Relationship[],
  action: SimulationAction,
): SimulationResult => {
  const related = relationships.filter(
    (relation) => relation.source === node.id || relation.target === node.id,
  );
  const downstreamNodeIds = getNeighborIds(node.id, relationships);

  const templates: Record<
    SimulationAction,
    Omit<SimulationResult, 'downstreamNodeIds' | 'affectedRelationshipIds' | 'action'>
  > = {
    isolate: {
      title: `Isolate ${node.name}`,
      summary: 'Represents emergency shutdown or manual disconnection of the selected network element.',
      blastRadius: node.criticality === 'high' ? 'systemic' : 'elevated',
      directImpacts: [
        'Traffic or client sessions through the node are interrupted.',
        'Adjacent links must reconverge or fail over immediately.',
        'Monitoring sees a clear topology break around the selected element.',
      ],
      recommendations: [
        'Validate alternate uplinks before isolation.',
        'Check whether DNS and DHCP remain reachable from access segments.',
        'Use the graph overlay to confirm that the impact stays bounded.',
      ],
    },
    'latency-spike': {
      title: `Inject latency around ${node.name}`,
      summary: 'Models congestion, buffer pressure or degraded forwarding performance without a hard outage.',
      blastRadius:
        node.kind === 'switch' || node.kind === 'router' || node.kind === 'firewall'
          ? 'systemic'
          : 'elevated',
      directImpacts: [
        'Round-trip times rise on connected segments.',
        'Services depending on the node begin to queue and retry.',
        'Operators see performance decay before complete loss of reachability.',
      ],
      recommendations: [
        'Compare affected uplinks against utilization metrics.',
        'Verify whether only one segment or the whole core is impacted.',
        'Prepare mitigation before user-visible thresholds are crossed.',
      ],
    },
    'firmware-upgrade': {
      title: `Stage firmware upgrade on ${node.name}`,
      summary: 'Models planned maintenance with temporary churn, reconvergence and short-lived instability.',
      blastRadius: node.criticality === 'high' ? 'elevated' : 'contained',
      directImpacts: [
        'Links may flap briefly during reboot or control-plane restart.',
        'Dependent segments may see short interruptions.',
        'Monitoring generates maintenance-related alerts.',
      ],
      recommendations: [
        'Prefer low-traffic windows and confirm fallback path health.',
        'Drain dependent traffic where possible before upgrade.',
        'Observe blast radius progression in the graph during the maintenance window.',
      ],
    },
    'acl-change': {
      title: `Apply ACL change on ${node.name}`,
      summary: 'Tests policy modifications that can selectively block, permit or reshape network communication.',
      blastRadius: node.kind === 'firewall' ? 'systemic' : 'contained',
      directImpacts: [
        'Permitted and denied flows shift immediately after policy application.',
        'Some client services may fail while links still appear healthy.',
        'Alerting intensity increases on protected or monitored links.',
      ],
      recommendations: [
        'Validate policy against DNS and DHCP reachability first.',
        'Audit which segments lose permitted traffic.',
        'Apply staged rollout if the node sits on a high-criticality path.',
      ],
    },
  };

  return {
    action,
    ...templates[action],
    downstreamNodeIds,
    affectedRelationshipIds: related.map((relation) => relation.id),
  };
};

export const topLevelMetrics = (nodes: NetworkNode[], relationships: Relationship[]) => {
  const criticalNodes = nodes.filter((node) => node.criticality === 'high').length;
  const riskNodes = nodes.filter((node) => node.status !== 'healthy').length;
  const exposedNodes = nodes.filter((node) => node.exposure !== 'internal').length;

  return [
    {
      label: 'Loaded devices',
      value: nodes.length.toString(),
      caption: `${criticalNodes} perimeter or backbone devices`,
    },
    {
      label: 'Observed links',
      value: relationships.length.toString(),
      caption: `${relationships.filter((item) => item.latencyMs && item.latencyMs > 8).length} links above 8 ms`,
    },
    {
      label: 'Risk hotspots',
      value: riskNodes.toString(),
      caption: `${exposedNodes} perimeter or partner-facing elements`,
    },
  ];
};

export const applyTopologyFilters = (nodes: NetworkNode[], filters: TopologyFilters) =>
  nodes.filter((node) => {
    const matchesSearch =
      filters.search.trim().length === 0 ||
      `${node.name} ${node.shortName} ${node.zone} ${node.layer} ${node.kind}`
        .toLowerCase()
        .includes(filters.search.toLowerCase());
    const matchesLayer = filters.layer === 'all' || node.layer === filters.layer;
    const matchesZone = filters.zone === 'all' || node.zone === filters.zone;
    const matchesStatus = filters.status === 'all' || node.status === filters.status;

    return matchesSearch && matchesLayer && matchesZone && matchesStatus;
  });

export const filterRelationshipsByNodes = (
  relationships: Relationship[],
  nodes: NetworkNode[],
) => {
  const nodeIds = new Set(nodes.map((node) => node.id));
  return relationships.filter(
    (relationship) => nodeIds.has(relationship.source) && nodeIds.has(relationship.target),
  );
};
