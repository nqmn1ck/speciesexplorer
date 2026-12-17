import { Box, Typography } from "@mui/material";
import type { Species } from "../../iNaturalist/types/species";

/**
 * PLACEHOLDER: "About" section. Show GBIF fields: kingdom, family, last observed, locality.
 * (Everything needed is on `species` and `species.occurrences`.)
 */
export function SpeciesInfo({ species }: { species: Species }) {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>About</Typography>
      <Typography variant="body2" color="text.secondary">
        {species.family ?? "Family unknown"} · {species.occurrences.length} observation(s). Info fields go here.
      </Typography>
    </Box>
  );
}
