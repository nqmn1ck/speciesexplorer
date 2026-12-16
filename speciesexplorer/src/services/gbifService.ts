import type { Occurrence, SpeciesFilters } from "../types/species";
import { MOCK_OCCURRENCES } from "../data/mockOccurrences";

const USE_MOCK = true;

export async function fetchOccurrences(filters: SpeciesFilters, signal: AbortSignal): Promise<Occurrence[]> {
  if (USE_MOCK) return mockFetch(filters, signal);
  throw new Error("GBIF service not implemented yet.");
}

async function mockFetch(f: SpeciesFilters, signal: AbortSignal): Promise<Occurrence[]> {
  await new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, 400);
    signal.addEventListener("abort", () => { clearTimeout(id); reject(new DOMException("Aborted", "AbortError")); });
  });
  const q = f.search.trim().toLowerCase();
  return MOCK_OCCURRENCES.filter((o) =>
    (!f.country || o.country === f.country) &&
    (!f.stateProvince || o.stateProvince === f.stateProvince) &&
    (f.statuses.length === 0 || f.statuses.includes(o.status)) &&
    (!q || o.scientificName.toLowerCase().includes(q) || (o.commonName ?? "").toLowerCase().includes(q))
  );
}
