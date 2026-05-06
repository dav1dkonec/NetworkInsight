import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  FormControl,
  InputAdornment,
  InputLabel,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { TopologyFilters, TreeGroup } from '../types';

interface TopologySidebarProps {
  groups: TreeGroup[];
  selectedNodeId: string;
  filters: TopologyFilters;
  availableLayers: string[];
  availableZones: string[];
  totalNodeCount: number;
  filteredNodeCount: number;
  fillHeight?: boolean;
  onSelectNode: (nodeId: string) => void;
  onFiltersChange: (filters: TopologyFilters) => void;
}

export function TopologySidebar({
  groups,
  selectedNodeId,
  filters,
  availableLayers,
  availableZones,
  totalNodeCount,
  filteredNodeCount,
  fillHeight = false,
  onSelectNode,
  onFiltersChange,
}: TopologySidebarProps) {
  return (
    <Stack spacing={1.5} sx={{ height: fillHeight ? '100%' : undefined }}>
      <Paper
        sx={{
          p: 1.25,
          borderRadius: 2,
          border: '1px solid rgba(15,23,42,0.08)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.8), rgba(241,246,252,0.92))',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
          <FilterAltOutlinedIcon fontSize="small" />
          <Typography variant="subtitle2">Filters</Typography>
        </Stack>

        <Stack spacing={1.25}>
          <TextField
            size="small"
            value={filters.search}
            onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
            placeholder="Search device, layer, zone..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small">
            <InputLabel>Layer</InputLabel>
            <Select
              label="Layer"
              value={filters.layer}
              onChange={(event) => onFiltersChange({ ...filters, layer: event.target.value })}
            >
              <MenuItem value="all">All layers</MenuItem>
              {availableLayers.map((layer) => (
                <MenuItem key={layer} value={layer}>
                  {layer}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small">
            <InputLabel>Zone</InputLabel>
            <Select
              label="Zone"
              value={filters.zone}
              onChange={(event) => onFiltersChange({ ...filters, zone: event.target.value })}
            >
              <MenuItem value="all">All zones</MenuItem>
              {availableZones.map((zone) => (
                <MenuItem key={zone} value={zone}>
                  {zone}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={filters.status}
              onChange={(event) =>
                onFiltersChange({
                  ...filters,
                  status: event.target.value as TopologyFilters['status'],
                })
              }
            >
              <MenuItem value="all">All statuses</MenuItem>
              <MenuItem value="healthy">healthy</MenuItem>
              <MenuItem value="warning">warning</MenuItem>
              <MenuItem value="critical">critical</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper
        sx={{
          p: 1.5,
          flex: fillHeight ? 1 : undefined,
          minHeight: fillHeight ? 0 : undefined,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
          <Box>
            <Typography variant="h4">Topology Tree</Typography>
            <Typography variant="caption" color="text.secondary">
              Navigate network structure
            </Typography>
          </Box>
          <Chip icon={<HubOutlinedIcon />} label={`${filteredNodeCount}/${totalNodeCount}`} variant="outlined" />
        </Stack>

        <Box
          sx={{
            flex: fillHeight ? 1 : undefined,
            minHeight: fillHeight ? 0 : undefined,
            maxHeight: fillHeight ? undefined : '62vh',
            overflowY: 'auto',
            pr: 0.5,
          }}
        >
          {groups.map((group) => (
            <Accordion
              key={group.id}
              defaultExpanded={group.nodes.some((node) => node.id === selectedNodeId)}
              disableGutters
              elevation={0}
              sx={{ backgroundColor: 'transparent', '&::before': { display: 'none' } }}
            >
              <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle1">{group.label}</Typography>
                  <Chip size="small" label={group.nodes.length} sx={{ backgroundColor: 'rgba(15,118,110,0.1)' }} />
                </Stack>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                <List dense disablePadding>
                  {group.nodes.map((node) => {
                    const active = node.id === selectedNodeId;
                    return (
                      <ListItemButton
                        key={node.id}
                        selected={active}
                        onClick={() => onSelectNode(node.id)}
                        sx={{
                          py: 0.5,
                          my: 0.25,
                          borderRadius: 2,
                          alignItems: 'flex-start',
                          border: active ? '1px solid rgba(15,118,110,0.24)' : '1px solid transparent',
                        }}
                      >
                        <ListItemText
                          primary={node.name}
                          secondary={`${node.zone} • ${node.status}`}
                          primaryTypographyProps={{ fontWeight: active ? 700 : 600, fontSize: 14 }}
                          secondaryTypographyProps={{ color: 'text.secondary', fontSize: 12 }}
                        />
                      </ListItemButton>
                    );
                  })}
                </List>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Paper>
    </Stack>
  );
}
