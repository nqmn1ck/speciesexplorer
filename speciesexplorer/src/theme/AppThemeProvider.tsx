import { useMemo, type ReactNode } from "react";
import { createTheme, CssBaseline, ThemeProvider, useMediaQuery } from "@mui/material";

/** IUCN category colours, used by StatusChip. */
export const STATUS_COLORS: Record<string, string> = {
  VU: "var(--color-vu)",
  EN: "var(--color-en)",
  CR: "var(--color-cr)",
};

/** Wrap your app once. MUI colors and typography follow the tokens defined in index.css. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const theme = useMemo(
    () => {
      const css = getComputedStyle(document.documentElement);
      const token = (name: string) => css.getPropertyValue(name).trim();

      return createTheme({
        palette: {
          mode: prefersDark ? "dark" : "light",
          primary: { main: token("--accent") },
          background: { default: token("--bg"), paper: token("--bg") },
          text: { primary: token("--text") },
          divider: token("--border"),
        },
        shape: { borderRadius: Number.parseFloat(token("--radius")) },
        typography: {
          fontFamily: token("--sans"),
        },
      });
    },
    [prefersDark]
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
