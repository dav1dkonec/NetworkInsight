import AnalyticsRoundedIcon from '@mui/icons-material/AnalyticsRounded';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import DatasetLinkedRoundedIcon from '@mui/icons-material/DatasetLinkedRounded';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { AppPage, DatasetMeta, WorkspaceMode } from '../types';

interface TopBarProps {
  datasetMeta: DatasetMeta;
  nodeCount: number;
  relationshipCount: number;
  activePage: AppPage;
  mode: WorkspaceMode;
  onPageChange: (page: AppPage) => void;
  onModeChange: (mode: WorkspaceMode) => void;
  onUploadClick: () => void;
  onResetDemo: () => void;
  onAboutClick: () => void;
}

export function TopBar({
  datasetMeta,
  nodeCount,
  relationshipCount,
  activePage,
  mode,
  onPageChange,
  onModeChange,
  onUploadClick,
  onResetDemo,
  onAboutClick,
}: TopBarProps) {
  return (
    <Paper
      sx={{
        px: 2,
        py: 1.25,
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 1fr) auto auto',
        alignItems: 'center',
        gap: 1.5,
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ minWidth: 0 }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(135deg, rgba(15,118,110,0.18), rgba(37,99,235,0.08))',
            flexShrink: 0,
          }}
        >
          <DatasetLinkedRoundedIcon />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h3" noWrap>
            Network Insight
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {datasetMeta.title}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ ml: 1 }}>
          <Chip icon={<HubOutlinedIcon />} size="small" label={`${nodeCount} devices`} />
          <Chip size="small" label={`${relationshipCount} links`} />
          <Chip size="small" label={datasetMeta.source} variant="outlined" />
        </Stack>
      </Stack>

      <ToggleButtonGroup
        exclusive
        size="small"
        value={activePage}
        onChange={(_event, nextPage: AppPage | null) => {
          if (nextPage) {
            onPageChange(nextPage);
          }
        }}
      >
        <ToggleButton value="overview">Overview</ToggleButton>
        <ToggleButton value="topology">Topology</ToggleButton>
        <ToggleButton value="simulation">Simulation</ToggleButton>
        <ToggleButton value="data">Data</ToggleButton>
      </ToggleButtonGroup>

      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={mode}
          onChange={(_event, nextMode: WorkspaceMode | null) => {
            if (nextMode) {
              onModeChange(nextMode);
            }
          }}
        >
          <ToggleButton value="analysis">
            <Stack direction="row" spacing={1} alignItems="center">
              <AnalyticsRoundedIcon fontSize="small" />
              <span>Analysis</span>
            </Stack>
          </ToggleButton>
          <ToggleButton value="edit">
            <Stack direction="row" spacing={1} alignItems="center">
              <ModeEditOutlineRoundedIcon fontSize="small" />
              <span>Edit</span>
            </Stack>
          </ToggleButton>
        </ToggleButtonGroup>

        <Button variant="contained" startIcon={<CloudUploadRoundedIcon />} onClick={onUploadClick}>
          Load JSON
        </Button>
        <Button size="small" variant="outlined" startIcon={<InfoOutlinedIcon />} onClick={onAboutClick}>
          About
        </Button>
        <Button size="small" variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={onResetDemo}>
          Demo
        </Button>
      </Stack>
    </Paper>
  );
}
