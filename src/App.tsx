import { ChangeEvent, useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { DetailPanel } from './components/DetailPanel';
import { MetricCards } from './components/MetricCards';
import { NodeGrid } from './components/NodeGrid';
import { RelationshipGraph } from './components/RelationshipGraph';
import { TopBar } from './components/TopBar';
import { TopologySidebar } from './components/TopologySidebar';
import {
  applyTopologyFilters,
  buildTreeGroups,
  filterRelationshipsByNodes,
  getNodeById,
  getRoleInterpretation,
  mockDataset,
  simulateNodeChange,
  topLevelMetrics,
} from './data/mockNetwork';
import { parseTopologyDataset } from './data/topologyLoader';
import {
  AppPage,
  NetworkNode,
  SimulationAction,
  TopologyDataset,
  TopologyFilters,
  WorkspaceMode,
} from './types';

const defaultFilters: TopologyFilters = {
  search: '',
  layer: 'all',
  zone: 'all',
  status: 'all',
};

function App() {
  const [dataset, setDataset] = useState<TopologyDataset>(mockDataset);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(mockDataset.nodes[0]?.id ?? '');
  const [mode, setMode] = useState<WorkspaceMode>('analysis');
  const [activePage, setActivePage] = useState<AppPage>('overview');
  const [simulationAction, setSimulationAction] = useState<SimulationAction>('latency-spike');
  const [filters, setFilters] = useState<TopologyFilters>(defaultFilters);
  const [loadError, setLoadError] = useState<string>('');
  const [aboutOpen, setAboutOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const deferredSearch = useDeferredValue(filters.search);
  const effectiveFilters = { ...filters, search: deferredSearch };
  const filteredNodes = applyTopologyFilters(dataset.nodes, effectiveFilters);
  const filteredRelationships = filterRelationshipsByNodes(dataset.relationships, filteredNodes);
  const treeGroups = buildTreeGroups(filteredNodes);
  const selectedNode = getNodeById(dataset.nodes, selectedNodeId) ?? filteredNodes[0] ?? dataset.nodes[0] ?? null;
  const displayedRelationships =
    filteredNodes.length === dataset.nodes.length ? dataset.relationships : filteredRelationships;
  const interpretation = selectedNode
    ? getRoleInterpretation(selectedNode, dataset.relationships)
    : null;
  const simulationResult = selectedNode
    ? simulateNodeChange(selectedNode, dataset.relationships, simulationAction)
    : null;
  const metrics = topLevelMetrics(dataset.nodes, dataset.relationships);
  const availableLayers = [...new Set(dataset.nodes.map((node) => node.layer))].sort((a, b) => a.localeCompare(b));
  const availableZones = [...new Set(dataset.nodes.map((node) => node.zone))].sort((a, b) => a.localeCompare(b));

  useEffect(() => {
    if (filteredNodes.length === 0) {
      return;
    }

    const selectedStillVisible = filteredNodes.some((node) => node.id === selectedNodeId);
    if (!selectedStillVisible) {
      setSelectedNodeId(filteredNodes[0].id);
    }
  }, [filteredNodes, selectedNodeId]);

  const handlePatchNode = (nodeId: string, patch: Partial<NetworkNode>) => {
    setDataset((currentDataset) => ({
      ...currentDataset,
      nodes: currentDataset.nodes.map((node) => (node.id === nodeId ? { ...node, ...patch } : node)),
    }));
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleUploadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const raw = await file.text();
      const parsedDataset = parseTopologyDataset(raw);
      setDataset(parsedDataset);
      setFilters(defaultFilters);
      setSelectedNodeId(parsedDataset.nodes[0]?.id ?? '');
      setLoadError('');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load topology JSON.');
    } finally {
      event.target.value = '';
    }
  };

  const handleResetDemo = () => {
    setDataset(mockDataset);
    setFilters(defaultFilters);
    setSelectedNodeId(mockDataset.nodes[0]?.id ?? '');
    setLoadError('');
  };

  const renderEmptyDetail = () => (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Typography variant="h4">Detail</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        No device matches the current filters.
      </Typography>
    </Paper>
  );

  const renderSelectedDetail = (
    sticky = false,
    preferredSection: 'summary' | 'role' | 'simulation' = 'summary',
    stickyHeight = 'calc(100vh - 24px)',
  ) => (
    <Box
      sx={
        sticky
          ? {
              width: 380,
              minWidth: 380,
              height: stickyHeight,
              position: 'sticky',
              top: 12,
            }
          : undefined
      }
    >
      {selectedNode && interpretation && simulationResult ? (
        <DetailPanel
          node={selectedNode}
          relationships={dataset.relationships}
          interpretation={interpretation}
          simulationAction={simulationAction}
          simulationResult={simulationResult}
          mode={mode}
          preferredSection={preferredSection}
          onSimulationActionChange={setSimulationAction}
          onPatchNode={handlePatchNode}
        />
      ) : (
        renderEmptyDetail()
      )}
    </Box>
  );

  const renderTopologyPage = () => (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'stretch', height: 'calc(100vh - 185px)' }}>
      <Box
        sx={{
          width: 320,
          minWidth: 320,
          height: '100%',
          position: 'sticky',
          top: 12,
        }}
      >
        <TopologySidebar
          groups={treeGroups}
          selectedNodeId={selectedNode?.id ?? ''}
          filters={filters}
          availableLayers={availableLayers}
          availableZones={availableZones}
          totalNodeCount={dataset.nodes.length}
          filteredNodeCount={filteredNodes.length}
          fillHeight
          onSelectNode={setSelectedNodeId}
          onFiltersChange={setFilters}
        />
      </Box>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          position: 'sticky',
          top: 12,
        }}
      >
        <RelationshipGraph
          nodes={filteredNodes}
          relationships={displayedRelationships}
          selectedNodeId={selectedNode?.id ?? ''}
          impactedNodeIds={simulationResult?.downstreamNodeIds ?? []}
          impactedRelationshipIds={simulationResult?.affectedRelationshipIds ?? []}
          fixedHeight
          onSelectNode={setSelectedNodeId}
        />
      </Box>

      {renderSelectedDetail(true, 'summary', 'calc(100vh - 185px)')}
    </Box>
  );

  const renderOverviewPage = () => {
    const riskNodes = dataset.nodes.filter((node) => node.status !== 'healthy');
    const criticalNodes = dataset.nodes.filter((node) => node.criticality === 'high');
    const exposedNodes = dataset.nodes.filter((node) => node.exposure !== 'internal');

    return (
      <Stack spacing={1.5}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h2">Network Overview</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: 900 }}>
            High-level status of the loaded topology. Use this page to understand whether the dataset is
            worth deeper inspection, then continue to Topology or Simulation.
          </Typography>
        </Paper>

        <MetricCards items={metrics} />

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.5 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h4">Risk Hotspots</Typography>
            <Stack spacing={1} sx={{ mt: 1.5 }}>
              {riskNodes.slice(0, 6).map((node) => (
                <Chip
                  key={node.id}
                  label={`${node.name} · ${node.status}`}
                  color={node.status === 'critical' ? 'error' : 'warning'}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    setActivePage('topology');
                  }}
                />
              ))}
            </Stack>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h4">Critical Devices</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {criticalNodes.length} high-criticality devices are present in this topology.
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
              {[...new Set(criticalNodes.map((node) => node.layer))].map((layer) => (
                <Chip key={layer} label={layer} variant="outlined" />
              ))}
            </Stack>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h4">Exposure</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {exposedNodes.length} devices are external or partner-facing.
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
              {exposedNodes.slice(0, 5).map((node) => (
                <Chip key={node.id} label={node.name} />
              ))}
            </Stack>
          </Paper>
        </Box>
      </Stack>
    );
  };

  const renderSimulationPage = () => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 420px', gap: 1.5 }}>
      <Stack spacing={1.5}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h2">Simulation Workspace</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            Select a device and scenario, then inspect the estimated blast radius in the graph and detail panel.
          </Typography>
        </Paper>
        <RelationshipGraph
          nodes={filteredNodes}
          relationships={displayedRelationships}
          selectedNodeId={selectedNode?.id ?? ''}
          impactedNodeIds={simulationResult?.downstreamNodeIds ?? []}
          impactedRelationshipIds={simulationResult?.affectedRelationshipIds ?? []}
          onSelectNode={setSelectedNodeId}
        />
      </Stack>

      {renderSelectedDetail(true, 'simulation')}
    </Box>
  );

  const renderDataPage = () => (
    <Stack spacing={1.5}>
      <Paper sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="h2">Data</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            Imported dataset metadata, validation status and tabular inspection.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button variant="contained" onClick={handleUploadClick}>
            Load JSON
          </Button>
          <Button variant="outlined" onClick={handleResetDemo}>
            Reset demo
          </Button>
        </Stack>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 1.5 }}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h4">Dataset Metadata</Typography>
          <Stack spacing={1.25} sx={{ mt: 1.5 }}>
            <Typography variant="body2"><strong>Title:</strong> {dataset.meta.title}</Typography>
            <Typography variant="body2"><strong>Source:</strong> {dataset.meta.source}</Typography>
            <Typography variant="body2"><strong>Author:</strong> {dataset.meta.author}</Typography>
            <Typography variant="body2"><strong>Created:</strong> {dataset.meta.createdAt}</Typography>
            <Typography variant="body2"><strong>Version:</strong> {dataset.version}</Typography>
          </Stack>
        </Paper>

        <NodeGrid
          nodes={filteredNodes}
          relationships={displayedRelationships}
          selectedNodeId={selectedNode?.id ?? ''}
          onSelectNode={setSelectedNodeId}
        />
      </Box>
    </Stack>
  );

  const renderActivePage = () => {
    if (activePage === 'overview') {
      return renderOverviewPage();
    }
    if (activePage === 'simulation') {
      return renderSimulationPage();
    }
    if (activePage === 'data') {
      return renderDataPage();
    }
    return renderTopologyPage();
  };

  return (
    <Box sx={{ minHeight: '100vh', px: 1.5, py: 1.5 }}>
      <input ref={fileInputRef} type="file" accept="application/json,.json" hidden onChange={handleUploadFile} />

      <Stack spacing={1.5} sx={{ maxWidth: 1760, mx: 'auto' }}>
        <TopBar
          datasetMeta={dataset.meta}
          nodeCount={dataset.nodes.length}
          relationshipCount={dataset.relationships.length}
          activePage={activePage}
          mode={mode}
          onPageChange={setActivePage}
          onModeChange={setMode}
          onUploadClick={handleUploadClick}
          onResetDemo={handleResetDemo}
          onAboutClick={() => setAboutOpen(true)}
        />

        {loadError ? (
          <Paper sx={{ p: 1.25, border: '1px solid rgba(220,38,38,0.2)', color: 'error.main' }}>
            <Typography variant="body2">{loadError}</Typography>
          </Paper>
        ) : (
          <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>
            Load your own topology JSON or continue with the built-in demo dataset.
          </Typography>
        )}

        {renderActivePage()}
      </Stack>

      <Dialog open={aboutOpen} onClose={() => setAboutOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>About Network Insight</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5}>
            <Typography variant="body2">
              <strong>Author:</strong> David Konečný, A23B0289P
            </Typography>
            <Typography variant="body2">
              Network Insight is a GUI prototype for analyzing computer network topology. It focuses on
              synchronized views over the same dataset: graph, tree, filters, detail panel and data grid.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              The application supports loading topology data from JSON, selecting devices, interpreting
              their role and simulating operational impact such as isolation, latency spikes, firmware
              upgrades or ACL changes.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Technology: React, TypeScript, Vite and Material UI. Dataset currently loaded:
              {' '}
              <strong>{dataset.meta.title}</strong>.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAboutOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
