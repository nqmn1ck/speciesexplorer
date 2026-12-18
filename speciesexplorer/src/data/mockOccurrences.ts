import type { Occurrence } from "../iNaturalist/types/species";

/** Placeholder data so the UI works before the GBIF service is connected. */
export const MOCK_OCCURRENCES: Occurrence[] = [
  { key: "1", speciesId: "s1", scientificName: "Haliaeetus leucocephalus", commonName: "Bald Eagle", status: "VU", lat: 34.1, lon: -83.9, country: "US", stateProvince: "Georgia", locality: "Lake Lanier", eventDate: "2024-03-02", kingdom: "Animalia", family: "Accipitridae" },
  { key: "2", speciesId: "s1", scientificName: "Haliaeetus leucocephalus", commonName: "Bald Eagle", status: "VU", lat: 33.7, lon: -84.4, country: "US", stateProvince: "Georgia", locality: "Atlanta", eventDate: "2023-11-12", kingdom: "Animalia", family: "Accipitridae" },
  { key: "3", speciesId: "s2", scientificName: "Grus americana", commonName: "Whooping Crane", status: "EN", lat: 28.3, lon: -96.8, country: "US", stateProvince: "Texas", locality: "Aransas NWR", eventDate: "2024-01-20", kingdom: "Animalia", family: "Gruidae" },
  { key: "4", speciesId: "s3", scientificName: "Gymnogyps californianus", commonName: "California Condor", status: "CR", lat: 36.2, lon: -121.6, country: "US", stateProvince: "California", locality: "Big Sur", eventDate: "2024-05-09", kingdom: "Animalia", family: "Cathartidae" },
  { key: "5", speciesId: "s4", scientificName: "Pseudomys fieldi", commonName: "Shark Bay Mouse", status: "VU", lat: -25.9, lon: 113.6, country: "AU", stateProvince: "Western Australia", locality: "Dirk Hartog Island", eventDate: "2022-08-30", kingdom: "Animalia", family: "Muridae" },
];
