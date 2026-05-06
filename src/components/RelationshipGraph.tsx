import { useState } from 'react';
import FitScreenRoundedIcon from '@mui/icons-material/FitScreenRounded';
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded';
import ZoomOutRoundedIcon from '@mui/icons-material/ZoomOutRounded';
import { alpha } from '@mui/material/styles';
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { NetworkNode, Relationship } from '../types';

interface RelationshipGraphProps {
  nodes: NetworkNode[];
  relationships: Relationship[];
  selectedNodeId: string;
  impactedNodeIds: string[];
  impactedRelationshipIds: string[];
  fixedHeight?: boolean;
  onSelectNode: (nodeId: string) => void;
}

const statusColorMap = {
  healthy: '#16a34a',
  warning: '#ea580c',
  critical: '#dc2626',
} as const;

const relationColorMap = {
  routes: '#0f766e',
  uplink: '#2563eb',
  protects: '#d97706',
  observes: '#7c3aed',
  serves: '#0891b2',
  manages: '#14b8a6',
} as const;

export function RelationshipGraph({
  nodes,
  relationships,
  selectedNodeId,
  impactedNodeIds,
  impactedRelationshipIds,
  fixedHeight = false,
  onSelectNode,
}: RelationshipGraphProps) {
  const [zoom, setZoom] = useState(1);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);
  const nodeCount = nodes.length;
  const compactMode = nodeCount > 35;
  const nodeWidth = compactMode ? 88 : 116;
  const nodeHeight = compactMode ? 62 : 84;
  const haloRadius = compactMode ? 42 : 58;
  const canvasWidth = Math.max(1400, ...nodes.map((node) => node.position.x + 140));
  const canvasHeight = Math.max(900, ...nodes.map((node) => node.position.y + 140));
  const zoomedCanvasWidth = Math.round(canvasWidth * zoom);
  const zoomedCanvasHeight = Math.round(canvasHeight * zoom);

  return (
    <Paper
      sx={{
        p: 2.25,
        minHeight: fixedHeight ? 0 : 720,
        height: fixedHeight ? '100%' : undefined,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h4">Graph View</Typography>
        </Box>
        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
          alignItems="center"
        >
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{
              mr: 1,
              px: 0.75,
              py: 0.25,
              borderRadius: 2,
              border: '1px solid rgba(15,23,42,0.08)',
              backgroundColor: 'rgba(255,255,255,0.72)',
            }}
          >
            <Tooltip title="Zoom out">
              <span>
                <IconButton
                  size="small"
                  disabled={zoom <= 0.6}
                  onClick={() => setZoom((currentZoom) => Math.max(0.6, Number((currentZoom - 0.2).toFixed(1))))}
                >
                  <ZoomOutRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Typography variant="caption" sx={{ minWidth: 38, textAlign: 'center' }}>
              {Math.round(zoom * 100)}%
            </Typography>
            <Tooltip title="Reset zoom">
              <IconButton size="small" onClick={() => setZoom(1)}>
                <FitScreenRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Zoom in">
              <span>
                <IconButton
                  size="small"
                  disabled={zoom >= 1.8}
                  onClick={() => setZoom((currentZoom) => Math.min(1.8, Number((currentZoom + 0.2).toFixed(1))))}
                >
                  <ZoomInRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
          {Object.entries(relationColorMap).map(([kind, color]) => (
            <Chip
              key={kind}
              size="small"
              label={kind}
              sx={{
                bgcolor: alpha(color, 0.12),
                color,
                border: `1px solid ${alpha(color, 0.18)}`,
              }}
            />
          ))}
        </Stack>
      </Stack>

      <Box
        sx={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          borderRadius: 2,
          overflow: 'auto',
          border: '1px solid rgba(15,23,42,0.08)',
          background:
            'radial-gradient(circle at 20% 20%, rgba(15,118,110,0.16), transparent 26%), linear-gradient(180deg, rgba(255,255,255,0.98), rgba(236,243,251,0.95))',
        }}
      >
        <svg
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          style={{
            display: 'block',
            width: `${zoomedCanvasWidth}px`,
            height: `${zoomedCanvasHeight}px`,
          }}
        >
          <defs>
            <pattern
              id="insight-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(16,35,63,0.06)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={canvasWidth} height={canvasHeight} fill="url(#insight-grid)" />

          {relationships.map((relation) => {
            const source = nodes.find((node) => node.id === relation.source);
            const target = nodes.find((node) => node.id === relation.target);

            if (!source || !target) {
              return null;
            }

            const highlighted =
              impactedRelationshipIds.includes(relation.id) ||
              relation.source === selectedNodeId ||
              relation.target === selectedNodeId;
            const color = relationColorMap[relation.kind];
            const midX = (source.position.x + target.position.x) / 2;
            const midY = (source.position.y + target.position.y) / 2;
            const showRelationLabel = nodeCount <= 20;

            return (
              <g key={relation.id}>
                <line
                  x1={source.position.x}
                  y1={source.position.y}
                  x2={target.position.x}
                  y2={target.position.y}
                  stroke={color}
                  strokeOpacity={highlighted ? 0.9 : 0.28}
                  strokeWidth={highlighted ? 4 : 2}
                  strokeDasharray={relation.kind === 'observes' ? '8 10' : undefined}
                />
                {showRelationLabel ? (
                  <>
                    <rect
                      x={midX - 46}
                      y={midY - 13}
                      width="92"
                      height="26"
                      rx="8"
                      fill="rgba(255,255,255,0.84)"
                    />
                    <text
                      x={midX}
                      y={midY + 4}
                      textAnchor="middle"
                      style={{
                        fill: '#38506f',
                        fontSize: 12,
                        fontWeight: 700,
                        fontFamily: 'Space Grotesk, sans-serif',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {relation.label}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}

          {nodes.map((node) => {
            const active = node.id === selectedNodeId;
            const impacted = impactedNodeIds.includes(node.id);
            const color = statusColorMap[node.status];

            return (
              <g
                key={node.id}
                onClick={() => onSelectNode(node.id)}
                style={{ cursor: 'pointer' }}
              >
                {impacted ? (
                  <circle
                    cx={node.position.x}
                    cy={node.position.y}
                    r={haloRadius}
                    fill={alpha('#ea580c', 0.12)}
                  />
                ) : null}
                <rect
                  x={node.position.x - nodeWidth / 2}
                  y={node.position.y - nodeHeight / 2}
                  width={nodeWidth}
                  height={nodeHeight}
                  rx="14"
                  fill={active ? alpha('#0f766e', 0.16) : 'rgba(255,255,255,0.86)'}
                  stroke={active ? '#0f766e' : alpha(color, 0.52)}
                  strokeWidth={active ? 3 : impacted ? 2.5 : 1.5}
                />
                <circle
                  cx={node.position.x}
                  cy={node.position.y - (compactMode ? 11 : 14)}
                  r={compactMode ? 8 : 10}
                  fill={color}
                />
                <text
                  x={node.position.x}
                  y={node.position.y + (compactMode ? 7 : 10)}
                  textAnchor="middle"
                  style={{
                    fill: '#10233f',
                    fontSize: compactMode ? 13 : 15,
                    fontWeight: 700,
                    fontFamily: 'Space Grotesk, sans-serif',
                  }}
                >
                  {node.shortName}
                </text>
                <text
                  x={node.position.x}
                  y={node.position.y + (compactMode ? 23 : 28)}
                  textAnchor="middle"
                  style={{
                    fill: '#5b708c',
                    fontSize: compactMode ? 10 : 11,
                    fontWeight: 600,
                    fontFamily: 'IBM Plex Sans, sans-serif',
                  }}
                >
                  {compactMode ? node.kind : node.name}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>

      {selectedNode ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1.25 }}
        >
          Focused node: <strong>{selectedNode.name}</strong>. Orange overlays mark simulated impact.
        </Typography>
      ) : null}
    </Paper>
  );
}
