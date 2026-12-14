export interface GBIFOccurrence {
    key: number;
    scientificName: string;
    species: string;
    decimalLatitude: number;
    decimalLongitude: number;
    coordinateUncertaintyInMeters?: number;
    country?: string;
    countryCode?: string;
}
export interface GBIFOccurrenceResponse {
    offset: number;
    limit: number;
    endOfRecords: boolean;
    count: number;
    results: GBIFOccurrence[];
}
export interface GBIFOccurrenceSearchParams {
    country?: string;
    stateProvince?: string;
    taxonKey?: number;
    scientificName?: string;
    limit?: number;
}