import { useMemo, type ReactNode } from "react";
import { createTheme, CssBaseline, ThemeProvider, useMediaQuery } from "@mui/material";

/** IUCN category colours, used by StatusChip. */
export const STATUS_COLORS: Record<string, string> = { VU: "#b58a00", EN: "#c25a12", CR: "#a8322a" };

/** Wrap the app once. Follows the OS light/dark setting. Edit the palette here to restyle everything. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: prefersDark ? "dark" : "light",
          primary: { main: prefersDark ? "#7fb597" : "#2f5d46" },
          background: prefersDark ? { default: "#151a17", paper: "#1d2420" } : { default: "#f4f5f0", paper: "#ffffff" },
        },
        shape: { borderRadius: 6 },
        components: {
          MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { textTransform: "none" } } },
          MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
          MuiFormControl: { defaultProps: { size: "small", fullWidth: true } },
        },
      }),
    [prefersDark]
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
