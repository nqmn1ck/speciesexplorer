import type {
    GBIFOccurrence,
    GBIFOccurrenceResponse,
    GBIFOccurrenceSearchParams
} from "../types/occurence.types";

import type { GBIFSpecies} from "../types/species.types";

const BASE_URL = "https://api.gbif.org/v1";

async function getGBIFOccurrenceFetch(
    country: string | null, state: string | null, taxon: string | null
) {
    filteredUrl: string = "hi";
}