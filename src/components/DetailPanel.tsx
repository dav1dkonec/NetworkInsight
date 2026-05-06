import { useEffect, useState } from 'react';
import AutoGraphRoundedIcon from '@mui/icons-material/AutoGraphRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import PsychologyAltRoundedIcon from '@mui/icons-material/PsychologyAltRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import {
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  NetworkNode,
  NodeStatus,
  Relationship,
  RoleInterpretation,
  SimulationAction,
  SimulationResult,
  WorkspaceMode,
} from '../types';

interface DetailPanelProps {
  node: NetworkNode;
  relationships: Relationship[];
  interpretation: RoleInterpretation;
  simulationAction: SimulationAction;
  simulationResult: SimulationResult;
  mode: WorkspaceMode;
  preferredSection?: 'summary' | 'role' | 'simulation';
  onSimulationActionChange: (action: SimulationAction) => void;
  onPatchNode: (nodeId: string, patch: Partial<NetworkNode>) => void;
}

const availableActions: { value: SimulationAction; label: string }[] = [
  { value: 'isolate', label: 'Isolate node' },
  { value: 'latency-spike', label: 'Inject latency' },
  { value: 'firmware-upgrade', label: 'Firmware upgrade' },
  { value: 'acl-change', label: 'ACL policy change' },
];

