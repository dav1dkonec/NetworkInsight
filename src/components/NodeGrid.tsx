import FiberManualRecordRoundedIcon from '@mui/icons-material/FiberManualRecordRounded';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { NetworkNode, Relationship } from '../types';

interface NodeGridProps {
  nodes: NetworkNode[];
  relationships: Relationship[];
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

const statusTint = {
  healthy: '#16a34a',
  warning: '#ea580c',
  critical: '#dc2626',
} as const;

export function NodeGrid({
  nodes,
  relationships,
  selectedNodeId,
  onSelectNode,
}: NodeGridProps) {
  const rows = nodes.map((node) => ({
    ...node,
    adjacencyCount: relationships.filter(
      (relation) => relation.source === node.id || relation.target === node.id,
    ).length,
  }));

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: 'name',
      headerName: 'Node',
      flex: 1.4,
      minWidth: 180,
      renderCell: ({ row }) => (
        <Stack justifyContent="center" sx={{ py: 1 }}>
          <Typography fontWeight={700}>{row.name}</Typography>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            {row.description}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'layer',
      headerName: 'Layer',
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: 'zone',
      headerName: 'Zone',
      minWidth: 110,
      flex: 0.6,
    },
    {
      field: 'status',
      headerName: 'Health',
      minWidth: 120,
      flex: 0.7,
      renderCell: (params) => {
        const value = params.value as NetworkNode['status'];

        return (
          <Chip
            size="small"
            icon={<FiberManualRecordRoundedIcon sx={{ color: `${statusTint[value]} !important` }} />}
            label={value}
            sx={{
              bgcolor: `${statusTint[value]}14`,
              color: statusTint[value],
              fontWeight: 700,
            }}
          />
        );
      },
    },
    {
      field: 'criticality',
      headerName: 'Criticality',
      minWidth: 120,
      flex: 0.7,
    },
    {
      field: 'exposure',
      headerName: 'Exposure',
      minWidth: 120,
      flex: 0.7,
    },
    {
      field: 'adjacencyCount',
      headerName: 'Adjacency',
      minWidth: 120,
      flex: 0.7,
    },
  ];

  return (
    <Paper sx={{ p: 2, overflow: 'hidden' }}>
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="h4">Data Grid</Typography>
      </Box>

      <Box sx={{ height: 420 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          rowHeight={72}
          disableColumnMenu
          disableRowSelectionOnClick
          hideFooter
          onRowClick={(params) => onSelectNode(params.row.id)}
          getRowClassName={(params) =>
            params.row.id === selectedNodeId ? 'network-insight-selected-row' : ''
          }
          sx={{
            '& .network-insight-selected-row': {
              backgroundColor: 'rgba(15,118,110,0.08)',
            },
          }}
        />
      </Box>
    </Paper>
  );
}
