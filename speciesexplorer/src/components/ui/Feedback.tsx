import type { ReactNode } from "react";
import { Alert, AlertTitle, Box, Button, CircularProgress, Skeleton as MuiSkeleton, Typography } from "@mui/material";

export function Spinner({ label = "Loading" }: { label?: string }) {
  return <CircularProgress size={28} aria-label={label} />;
}

/** Grey placeholder block; compose several to mimic the final layout. */
export function Skeleton({ width = "100%", height = 14 }: { width?: number | string; height?: number | string }) {
  return <MuiSkeleton variant="rounded" width={width} height={height} />;
}

type BannerProps = { title: string; message?: string; onRetry?: () => void; tone?: "error" | "info" };

export function Banner({ title, message, onRetry, tone = "error" }: BannerProps) {
  return (
    <Alert
      severity={tone}
      action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Try again</Button> : undefined}
    >
      <AlertTitle>{title}</AlertTitle>
      {message}
    </Alert>
  );
}

type EmptyProps = { title: string; message?: string; action?: ReactNode };

export function EmptyState({ title, message, action }: EmptyProps) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, py: 3, px: 2, textAlign: "center" }}>
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      {message && <Typography variant="body2" color="text.secondary">{message}</Typography>}
      {action}
    </Box>
  );
}

export function CenteredSpinner() {
  return <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}><Spinner /></Box>;
}
