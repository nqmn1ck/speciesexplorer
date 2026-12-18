import { Box, Paper, Typography } from "@mui/material";
import { Banner, Spinner } from "../ui/Feedback";

type Props = { loading: boolean; error?: string | null; isEmpty?: boolean; onRetry?: () => void };

/** Floating loading / error / empty message shown over the map. Renders nothing when all is well. */
export function MapStatusOverlay({ loading, error, isEmpty, onRetry }: Props) {
  if (!loading && !error && !isEmpty) return null;
  return (
    <Box sx={{ position: "absolute", top: 12, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 450, pointerEvents: "none", px: 2 }}>
      <Box sx={{ pointerEvents: "auto", maxWidth: 520, width: error ? "100%" : "auto" }}>
        {error ? (
          <Banner title="Couldn't load observations" message={error} onRetry={onRetry} />
        ) : (
          <Paper elevation={2} sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1, borderRadius: 5 }}>
            {loading && <Spinner label="Loading map" />}
            <Typography variant="body2">{loading ? "Loading map…" : "No observations match your filters."}</Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
}
