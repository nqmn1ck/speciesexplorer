import type { Occurrence, Species } from "../types/species";

export function groupBySpecies(occurrences: Occurrence[]): Species[] {
  const map = new Map<string, Species>();
  for (const o of occurrences) {
    const existing = map.get(o.speciesId);
    if (existing) {
      existing.occurrences.push(o);
    } else {
      map.set(o.speciesId, {
        id: o.speciesId, scientificName: o.scientificName, commonName: o.commonName,
        status: o.status, kingdom: o.kingdom, family: o.family, occurrences: [o],
      });
    }
  }
  return [...map.values()].sort((a, b) => (a.commonName ?? a.scientificName).localeCompare(b.commonName ?? b.scientificName));
}
