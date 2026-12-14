import type {
    GBIFOccurrenceResponse,
    GBIFOccurrenceSearchParams
} from "../types/occurence.types";

const BASE_URL = "https://api.gbif.org/v1";

export async function getGBIFOccurrenceFetch(
    params: GBIFOccurrenceSearchParams = {}
): Promise<GBIFOccurrenceResponse> {
    const searchParams = new URLSearchParams();

    if (params.country) searchParams.set("country", params.country);
    if (params.stateProvince) searchParams.set("state_province", params.stateProvince);
    if (params.taxonKey) searchParams.set("taxon_key", String(params.taxonKey));
    if (params.scientificName) searchParams.set("scientific_name", params.scientificName);
    if (params.limit) searchParams.set("limit", String(params.limit));

    const response = await fetch(`${BASE_URL}/occurrence/search?${searchParams}`);
    if (!response.ok) {
        throw new Error(`GBIF request failed with status ${response.status}`);
    }

    return response.json() as Promise<GBIFOccurrenceResponse>;
}