export interface SpeciesOccurrence {
  id: number;
  taxonKey?: number;
  scientificName: string;
  commonName: string;
  latitude: number;
  longitude: number;
  country: string;
  conservationStatus: string;
}
