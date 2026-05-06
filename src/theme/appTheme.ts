import type {} from '@mui/x-data-grid/themeAugmentation';
import { alpha, createTheme } from '@mui/material/styles';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f766e',
      dark: '#115e59',
      light: '#3eb8ab',
    },
    secondary: {
      main: '#f59e0b',
      dark: '#d97706',
      light: '#fbbf24',
    },
    info: {
      main: '#2563eb',
    },
    success: {
      main: '#16a34a',
    },
    warning: {
      main: '#ea580c',
    },
    error: {
      main: '#dc2626',
    },
    background: {
      default: '#eef4fb',
      paper: alpha('#ffffff', 0.84),
    },
    text: {
      primary: '#10233f',
      secondary: '#4b5f7a',
    },
  },
  typography: {
    fontFamily: '"Space Grotesk", "IBM Plex Sans", "Segoe UI", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 700,
      letterSpacing: '-0.04em',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      letterSpacing: '-0.03em',
    },
    h3: {
      fontSize: '1.35rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h4: {
      fontSize: '1.1rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(18px)',
          border: `1px solid ${alpha('#0f172a', 0.08)}`,
          boxShadow: '0 18px 36px rgba(16, 35, 63, 0.08)',
          backgroundImage: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        grouped: {
          border: 0,
          margin: 4,
          borderRadius: 10,
          '&.Mui-selected': {
            background: alpha('#0f766e', 0.12),
          },
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 0,
          backgroundColor: 'transparent',
        },
        columnHeaders: {
          backgroundColor: alpha('#0f172a', 0.03),
          borderBottom: `1px solid ${alpha('#0f172a', 0.08)}`,
        },
        cell: {
          borderBottom: `1px solid ${alpha('#0f172a', 0.06)}`,
        },
      },
    },
  },
});
