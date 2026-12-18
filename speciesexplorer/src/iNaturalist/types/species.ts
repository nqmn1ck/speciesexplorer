export type ConservationStatus = "VU" | "EN" | "CR";

/** One GBIF occurrence record (one observation at one place). Used for map markers. */
export interface Occurrence {
  key: string;            // GBIF occurrence key
  speciesId: string;      // GBIF speciesKey 
  scientificName: string;
  commonName?: string;
  status: ConservationStatus;
  lat: number;
  lon: number;
  country?: string;
  stateProvince?: string;
  locality?: string;
  eventDate?: string;
  kingdom?: string;
  family?: string;
}

/** One occurrence formatted for the legacy interactive map. */
export interface SpeciesOccurrence {
  id: number;
  speciesId?: string;
  taxonKey?: number;
  scientificName: string;
  commonName: string;
  latitude: number;
  longitude: number;
  country: string;
  conservationStatus: string;
}

/** A species, built by grouping occurrences */
export interface Species {
  id: string;
  scientificName: string;
  commonName?: string;
  status: ConservationStatus;
  kingdom?: string;
  family?: string;
  occurrences: Occurrence[];
}

export interface SpeciesFilters {
  search: string;
  country: string;        // ISO 2-letter code, "" = all
  stateProvince: string;  // "" = all
  statuses: ConservationStatus[]; // empty = all three
}

export interface Charity { name: string; description: string; url: string }

export interface SpeciesDetailsData {
  species: Species;
  photos: string[];
  charities: Charity[];
}