export function DetailPanel({
  node,
  relationships,
  interpretation,
  simulationAction,
  simulationResult,
  mode,
  preferredSection = 'summary',
  onSimulationActionChange,
  onPatchNode,
}: DetailPanelProps) {
  const [activeSection, setActiveSection] = useState<'summary' | 'role' | 'simulation'>(preferredSection);
  const adjacency = relationships.filter(
    (relation) => relation.source === node.id || relation.target === node.id,
  );
  const healthValue = node.status === 'healthy' ? 92 : node.status === 'warning' ? 63 : 28;

  useEffect(() => {
    setActiveSection(preferredSection);
  }, [preferredSection, node.id]);

  return (
    <Paper
      sx={{
        p: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        spacing={2}
        sx={{ flexShrink: 0 }}
      >
        <Box>
          <Typography variant="h4">{node.name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {node.layer} • {node.zone} • {node.kind}
          </Typography>
        </Box>
        <Chip
          label={mode === 'analysis' ? 'Analysis mode' : 'Edit mode'}
          color={mode === 'analysis' ? 'primary' : 'secondary'}
          variant={mode === 'analysis' ? 'filled' : 'outlined'}
        />
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pr: 0.5, mt: 1.25 }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={activeSection}
          onChange={(_event, nextSection: 'summary' | 'role' | 'simulation' | null) => {
            if (nextSection) {
              setActiveSection(nextSection);
            }
          }}
          sx={{ mb: 1.5 }}
        >
          <ToggleButton value="summary">Summary</ToggleButton>
          <ToggleButton value="role">Role</ToggleButton>
          <ToggleButton value="simulation">Simulation</ToggleButton>
        </ToggleButtonGroup>

        {activeSection === 'summary' ? (
          <>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              {node.description}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 2 }}
            >
              {node.tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  sx={{ bgcolor: 'rgba(37,99,235,0.08)' }}
                />
              ))}
            </Stack>

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                background: 'linear-gradient(135deg, rgba(15,118,110,0.1), rgba(37,99,235,0.06))',
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1 }}
              >
                <Typography variant="subtitle1">Operational health</Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {healthValue}% confidence
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={healthValue}
                sx={{
                  height: 10,
                  borderRadius: 2,
                  bgcolor: alpha('#10233f', 0.08),
                }}
              />
              <Stack
                direction="row"
                spacing={1}
                flexWrap="wrap"
                useFlexGap
                sx={{ mt: 2 }}
              >
                <Chip label={`${adjacency.length} adjacent links`} />
                <Chip label={`${node.dependencies.length} declared dependencies`} />
                <Chip label={`${node.capabilities.length} active capabilities`} />
              </Stack>
            </Box>

            {mode === 'edit' ? (
              <>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ mb: 1 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ mb: 1.5 }}
                  >
                    <EditRoundedIcon color="secondary" />
                    <Typography variant="h4">Editing Controls</Typography>
                  </Stack>
                  <Stack spacing={1.5}>
                    <Select
                      size="small"
                      value={node.status}
                      onChange={(event) =>
                        onPatchNode(node.id, { status: event.target.value as NodeStatus })
                      }
                    >
                      <MenuItem value="healthy">healthy</MenuItem>
                      <MenuItem value="warning">warning</MenuItem>
                      <MenuItem value="critical">critical</MenuItem>
                    </Select>
                    <Select
                      size="small"
                      value={node.criticality}
                      onChange={(event) =>
                        onPatchNode(node.id, {
                          criticality: event.target.value as NetworkNode['criticality'],
                        })
                      }
                    >
                      <MenuItem value="low">low</MenuItem>
                      <MenuItem value="medium">medium</MenuItem>
                      <MenuItem value="high">high</MenuItem>
                    </Select>
                    <TextField
                      size="small"
                      label="Operator notes"
                      defaultValue={`Prepared maintenance window for ${node.name}.`}
                    />
                  </Stack>
                </Box>
              </>
            ) : null}
          </>
        ) : null}

        {activeSection === 'role' ? (
          <Box>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1.5 }}
            >
              <PsychologyAltRoundedIcon color="primary" />
              <Typography variant="h4">Role</Typography>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1.5 }}
            >
              {interpretation.summary}
            </Typography>
            <Chip
              icon={<AutoGraphRoundedIcon />}
              label={`${interpretation.confidence}% confidence`}
              sx={{ mb: 1.5, bgcolor: 'rgba(15,118,110,0.1)' }}
            />
            <Typography variant="subtitle2">Responsibilities</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1.25 }}
            >
              {interpretation.responsibilities.join(' • ')}
            </Typography>
            <Typography variant="subtitle2">Risk posture</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1.25 }}
            >
              {interpretation.risks.join(' • ')}
            </Typography>
            <Typography variant="subtitle2">Operator leverage</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {interpretation.leverage.join(' • ')}
            </Typography>
          </Box>
        ) : null}

        {activeSection === 'simulation' ? (
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              spacing={1}
              sx={{ mb: 1.5 }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <ScienceRoundedIcon color="secondary" />
                <Typography variant="h4">Simulation</Typography>
              </Stack>
              <Select
                size="small"
                value={simulationAction}
                onChange={(event) =>
                  onSimulationActionChange(event.target.value as SimulationAction)
                }
              >
                {availableActions.map((action) => (
                  <MenuItem
                    key={action.value}
                    value={action.value}
                  >
                    {action.label}
                  </MenuItem>
                ))}
              </Select>
            </Stack>

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                background:
                  simulationResult.blastRadius === 'systemic'
                    ? 'linear-gradient(135deg, rgba(220,38,38,0.12), rgba(245,158,11,0.1))'
                    : simulationResult.blastRadius === 'elevated'
                      ? 'linear-gradient(135deg, rgba(234,88,12,0.12), rgba(245,158,11,0.08))'
                      : 'linear-gradient(135deg, rgba(21,128,61,0.12), rgba(15,118,110,0.08))',
              }}
            >
              <Typography variant="subtitle1">{simulationResult.title}</Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, mb: 1.5 }}
              >
                {simulationResult.summary}
              </Typography>
              <Chip
                label={`Blast radius: ${simulationResult.blastRadius}`}
                color={
                  simulationResult.blastRadius === 'systemic'
                    ? 'error'
                    : simulationResult.blastRadius === 'elevated'
                      ? 'warning'
                      : 'success'
                }
                sx={{ mb: 1.5 }}
              />
              <Typography variant="subtitle2">Direct impacts</Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.25 }}
              >
                {simulationResult.directImpacts.join(' • ')}
              </Typography>
              <Typography variant="subtitle2">Recommended next actions</Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5 }}
              >
                {simulationResult.recommendations.join(' • ')}
              </Typography>
              <Button
                variant="contained"
                color="secondary"
                fullWidth
              >
                Apply scenario to graph overlay
              </Button>
            </Box>
          </Box>
        ) : null}
      </Box>
    </Paper>
  );
}
