import { Box, Stack, Typography } from "@mui/material";
import type { SpeciesDetailsData } from "../../iNaturalist/types/species";
import { StatusChip } from "../ui/StatusChip";
import { SpeciesPhotos } from "./SpeciesPhotos";
import { SpeciesInfo } from "./SpeciesInfo";
import { CharityList } from "./CharityList";

/**
 * Details layout: photos, names + status, about, charities.
 * Loading / error states are handled outside by <AsyncView>, so this only renders loaded data.
 * Fill in the three child placeholders; this file is mostly done.
 */
export function SpeciesDetails({ data }: { data: SpeciesDetailsData }) {
  const { species, photos, charities } = data;
  return (
    <Stack spacing={3}>
      <SpeciesPhotos photos={photos} />
      <Box>
        <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{species.commonName ?? species.scientificName}</Typography>
          <StatusChip code={species.status} />
        </Stack>
        <Typography color="text.secondary" sx={{ fontStyle: "italic" }}>{species.scientificName}</Typography>
      </Box>
      <SpeciesInfo species={species} />
      <CharityList charities={charities} />
    </Stack>
  );
}
