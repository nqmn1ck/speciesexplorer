import axios from 'axios';
import type {
    GBIFOccurrence, GBIFSearchResponse,
    ThreatenedCategory
} from "../types/occurence.types";

const DEFAULT_COUNTRY = "US"
const DEFAULT_RED_LIST_CATEGORY: ThreatenedCategory = "EN"

export const gbifApi = axios.create({
    baseURL: "https://api.gbif.org/v1",
    timeout: 10_000,
    paramsSerializer: {indexes: null},
});

export async function getOccurrences(
    country = DEFAULT_COUNTRY,
    gadmGid?: string,
    scientificName?: string,
    iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY,
    limit = 300,
    offset = 0, 
): Promise<GBIFOccurrence[]> {
    const { data } = await gbifApi.get<GBIFSearchResponse>("/occurrence/search", {
        params: {
            country,
            gadmGid,
            scientificName,
            iucnRedListCategory,
            hasCoordinate: true,
            hasGeospatialIssue: false,
            limit,
            offset
        }
    });
    return data.results;
}

export async function getUniqueOccurrences(
    country = DEFAULT_COUNTRY,
    gadmGid?: string,
    iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY,
): Promise<GBIFOccurrence[]> {
    const speciesOptions = await getDropdownOptions("SPECIES_KEY", country, gadmGid, iucnRedListCategory);

    const data = await Promise.all(
        speciesOptions.map((s: {name: string}) =>
            gbifApi.get("/occurrence/search", {
                params: {
                    iucnRedListCategory,
                    hasCoordinate: true,
                    country,
                    gadmGid,
                    speciesKey: s.name,
                    limit: 1,
                }
            })
        )
    );
    return data.map((r) => r.data.results[0]).filter(Boolean);
}

/* 
    Options for country, state, and species dropdown menus
*/
type FacetOptions = "COUNTRY" | "STATE_PROVINCE" | "SCIENTIFIC_NAME" | "SPECIES_KEY";

export async function getDropdownOptions(
    facet: FacetOptions,
    country?: string,
    gadmGid?: string,
    iucnRedListCategory?: ThreatenedCategory
) {
    const { data } = await gbifApi.get("/occurrence/search", {
        params: {
            iucnRedListCategory,
            country,
            gadmGid,
            facet,
            facetLimit: 500,
            limit: 0
        }
    });
    return data.facets[0]?.counts ?? [];
}

export async function getCountryOptions() {
    return getDropdownOptions("COUNTRY")
}

export async function getStateOptions(
    country = DEFAULT_COUNTRY, iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY
) {
    const {data} = await gbifApi.get("/occurrence/search", {
        params: {
            iucnRedListCategory,
            country,
            facet: "GADM_LEVEL_1_GID",
            facetLimit: 500,
            limit: 0
        }    
    });
    const gids = data.facets[0]?.counts ?? [];
    return Promise.all(
        gids.map(async (g: {name: string; count: number}) => {
            const {data} = await gbifApi.get("/occurrence/search", {
                params: {
                    iucnRedListCategory,
                    gadmGid: g.name,
                    limit: 1
                }
            });
            return {
                value: g.name,
                label: data.results[0]?.gadm?.level1?.name ?? g.name,
                count: g.count
            };
        })
    );
}

export async function getScientificNameOptions(
    country = DEFAULT_COUNTRY, state?: string, iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY
) {
    return getDropdownOptions("SCIENTIFIC_NAME", country, state, iucnRedListCategory)
}