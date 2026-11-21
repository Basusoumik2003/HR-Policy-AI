import { createTheme } from '@mui/material/styles';
import { COLORS } from './colors';
import { TYPOGRAPHY } from './typography';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.primary,
      dark: '#063621',
      light: COLORS.mint,
      contrastText: COLORS.white,
    },
    secondary: {
      main: COLORS.mint,
      contrastText: COLORS.primary,
    },
    background: {
      default: COLORS.background,
      paper: COLORS.white,
    },
    text: {
      primary: COLORS.ink,
      secondary: COLORS.muted,
    },
    divider: COLORS.border,
    success: {
      main: COLORS.success,
    },
    warning: {
      main: COLORS.warning,
    },
    error: {
      main: COLORS.danger,
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: TYPOGRAPHY.fontBody,
    h1: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 700,
      fontSize: TYPOGRAPHY.fluidHeading.h1,
      lineHeight: 1.15,
      letterSpacing: '-0.025em',
      color: COLORS.ink,
    },
    h2: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 700,
      fontSize: TYPOGRAPHY.fluidHeading.h2,
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
      color: COLORS.ink,
    },
    h3: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 700,
      fontSize: TYPOGRAPHY.fluidHeading.h3,
      lineHeight: 1.25,
      letterSpacing: '-0.015em',
      color: COLORS.ink,
    },
    h4: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 600,
      fontSize: TYPOGRAPHY.fluidHeading.h4,
      lineHeight: 1.3,
      color: COLORS.ink,
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.55,
      color: COLORS.ink,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: COLORS.muted,
    },
    caption: {
      fontSize: '0.78rem',
      color: COLORS.muted,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      fontSize: '0.875rem',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: COLORS.background,
          color: COLORS.ink,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderColor: COLORS.border,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: `1px solid ${COLORS.border}`,
          backgroundColor: COLORS.white,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 9999,
          paddingInline: 18,
          paddingBlock: 8,
          minHeight: 40,
          fontWeight: 500,
          whiteSpace: 'nowrap',
          '@media (max-width: 600px)': {
            minHeight: 44,
            paddingInline: 16,
          },
        },
        sizeSmall: {
          minHeight: 34,
          paddingInline: 14,
          paddingBlock: 5,
          '@media (max-width: 600px)': {
            minHeight: 38,
          },
        },
        contained: {
          backgroundColor: COLORS.primary,
          color: COLORS.white,
          '&:hover': {
            backgroundColor: COLORS.primaryHover,
          },
        },
        outlined: {
          borderColor: COLORS.borderStrong,
          color: COLORS.ink,
          backgroundColor: COLORS.white,
          '&:hover': {
            borderColor: COLORS.primary,
            backgroundColor: COLORS.primarySoft,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 11,
          backgroundColor: COLORS.white,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.border,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.borderStrong,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.primary,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          border: `1px solid ${COLORS.border}`,
          backgroundColor: COLORS.white,
          maxHeight: 'calc(100dvh - 24px)',
          '@media (max-width: 600px)': {
            margin: 12,
            width: 'calc(100% - 24px)',
            maxWidth: 'calc(100% - 24px)',
            maxHeight: 'calc(100dvh - 24px)',
            borderRadius: 16,
          },
        },
        paperFullScreen: {
          '@media (max-width: 600px)': {
            margin: 0,
            width: '100%',
            maxWidth: '100%',
            maxHeight: '100dvh',
            height: '100dvh',
            borderRadius: 0,
            border: 'none',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: COLORS.border,
          fontSize: '0.875rem',
        },
        head: {
          fontWeight: 600,
          fontSize: '0.78rem',
          color: COLORS.muted,
          backgroundColor: '#FAFBF7',
          letterSpacing: '0.01em',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.ink,
          fontSize: '0.75rem',
          borderRadius: 8,
        },
      },
    },
  },
});
