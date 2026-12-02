import { createTheme } from "@mui/material/styles"

const theme = createTheme({
  spacing: 6,
  palette: {
    primary: {
      main: "#005cc6",
      dark: "#004a9f",
      light: "#b8d9ff",
    },
    success: {
      main: "#197a4b",
    },
    warning: {
      main: "#b76a00",
    },
    error: {
      main: "#bd2c36",
    },
    background: {
      default: "#f5f7fb",
      paper: "#ffffff",
    },
    text: {
      primary: "#172033",
      secondary: "#5f6b7d",
    },
    action: {
      hover: "#f1f5f9",
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 13,
    body1: { fontSize: '0.875rem', lineHeight: 1.45 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.45 },
    subtitle1: { fontSize: '0.9375rem', lineHeight: 1.4 },
    subtitle2: { fontSize: '0.8125rem', lineHeight: 1.4 },
    caption: { fontSize: '0.75rem', lineHeight: 1.4 },
    h4: { fontSize: 'clamp(1.25rem, 2vw, 1.625rem)', lineHeight: 1.25 },
    h5: {
      fontSize: 'clamp(1.125rem, 1.8vw, 1.375rem)',
      lineHeight: 1.3,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontSize: 'clamp(1rem, 1.5vw, 1.125rem)',
      lineHeight: 1.35,
      letterSpacing: "-0.01em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '#root': { width: '100%', minWidth: 0, minHeight: '100dvh' },
        body: { overflowWrap: 'anywhere' },
        'img': { maxWidth: '100%' },
        '@media (pointer: coarse)': {
          'body .MuiButton-root, body .MuiIconButton-root, body .MuiToggleButton-root, body .MuiMenuItem-root, body .MuiListItemButton-root': { minHeight: 44 },
          'body .MuiIconButton-root, body .MuiCheckbox-root, body .MuiRadio-root': { minWidth: 44, minHeight: 44 },
          'body .MuiInputBase-input': { fontSize: '1rem' },
        },
      },
    },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiFormControl: { defaultProps: { size: 'small', margin: 'none' } },
    MuiSelect: { defaultProps: { size: 'small' } },
    MuiInputBase: {
      defaultProps: { size: 'small' },
      styleOverrides: { root: { fontSize: '0.875rem', minWidth: 0 } },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginTop: 3, lineHeight: 1.3 } } },
    MuiIconButton: { defaultProps: { size: 'small' } },
    MuiCheckbox: { defaultProps: { size: 'small' } },
    MuiRadio: { defaultProps: { size: 'small' } },
    MuiSwitch: { defaultProps: { size: 'small' } },
    MuiChip: { defaultProps: { size: 'small' } },
    MuiToggleButtonGroup: { defaultProps: { size: 'small' } },
    MuiTable: { defaultProps: { size: 'small' } },
    MuiTableCell: { styleOverrides: { root: { padding: '6px 10px' } } },
    MuiTableContainer: { styleOverrides: { root: { maxWidth: '100%' } } },
    MuiList: { defaultProps: { dense: true } },
    MuiListItem: { styleOverrides: { root: { paddingTop: 3, paddingBottom: 3 } } },
    MuiListItemButton: { styleOverrides: { root: { minHeight: 36, paddingTop: 4, paddingBottom: 4 } } },
    MuiMenuItem: { styleOverrides: { root: { minHeight: 36, paddingTop: 5, paddingBottom: 5 } } },
    MuiAlert: { styleOverrides: { root: { padding: '2px 10px' }, message: { padding: '6px 0', minWidth: 0 } } },
    MuiDialogTitle: { styleOverrides: { root: { padding: '12px 16px' } } },
    MuiDialogContent: { styleOverrides: { root: { padding: '12px 16px' } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '8px 16px', flexWrap: 'wrap', gap: 6 } } },
    MuiCardHeader: { styleOverrides: { root: { padding: 12 }, content: { minWidth: 0 } } },
    MuiCardContent: { styleOverrides: { root: { padding: 12, '&:last-child': { paddingBottom: 12 } } } },
    MuiButton: {
      defaultProps: {
        size: 'small',
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 32,
          borderRadius: 10,
          textTransform: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          minWidth: 0,
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
        },
      },
    },
  },
});

export default theme;
