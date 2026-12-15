export type ThreatenedCategory = "CR" | "EN" | "VU";

export interface GBIFOccurrence {
  scientificName: string;
  key: number;
  taxonKey?: number;
  speciesKey?: number;
  species?: string;
  iucnRedListCategory?: ThreatenedCategory;
  decimalLatitude: number;
  decimalLongitude: number;
  coordinateUncertaintyInMeters?: number;
  country?: string;
  countryCode?: string;
  stateProvince?: string;
  eventDate?: string;
  kingdom?: string;
  phylum?: string;
  order?: string;
  family?: string;
  genus?: string;
}

export interface GBIFSearchResponse {
  offset: number;
  limit: number;
  endOfRecords: boolean;
  count: number;
  results: GBIFOccurrence[];
  facets?: GBIFOccurrenceFacet[];
}

export type GBIFOccurrenceResponse = GBIFSearchResponse;

export interface GBIFOccurrenceSearchParams {
  country?: string;
  stateProvince?: string;
  taxonKey?: number;
  scientificName?: string;
  iucnRedListCategory?: ThreatenedCategory;
  hasCoordinate?: boolean;
  hasGeospatialIssue?: boolean;
  limit?: number;
  offset?: number;
  facet?: "COUNTRY" | "STATE_PROVINCE" | "SCIENTIFIC_NAME";
  facetLimit?: number;
}

export interface GBIFOccurrenceFacet {
  field: string;
  counts: Array<{ name: string; count: number }>;
}
