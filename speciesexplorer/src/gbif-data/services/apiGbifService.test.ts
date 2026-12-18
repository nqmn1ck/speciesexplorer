import { beforeEach, describe, expect, it, vi } from "vitest";

const axiosMock = vi.hoisted(() => ({
  create: vi.fn(),
  get: vi.fn(),
}));

vi.mock("axios", () => {
  axiosMock.create.mockReturnValue({ get: axiosMock.get });
  return {
    default: {
      create: axiosMock.create,
    },
  };
});

import {
  getCountryOptions,
  getDropdownOptions,
  getEnglishCommonName,
  getOccurrences,
  getScientificNameOptions,
  getStateOptions,
  getUniqueOccurrences,
  searchGBIFByCommonName,
} from "./apiGbifService";

describe("GBIF API service", () => {
  beforeEach(() => {
    axiosMock.get.mockReset();
  });

  it("requests occurrences with filters and forwards the abort signal", async () => {
    const occurrence = {
      key: 42,
      scientificName: "Panthera tigris",
      decimalLatitude: 10,
      decimalLongitude: 20,
    };
    const signal = new AbortController().signal;
    axiosMock.get.mockResolvedValue({
      data: { results: [occurrence] },
    });

    await expect(
      getOccurrences("BR", "BRA.1_1", "Panthera", "VU", 25, 50, signal),
    ).resolves.toEqual([occurrence]);

    expect(axiosMock.get).toHaveBeenCalledWith("/occurrence/search", {
      params: {
        country: "BR",
        gadmGid: "BRA.1_1",
        scientificName: "Panthera",
        iucnRedListCategory: "VU",
        hasCoordinate: true,
        hasGeospatialIssue: false,
        limit: 25,
        offset: 50,
      },
      signal,
    });
  });

  it("uses default occurrence parameters", async () => {
    axiosMock.get.mockResolvedValue({ data: { results: [] } });

    await expect(getOccurrences()).resolves.toEqual([]);
    expect(axiosMock.get).toHaveBeenCalledWith("/occurrence/search", {
      params: {
        country: "US",
        gadmGid: undefined,
        scientificName: undefined,
        iucnRedListCategory: "EN",
        hasCoordinate: true,
        hasGeospatialIssue: false,
        limit: 300,
        offset: 0,
      },
      signal: undefined,
    });
  });

  it("propagates request errors", async () => {
    const error = new Error("GBIF unavailable");
    axiosMock.get.mockRejectedValue(error);

    await expect(getOccurrences()).rejects.toBe(error);
  });

  it("returns one occurrence for each species option", async () => {
    const speciesOptions = [
      { name: "100", count: 4 },
      { name: "200", count: 2 },
    ];
    const occurrences = [
      { key: 1, scientificName: "Species one", decimalLatitude: 1, decimalLongitude: 1 },
      { key: 2, scientificName: "Species two", decimalLatitude: 2, decimalLongitude: 2 },
    ];

    axiosMock.get.mockImplementation((_url, config) => {
      if (config?.params?.facet === "SPECIES_KEY") {
        return Promise.resolve({ data: { facets: [{ counts: speciesOptions }] } });
      }
      const speciesKey = Number(config?.params?.speciesKey);
      return Promise.resolve({
        data: { results: [occurrences[speciesKey === 100 ? 0 : 1]] },
      });
    });

    await expect(getUniqueOccurrences("US", "USA.1_1", "EN")).resolves.toEqual(
      occurrences,
    );
    expect(axiosMock.get).toHaveBeenCalledWith("/occurrence/search", {
      params: {
        iucnRedListCategory: "EN",
        hasCoordinate: true,
        country: "US",
        gadmGid: "USA.1_1",
        speciesKey: "100",
        limit: 1,
      },
    });
  });

  it("filters missing occurrences from unique species results", async () => {
    axiosMock.get.mockImplementation((_url, config) => {
      if (config?.params?.facet === "SPECIES_KEY") {
        return Promise.resolve({
          data: {
            facets: [{
              counts: [
                { name: "100", count: 1 },
                { name: "200", count: 1 },
              ],
            }],
          },
        });
      }
      return Promise.resolve({
        data: {
          results: config?.params?.speciesKey === "100"
            ? []
            : [{ key: 2, scientificName: "Species two" }],
        },
      });
    });

    await expect(getUniqueOccurrences()).resolves.toEqual([
      { key: 2, scientificName: "Species two" },
    ]);
  });

  it("reads facet counts and supports the country and scientific-name wrappers", async () => {
    axiosMock.get.mockResolvedValue({
      data: {
        facets: [{ counts: [{ name: "US", count: 12 }] }],
      },
    });

    await expect(getDropdownOptions("COUNTRY")).resolves.toEqual([
      { name: "US", count: 12 },
    ]);
    await expect(getCountryOptions()).resolves.toEqual([{ name: "US", count: 12 }]);
    await expect(
      getScientificNameOptions("US", "USA.1_1", "CR"),
    ).resolves.toEqual([{ name: "US", count: 12 }]);

    expect(axiosMock.get).toHaveBeenCalledWith("/occurrence/search", {
      params: {
        iucnRedListCategory: undefined,
        country: undefined,
        gadmGid: undefined,
        facet: "COUNTRY",
        facetLimit: 500,
        limit: 0,
      },
    });
    expect(axiosMock.get).toHaveBeenCalledWith("/occurrence/search", {
      params: {
        iucnRedListCategory: "CR",
        country: "US",
        gadmGid: "USA.1_1",
        facet: "SCIENTIFIC_NAME",
        facetLimit: 500,
        limit: 0,
      },
    });
  });

  it("returns an empty list when facet counts are absent", async () => {
    axiosMock.get.mockResolvedValue({ data: { facets: [] } });

    await expect(getDropdownOptions("COUNTRY")).resolves.toEqual([]);
  });

  it("filters state names by country and batches GADM requests", async () => {
    axiosMock.get.mockImplementation((url) => {
      if (url === "/enumeration/country") {
        return Promise.resolve({
          data: [{ iso2: "US", iso3: "USA" }],
        });
      }
      if (url === "/occurrence/search") {
        return Promise.resolve({
          data: {
            facets: [{
              counts: [
                { name: "USA.1_1", count: 1 },
                { name: "CAN.1_1", count: 1 },
                { name: "USA.1_2", count: 1 },
                { name: "USA.1_3", count: 1 },
                { name: "USA.1_4", count: 1 },
                { name: "USA.1_5", count: 1 },
              ],
            }],
          },
        });
      }
      const gid = url.split("/").at(-1);
      return Promise.resolve({
        data: {
          name: `State ${gid}`,
          higherRegions: [{ id: gid?.startsWith("USA") ? "USA" : "CAN" }],
        },
      });
    });

    await expect(getStateOptions("US", "EN")).resolves.toEqual([
      ["State USA.1_1", "State USA.1_2", "State USA.1_3", "State USA.1_4", "State USA.1_5"],
      ["USA.1_1", "USA.1_2", "USA.1_3", "USA.1_4", "USA.1_5"],
    ]);
    expect(axiosMock.get).toHaveBeenCalledWith("/geocode/gadm/USA.1_1");
    expect(axiosMock.get).toHaveBeenCalledWith("/geocode/gadm/CAN.1_1");
  });

  it("returns empty state lists when the country cannot be resolved", async () => {
    axiosMock.get.mockResolvedValue({
      data: [{ iso2: "GB", iso3: "GBR" }],
    });

    await expect(getStateOptions("US")).resolves.toEqual([[], []]);
    expect(axiosMock.get).toHaveBeenCalledTimes(1);
  });

  it("prefers a preferred English vernacular name", async () => {
    axiosMock.get.mockResolvedValue({
      data: {
        results: [
          { vernacularName: "Tiger", language: "eng" },
          { vernacularName: "Bengal tiger", language: "ENG", preferred: true },
          { vernacularName: "Tigre", language: "fra" },
        ],
      },
    });

    await expect(getEnglishCommonName(123)).resolves.toBe("Bengal tiger");
    expect(axiosMock.get).toHaveBeenCalledWith("/species/123/vernacularNames");
  });

  it("returns null when no English vernacular name exists", async () => {
    axiosMock.get.mockResolvedValue({
      data: {
        results: [
          { vernacularName: "Tigre", language: "fra" },
          { vernacularName: "Tiger", language: undefined },
        ],
      },
    });

    await expect(getEnglishCommonName(123)).resolves.toBeNull();
  });

  it("deduplicates candidate keys and returns only matching common names", async () => {
    axiosMock.get.mockImplementation((url) => {
      if (url === "/species/search") {
        return Promise.resolve({
          data: {
            results: [
              { key: 10, nubKey: 11 },
              { key: 10, nubKey: 11 },
              { key: 12 },
            ],
          },
        });
      }
      const name = url === "/species/10/vernacularNames"
        ? "Red Fox"
        : url === "/species/11/vernacularNames"
          ? "Fox"
          : "RED FOX";
      return Promise.resolve({
        data: {
          results: [{ vernacularName: name, language: "eng" }],
        },
      });
    });

    await expect(searchGBIFByCommonName("red fox")).resolves.toEqual([10, 12]);
    expect(axiosMock.get).toHaveBeenCalledWith("/species/search", {
      params: {
        q: "red fox",
        qField: "VERNACULAR",
        rank: "SPECIES",
        status: "ACCEPTED",
        datasetKey: "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c",
        limit: 100,
      },
    });
  });

  it("returns no keys when no common name matches", async () => {
    axiosMock.get.mockImplementation((url) => {
      if (url === "/species/search") {
        return Promise.resolve({
          data: { results: [{ key: 10 }] },
        });
      }
      return Promise.resolve({
        data: {
          results: [{ vernacularName: "Tiger", language: "eng" }],
        },
      });
    });

    await expect(searchGBIFByCommonName("red fox")).resolves.toEqual([]);
  });
});
