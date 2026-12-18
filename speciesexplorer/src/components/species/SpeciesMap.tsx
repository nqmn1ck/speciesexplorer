import { Box, Typography } from "@mui/material";
import type { Species } from "../../iNaturalist/types/species";

export interface SpeciesMapProps {
  /** Species currently shown (already filtered). Each has `occurrences` with lat/lon: one marker per occurrence. */
  species: Species[];
  selectedSpeciesId: string | null;
  /** Call when a marker is clicked. The page opens the details panel and highlights the list row. */
  onSelectSpecies: (speciesId: string) => void;
}

/**
 * PLACEHOLDER: replace the body with React Leaflet.
 *  - <MapContainer> + OpenStreetMap <TileLayer>
 *  - one <Marker> (or CircleMarker) per occurrence; style the selected species' markers differently
 *  - on marker click: onSelectSpecies(occurrence.speciesId)
 *  - when selectedSpeciesId changes (e.g. from a list click): fly to / fit bounds of that species' markers
 *  - fill the parent (height: 100%) and import "leaflet/dist/leaflet.css"
 * Loading / error / empty messages are handled outside, by <MapStatusOverlay>.
 */
export function SpeciesMap({ species, selectedSpeciesId }: SpeciesMapProps) {
  const markerCount = species.reduce((n, s) => n + s.occurrences.length, 0);
  return (
    <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", color: "text.secondary" }}>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>Leaflet map goes here</Typography>
        <Typography variant="body2">{markerCount} markers · selected: {selectedSpeciesId ?? "none"}</Typography>
      </Box>
    </Box>
  );
}
