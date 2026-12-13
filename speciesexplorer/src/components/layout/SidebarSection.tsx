import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";

/** Groups related sidebar controls with optional heading and trailing action. */
export function SidebarSection({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section" sx={{ mb: 2 }}>
      {(title || action) && (
        <Stack direction="row" sx={{ mb: 1, justifyContent: "space-between", alignItems: "baseline" }}>
          {title && <Typography component="h2" variant="subtitle2">{title}</Typography>}
          {action}
        </Stack>
      )}
      {children}
    </Box>
  );
}
