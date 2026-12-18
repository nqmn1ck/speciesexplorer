import type { ConservationStatus } from "./iNaturalist/types/species";

export const STATUS_OPTIONS: { value: ConservationStatus; label: string; description: string }[] = [
  { value: "VU", label: "VU", description: "Vulnerable" },
  { value: "EN", label: "EN", description: "Endangered" },
  { value: "CR", label: "CR", description: "Critically endangered" },
];


export const COUNTRY_OPTIONS = [
  { value: "US", label: "United States" },
  { value: "AU", label: "Australia" },
];

export const STATE_OPTIONS: Record<string, { value: string; label: string }[]> = {
  US: [{ value: "Georgia", label: "Georgia" }, { value: "Texas", label: "Texas" }, { value: "California", label: "California" }],
  AU: [{ value: "Western Australia", label: "Western Australia" }],
};