const USE_MOCK = true;


export async function fetchSpeciesPhotos(scientificName: string, signal: AbortSignal): Promise<string[]> {
  void scientificName; void signal;
  if (USE_MOCK) return [];
  throw new Error("iNaturalist service not implemented yet.");
}
