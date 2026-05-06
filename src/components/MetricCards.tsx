import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import DeviceHubOutlinedIcon from '@mui/icons-material/DeviceHubOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Box, Paper, Stack, Typography } from '@mui/material';

interface MetricCardItem {
  label: string;
  value: string;
  caption: string;
}

interface MetricCardsProps {
  items: MetricCardItem[];
}

const icons = [DeviceHubOutlinedIcon, BoltOutlinedIcon, VisibilityOutlinedIcon];

export function MetricCards({ items }: MetricCardsProps) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      sx={{ flexShrink: 0 }}
    >
      {items.map((item, index) => {
        const Icon = icons[index % icons.length];

        return (
          <Paper
            key={item.label}
            sx={{
              flex: 1,
              p: 1.75,
              background:
                'linear-gradient(145deg, rgba(255,255,255,0.88), rgba(238,244,251,0.92))',
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  background:
                    index === 1
                      ? 'linear-gradient(135deg, rgba(245,158,11,0.24), rgba(245,158,11,0.08))'
                      : 'linear-gradient(135deg, rgba(15,118,110,0.22), rgba(37,99,235,0.08))',
                }}
              >
                <Icon fontSize="small" />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {item.label}
                </Typography>
                <Typography variant="h4">{item.value}</Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {item.caption}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        );
      })}
    </Stack>
  );
}
