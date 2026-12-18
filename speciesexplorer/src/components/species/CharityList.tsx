import { Box, Typography } from "@mui/material";
import type { Charity } from "../../iNaturalist/types/species";

/**
 * PLACEHOLDER: "Help this species" section (US-31). Render a card per charity with name,
 * short description and an external link (target="_blank" rel="noopener noreferrer").
 * Show a friendly message when `charities` is empty.
 */
export function CharityList({ charities }: { charities: Charity[] }) {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Help this species</Typography>
      <Typography variant="body2" color="text.secondary">
        {charities.length ? `${charities.length} charity card(s) go here.` : "No charities listed yet."}
      </Typography>
    </Box>
  );
}
