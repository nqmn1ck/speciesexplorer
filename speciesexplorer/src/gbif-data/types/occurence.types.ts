export type ThreatenedCategory = "CR" | "EN" | "VU";

export interface GBIFOccurrence {
    scientificName: string;
    key: number;
    taxonKey: number;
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
}