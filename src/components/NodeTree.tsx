import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { TreeGroup } from '../types';

interface NodeTreeProps {
  groups: TreeGroup[];
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

export function NodeTree({ groups, selectedNodeId, onSelectNode }: NodeTreeProps) {
  return (
    <Paper
      sx={{
        p: 1.25,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ px: 0.75, pb: 0.75, flexShrink: 0 }}
      >
        <Box>
          <Typography variant="h4">Topology Tree</Typography>
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Browse the network by layer.
          </Typography>
        </Box>
        <Chip
          icon={<HubOutlinedIcon />}
          label={`${groups.reduce((sum, group) => sum + group.nodes.length, 0)} nodes`}
          variant="outlined"
        />
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pr: 0.5 }}>
        {groups.map((group) => (
          <Accordion
            key={group.id}
            defaultExpanded
            disableGutters
            elevation={0}
            sx={{
              backgroundColor: 'transparent',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <Typography variant="subtitle1">{group.label}</Typography>
                <Chip
                  size="small"
                  label={group.nodes.length}
                  sx={{ backgroundColor: 'rgba(15,118,110,0.1)' }}
                />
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
                        my: 0.5,
                        borderRadius: 2,
                        alignItems: 'flex-start',
                        border: active ? '1px solid rgba(15,118,110,0.24)' : '1px solid transparent',
                      }}
                    >
                      <ListItemText
                        primary={node.name}
                        secondary={`${node.zone} • ${node.kind}`}
                        primaryTypographyProps={{ fontWeight: active ? 700 : 600 }}
                        secondaryTypographyProps={{ color: 'text.secondary' }}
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
  );
}
