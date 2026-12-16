import type { ReactNode } from "react";
import { Box, Button, Drawer, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";

const SIDEBAR_WIDTH = 320;

type Props = {
  topBar: ReactNode;
  /** Search, filters, and results list. */
  sidebar: ReactNode;
  /** Main content, e.g. the map. Put SidePanel inside it. */
  children: ReactNode;
  /** Mobile only: whether the filters sheet is open. */
  sidebarOpen: boolean;
  onSidebarOpenChange: (open: boolean) => void;
};

/**
 * Page layout: top bar, left sidebar, main area.
 * Desktop: sidebar beside the main area.
 * Mobile (below the md breakpoint): main area fills the screen, sidebar becomes a full-screen sheet.
 */
export function AppShell({ topBar, sidebar, children, sidebarOpen, onSidebarOpenChange }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
      {topBar}
      <Box sx={{ flex: 1, display: "flex", minHeight: 0 }}>
        {isMobile ? (
          <Drawer
            anchor="bottom"
            open={sidebarOpen}
            onClose={() => onSidebarOpenChange(false)}
            sx={{ "& .MuiDrawer-paper": { height: "100%", p: 2 } }}
          >
            <Stack sx={{ mb: 2, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Typography sx={{ fontWeight: 700 }}>Filters</Typography>
              <Button onClick={() => onSidebarOpenChange(false)}>Show results</Button>
            </Stack>
            <Box component="aside" aria-label="Search and filters">{sidebar}</Box>
          </Drawer>
        ) : (
          <Box component="aside" aria-label="Search and filters"
            sx={{ width: SIDEBAR_WIDTH, flexShrink: 0, overflowY: "auto", p: 2, borderRight: 1, borderColor: "divider" }}>
            {sidebar}
          </Box>
        )}
        <Box component="main" sx={{ flex: 1, position: "relative", overflow: "hidden", bgcolor: "action.hover" }}>
          {children}
          {isMobile && (
            <Button variant="contained" color="inherit" onClick={() => onSidebarOpenChange(true)}
              sx={{ position: "absolute", top: 12, left: 12, zIndex: 400, borderRadius: 5, bgcolor: "background.paper" }}>
              Filters
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
