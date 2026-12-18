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
    country: string | null = DEFAULT_COUNTRY,
    gadmGid?: string,
    scientificName?: string,
    iucnRedListCategory = DEFAULT_RED_LIST_CATEGORY,
    limit = 300,
    offset = 0,
    signal?: AbortSignal,
): Promise<GBIFOccurrence[]> {
    const { data } = await gbifApi.get<GBIFSearchResponse>("/occurrence/search", {
        params: {
            country: country || undefined,
            gadmGid,
            scientificName,
            iucnRedListCategory,
            hasCoordinate: true,
            hasGeospatialIssue: false,
            limit,
            offset
        },
        signal,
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
type FacetCount = { name: string, count: number };

export async function getDropdownOptions(
    facet: FacetOptions,
    country?: string,
    gadmGid?: string,
    iucnRedListCategory?: ThreatenedCategory
): Promise<FacetCount[]> {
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
    const { data: countries } = await gbifApi.get<
        { iso2: string, iso3: string }[]
    >("/enumeration/country");
    const countryIso3 = countries.find(
        (item) => item.iso2 === country
    )?.iso3;
    if (!countryIso3) {
        return [[], []] as [string[], string[]];
    }

    const {data} = await gbifApi.get("/occurrence/search", {
        params: {
            iucnRedListCategory,
            hasCoordinate: true,
            country,
            facet: "GADM_LEVEL_1_GID",
            facetLimit: 500,
            limit: 0
        }    
    });
    const gids: string[] = (data.facets[0]?.counts ?? []).map(
        (c: {name: string}) => c.name
    );

    const names: string[] = [];
    const matchingGids: string[] = [];
    for (let index = 0; index < gids.length; index += 5) {
        const batch = gids.slice(index, index + 5);
        const states = await Promise.all(
            batch.map(async (gid) => {
                const { data } = await gbifApi.get(`/geocode/gadm/${gid}`);
                return {
                    gid,
                    name: data.name ?? gid,
                    countryIso3: data.higherRegions?.[0]?.id,
                };
            })
        );
        states.forEach((state) => {
            if (state.countryIso3 === countryIso3) {
                names.push(state.name);
                matchingGids.push(state.gid);
            }
        });
    }
    return [names, matchingGids] as [string[], string[]];
}

/*
    Returns the scientificName field for ev
*/
export async function getScientificNameOptions(
    country?: string, state?: string, iucnRedListCategory?: ThreatenedCategory
) {
    return getDropdownOptions("SCIENTIFIC_NAME", country, state, iucnRedListCategory)
}

export async function getEnglishCommonName(taxonKey: number): Promise<string | null> {
    const response = await gbifApi.get<{
        results: {
            vernacularName: string;
            language?: string;
            preferred?: boolean;
        }[];
    }>(`/species/${taxonKey}/vernacularNames`);

    const englishNames = response.data.results.filter(
        (name) => name.language?.toLowerCase() === "eng"
    );
    const preferredName = englishNames.find((name) => name.preferred);
    return preferredName?.vernacularName ?? englishNames[0]?.vernacularName ?? null;
}

export async function searchGBIFByCommonName(searchTerm: string): Promise<number[]> {
    const response = await gbifApi.get<{
        results: {
            key: number;
            nubKey?: number;
        }[];
    }>("/species/search", {
        params: {
            q: searchTerm,
            qField: "VERNACULAR",
            rank: "SPECIES",
            status: "ACCEPTED",
            datasetKey: "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c",
            limit: 100,
        },
    });

    const candidateKeys = [
        ...new Set(
            response.data.results.flatMap((result) =>
                result.nubKey ? [result.key, result.nubKey] : [result.key]
            )
        ),
    ];

    const matchingKeys = await Promise.all(
        candidateKeys.map(async (taxonKey) => {
            const commonName = await getEnglishCommonName(taxonKey);
            return commonName?.toLowerCase().includes(searchTerm.toLowerCase())
                ? taxonKey
                : null;
        })
    );
    return matchingKeys.filter((key): key is number => key !== null);
}