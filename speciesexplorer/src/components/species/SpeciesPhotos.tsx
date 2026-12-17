import { Box, Typography } from "@mui/material";

/**
 * PLACEHOLDER: photo gallery (US-24). Big image + prev/next + thumbnail strip.
 * When `photos` is empty, show a grey box saying "No photo available" (US-29).
 */
export function SpeciesPhotos({ photos }: { photos: string[] }) {
  return (
    <Box sx={{ height: 200, bgcolor: "action.hover", borderRadius: 1, display: "grid", placeItems: "center" }}>
      {photos.length ? (
        <Box
          component="img"
          src={photos[0]}
          alt="Species"
          sx={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 1 }}
        />
      ) : (
        <Typography variant="body2" color="text.secondary">
          No photo available
        </Typography>
      )}
    </Box>
  );
}
