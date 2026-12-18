import type { SpeciesOccurrence } from "../../iNaturalist/types/species";

export const mockOccurrences: SpeciesOccurrence[] = [
  {
    id: 1,
    scientificName: "Panthera uncia",
    commonName: "Snow Leopard",
    latitude: 36.5,
    longitude: 75.0,
    country: "Pakistan",
    conservationStatus: "Vulnerable",
  },
  {
    id: 2,
    scientificName: "Pongo abelii",
    commonName: "Sumatran Orangutan",
    latitude: 2.5,
    longitude: 99.0,
    country: "Indonesia",
    conservationStatus: "Critically Endangered",
  },
  {
    id: 3,
    scientificName: "Gorilla beringei",
    commonName: "Mountain Gorilla",
    latitude: -1.0,
    longitude: 29.6,
    country: "Rwanda",
    conservationStatus: "Endangered",
  },
  {
    id: 4,
    scientificName: "Ailuropoda melanoleuca",
    commonName: "Giant Panda",
    latitude: 30.0,
    longitude: 103.0,
    country: "China",
    conservationStatus: "Vulnerable",
  },
  {
    id: 5,
    scientificName: "Panthera tigris sumatrae",
    commonName: "Sumatran Tiger",
    latitude: -0.5,
    longitude: 102.0,
    country: "Indonesia",
    conservationStatus: "Critically Endangered",
  },
];
