export interface GBIFOccurrence {}
export interface GBIFOccurrenceResponse {
    key: number;
    taxonKey: number;
    scientificName: string;
    species: string;
    decimalLatitude: number;
    decimalLongitude: number;
    coordinateUncertaintyInMeters: number;
    country: string;
    countryCode: string
}
export interface GBIFOccurrenceSearchParams {}