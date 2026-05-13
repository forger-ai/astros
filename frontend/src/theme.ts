import { createTheme } from "@mui/material/styles";

// Warm, holistic palette: cream backgrounds, dusk purple primary, sand accent.
const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#6b5b95",
      light: "#9a8bc4",
      dark: "#403266",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#d4a373",
      light: "#e9c8a6",
      dark: "#a07849",
      contrastText: "#2a2419",
    },
    background: {
      default: "#faf6f1",
      paper: "#ffffff",
    },
    text: {
      primary: "#2a2419",
      secondary: "#5e544a",
    },
    divider: "rgba(42, 36, 25, 0.08)",
  },
  typography: {
    fontFamily: [
      "Inter",
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      "sans-serif",
    ].join(","),
    h4: {
      fontWeight: 600,
      letterSpacing: "-0.01em",
    },
    h5: {
      fontWeight: 600,
      letterSpacing: "-0.01em",
    },
    h6: {
      fontWeight: 600,
      letterSpacing: "0",
    },
    body1: {
      lineHeight: 1.65,
    },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: "1px solid rgba(42, 36, 25, 0.08)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          borderRadius: 999,
          paddingInline: 22,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
  },
});

export default theme;

// A serif we layer on top of the body font for the sintonia and pregunta.
// Falls back to system serifs so we do not need to fetch a web font.
export const SERIF_FAMILY = [
  '"Cormorant Garamond"',
  "Georgia",
  '"Times New Roman"',
  "serif",
].join(",");
