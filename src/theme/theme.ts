import { createTheme } from '@mui/material/styles';
import { COLORS } from './colors';
import { TYPOGRAPHY } from './typography';

const STANDARD_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.primary,
      dark: COLORS.primaryDark,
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
      lineHeight: 1.18,
      letterSpacing: '-0.025em',
      color: COLORS.ink,
    },
    h2: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 700,
      fontSize: TYPOGRAPHY.fluidHeading.h2,
      lineHeight: 1.22,
      letterSpacing: '-0.02em',
      color: COLORS.ink,
    },
    h3: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 700,
      fontSize: TYPOGRAPHY.fluidHeading.h3,
      lineHeight: 1.26,
      letterSpacing: '-0.015em',
      color: COLORS.ink,
    },
    h4: {
      fontFamily: TYPOGRAPHY.fontDisplay,
      fontWeight: 600,
      fontSize: TYPOGRAPHY.fluidHeading.h4,
      lineHeight: 1.32,
      color: COLORS.ink,
    },
    body1: {
      fontSize: '0.875rem',
      lineHeight: 1.55,
      color: COLORS.ink,
    },
    body2: {
      fontSize: '0.8125rem',
      lineHeight: 1.5,
      color: COLORS.muted,
    },
    caption: {
      fontSize: '0.75rem',
      color: COLORS.muted,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      fontSize: '0.875rem',
      letterSpacing: '-0.005em',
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
          transition: `border-color 200ms ${STANDARD_EASE}, box-shadow 200ms ${STANDARD_EASE}`,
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
          fontSize: '0.875rem',
          whiteSpace: 'nowrap',
          transition: `background-color 150ms ${STANDARD_EASE}, border-color 150ms ${STANDARD_EASE}, color 150ms ${STANDARD_EASE}, box-shadow 150ms ${STANDARD_EASE}, transform 120ms ${STANDARD_EASE}`,
          '&:active:not(.Mui-disabled)': {
            transform: 'scale(0.985)',
          },
          '&.Mui-focusVisible': {
            outline: `2px solid ${COLORS.primary}`,
            outlineOffset: 2,
          },
          '@media (max-width: 600px)': {
            minHeight: 44,
            paddingInline: 16,
          },
        },
        sizeSmall: {
          minHeight: 34,
          paddingInline: 14,
          paddingBlock: 5,
          fontSize: '0.8125rem',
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
        text: {
          color: COLORS.primary,
          '&:hover': {
            backgroundColor: COLORS.primarySoft,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          transition: `background-color 150ms ${STANDARD_EASE}, color 150ms ${STANDARD_EASE}`,
          '&:hover': {
            backgroundColor: COLORS.primarySoft,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: COLORS.white,
          fontSize: '0.875rem',
          transition: `border-color 150ms ${STANDARD_EASE}, box-shadow 150ms ${STANDARD_EASE}`,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.border,
            transition: `border-color 150ms ${STANDARD_EASE}`,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.borderStrong,
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(8, 72, 45, 0.1)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.primary,
            borderWidth: 1,
          },
          '&.MuiInputBase-sizeSmall .MuiOutlinedInput-input': {
            paddingBlock: 9,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          color: COLORS.muted,
          '&.Mui-focused': {
            color: COLORS.primary,
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          border: `1px solid ${COLORS.border}`,
          boxShadow: '0 12px 32px rgba(16, 20, 16, 0.1)',
          marginTop: 6,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: 8,
          marginInline: 6,
          paddingBlock: 8,
          transition: `background-color 150ms ${STANDARD_EASE}, color 150ms ${STANDARD_EASE}`,
          '&:hover': {
            backgroundColor: COLORS.primarySoft,
          },
          '&.Mui-selected': {
            backgroundColor: COLORS.mintLight,
            color: COLORS.primary,
            fontWeight: 500,
            '&:hover': {
              backgroundColor: COLORS.mint,
            },
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: COLORS.white,
            '& + .MuiSwitch-track': {
              backgroundColor: COLORS.primary,
              opacity: 1,
            },
          },
        },
        track: {
          backgroundColor: COLORS.borderStrong,
          opacity: 1,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: COLORS.borderStrong,
          '&.Mui-checked': {
            color: COLORS.primary,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          border: `1px solid ${COLORS.border}`,
          backgroundColor: COLORS.white,
          boxShadow: '0 18px 48px rgba(16, 20, 16, 0.14)',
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
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: COLORS.primary,
          height: 2,
          borderRadius: 9999,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          minHeight: 40,
          color: COLORS.muted,
          transition: `color 150ms ${STANDARD_EASE}`,
          '&.Mui-selected': {
            color: COLORS.primary,
            fontWeight: 600,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: COLORS.borderSubtle,
          fontSize: '0.875rem',
          padding: '12px 16px',
        },
        head: {
          fontWeight: 600,
          fontSize: '0.75rem',
          color: COLORS.muted,
          backgroundColor: COLORS.surfaceSubtle,
          borderBottomColor: COLORS.border,
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          padding: '11px 16px',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: `background-color 150ms ${STANDARD_EASE}`,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.ink,
          fontSize: '0.75rem',
          borderRadius: 8,
          padding: '6px 10px',
        },
      },
    },
  },
});
