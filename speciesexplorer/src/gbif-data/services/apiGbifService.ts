import axios from 'axios';
import type {
    GBIFOccurrence,
    GBIFOccurrenceResponse,
    GBIFOccurrenceSearchParams,
    GBIFSearchResponse,
    ThreatenedCategory
} from "../types/occurence.types";

const DEFAULT_COUNTRY = "US";
const DEFAULT_RED_LIST_CATEGORY: ThreatenedCategory = "EN";

export const gbifApi = axios.create({
    baseURL: "https://api.gbif.org/v1",
    timeout: 10_000,
    paramsSerializer: { indexes: null },
});

export async function getGBIFOccurrenceFetch(
    params: GBIFOccurrenceSearchParams = {},
): Promise<GBIFOccurrenceResponse> {
    const { data } = await gbifApi.get<GBIFSearchResponse>("/occurrence/search", {
        params,
    });
    return data;
}

export async function getOccurrences(
    country = DEFAULT_COUNTRY,
    stateProvince?: string,
    scientificName?: string,
    iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY,
    limit = 300,
    offset = 0,
): Promise<GBIFOccurrence[]> {
    const data = await getGBIFOccurrenceFetch({
        country,
        stateProvince,
        scientificName,
        iucnRedListCategory,
        hasCoordinate: true,
        hasGeospatialIssue: false,
        limit,
        offset,
    });
    return data.results;
}

export async function getDropdownOptions(
    facet: "COUNTRY" | "STATE_PROVINCE" | "SCIENTIFIC_NAME",
    country?: string,
    stateProvince?: string,
    iucnRedListCategory?: ThreatenedCategory,
) {
    const data = await getGBIFOccurrenceFetch({
        iucnRedListCategory,
        country,
        stateProvince,
        facet,
        facetLimit: 500,
        limit: 0,
    });
    return data.facets?.[0]?.counts ?? [];
}

export async function getCountryOptions() {
    return getDropdownOptions("COUNTRY");
}

export async function getStateOptions(country = DEFAULT_COUNTRY) {
    return getDropdownOptions("STATE_PROVINCE", country);
}

export async function getScientificNameOptions(
    country = DEFAULT_COUNTRY,
    state?: string,
    iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY,
) {
    return getDropdownOptions("SCIENTIFIC_NAME", country, state, iucnRedListCategory);
}