import type { Occurrence, SpeciesFilters } from "../iNaturalist/types/species";
import {
  getOccurrences,
} from "../gbif-data/services/apiGbifService";
import type { GBIFOccurrence } from "../gbif-data/types/occurence.types";

export async function fetchOccurrences(filters: SpeciesFilters, signal: AbortSignal): Promise<Occurrence[]> {
  const statuses = filters.statuses.length > 0
    ? filters.statuses
    : ["VU", "EN", "CR"] as const;

  const responses = await Promise.all(
    statuses.map((status) =>
      getOccurrences(
        filters.country || null,
        filters.stateProvince || undefined,
        filters.search || undefined,
        status,
        300,
        0,
        signal,
      ),
    ),
  );

  const query = filters.search.trim().toLowerCase();
  return responses
    .flat()
    .filter((record) => {
      const searchable = `${record.scientificName} ${record.species ?? ""}`.toLowerCase();
      return !query || searchable.includes(query);
    })
    .map(toOccurrence);
}

function toOccurrence(record: GBIFOccurrence): Occurrence {
  return {
    key: String(record.key),
    speciesId: String(record.speciesKey ?? record.taxonKey ?? record.key),
    scientificName: record.scientificName,
    commonName: record.species,
    status: record.iucnRedListCategory ?? "EN",
    lat: record.decimalLatitude,
    lon: record.decimalLongitude,
    country: record.countryCode ?? record.country,
    stateProvince: record.stateProvince,
    eventDate: record.eventDate,
    kingdom: record.kingdom,
    family: record.family,
  };
}
