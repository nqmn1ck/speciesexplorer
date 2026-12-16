import { useState } from 'react'
import './App.css'
import SpeciesProfile from './components/species-details/SpeciesRenderer'
import { Navigate, Route, Routes } from "react-router-dom";
import ExplorerPage from "./pages/ExplorerPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ExplorerPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
import { useEffect, useMemo, useState } from "react";
import InteractiveMap from "./components/map/InteractiveMap";
import {
  getGBIFOccurrenceFetch,
  gbifApi,
} from "./gbif-data/services/apiGbifService";
import type { SpeciesOccurrence } from "./types/species";
import "./App.css";

async function getEnglishCommonName(taxonKey: number): Promise<string | null> {
  const response = await gbifApi.get<{
    results: {
      vernacularName: string;
      language?: string;
      preferred?: boolean;
    }[];
  }>(`/species/${taxonKey}/vernacularNames`);

  const englishNames = response.data.results.filter(
    (name) => name.language?.toLowerCase() === "eng",
  );
  const preferredName = englishNames.find((name) => name.preferred);
  return (
    preferredName?.vernacularName ?? englishNames[0]?.vernacularName ?? null
  );
}

const commonNameOverrides: Record<string, string> = {
  "Oryctolagus cuniculus (Linnaeus, 1758)": "European Rabbit",
};

async function searchGBIFByCommonName(searchTerm: string): Promise<number[]> {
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
        result.nubKey ? [result.key, result.nubKey] : [result.key],
      ),
    ),
  ];

  const matchingKeys = await Promise.all(
    candidateKeys.map(async (taxonKey) => {
      const commonName = await getCachedEnglishCommonName(taxonKey);

      return commonName?.toLowerCase().includes(searchTerm.toLowerCase())
        ? taxonKey
        : null;
    }),
  );
  return matchingKeys.filter((key): key is number => key !== null);
}

const commonNameCache = new Map<number, string | null>();
async function getCachedEnglishCommonName(
  taxonKey: number,
): Promise<string | null> {
  if (commonNameCache.has(taxonKey)) {
    return commonNameCache.get(taxonKey)!;
  }
  const commonName = await getEnglishCommonName(taxonKey);
  commonNameCache.set(taxonKey, commonName);
  return commonName;
}

function App() {
  const [occurrences, setOccurrences] = useState<SpeciesOccurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedOccurrence, setSelectedOccurrence] =
    useState<SpeciesOccurrence | null>(null);

  const handleSelectOccurrence = async (occurrence: SpeciesOccurrence) => {
    const overrideName = commonNameOverrides[occurrence.scientificName];
    if (overrideName) {
      setSelectedOccurrence({
        ...occurrence,
        commonName: overrideName,
      });
      return;
    }
    setSelectedOccurrence(occurrence);
    if (!occurrence.taxonKey) return;
    try {
      const commonName = await getEnglishCommonName(occurrence.taxonKey);
      if (commonName) {
        setOccurrences((current) =>
          current.map((item) =>
            item.taxonKey === occurrence.taxonKey
              ? { ...item, commonName }
              : item,
          ),
        );
        setSelectedOccurrence((current) =>
          current?.id === occurrence.id ? { ...current, commonName } : current,
        );
      }
    } catch (error) {
      console.error("Unable to retrieve common name:", error);
    }
  };

  const [commonNameSearchTaxonKeys, setCommonNameSearchTaxonKeys] = useState<
    number[]
  >([]);
  useEffect(() => {
    const searchTerm = search.trim();

    if (!searchTerm) {
      setCommonNameSearchTaxonKeys([]);
      return;
    }

    let isCancelled = false;
    const searchTimer = setTimeout(async () => {
      try {
        const taxonKeys = await searchGBIFByCommonName(searchTerm);
        if (!isCancelled) {
          setCommonNameSearchTaxonKeys(taxonKeys);
        }
      } catch (error) {
        console.error("CommonName search failed:", error);
        if (!isCancelled) {
          setCommonNameSearchTaxonKeys([]);
        }
      }
    }, 100);
    return () => {
      isCancelled = true;
      clearTimeout(searchTimer);
    };
  }, [search]);

  const [selectedCountry, setSelectedCountry] = useState("All countries");

  useEffect(() => {
    let cancelled = false;

    async function loadOccurrences() {
      try {
        setLoading(true);
        setError(null);

        const response = await getGBIFOccurrenceFetch({
          iucnRedListCategory: "EN",
          hasCoordinate: true,
          hasGeospatialIssue: false,
          limit: 300,
        });

        //keeps records with valid coordinates
        const mappedOccurrences: SpeciesOccurrence[] = response.results
          .filter(
            (record) =>
              typeof record.decimalLatitude === "number" &&
              typeof record.decimalLongitude === "number" &&
              Number.isFinite(record.decimalLatitude) &&
              Number.isFinite(record.decimalLongitude),
          )
          .map((record) => ({
            id: record.key,
            taxonKey: record.taxonKey,
            scientificName: record.scientificName,
            commonName: record.species || record.scientificName,
            latitude: record.decimalLatitude,
            longitude: record.decimalLongitude,
            country: record.country || record.countryCode || "Unknown",
            conservationStatus: record.iucnRedListCategory ?? "Not available",
          }));
        if (!cancelled) {
          setOccurrences(mappedOccurrences);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load GBIF observations.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadOccurrences();
    return () => {
      cancelled = true;
    };
  }, []);
  const countries = Array.from(
    new Set(occurrences.map((occurrence) => occurrence.country)),
  ).sort();
  const filteredOccurrences = useMemo(
    () =>
      occurrences.filter((occurrence) => {
        const matchesSearch =
          !search.trim() ||
          occurrence.scientificName
            .toLowerCase()
            .includes(search.trim().toLowerCase()) ||
          occurrence.commonName
            .toLowerCase()
            .includes(search.trim().toLowerCase()) ||
          commonNameSearchTaxonKeys.includes(occurrence.taxonKey ?? -1);

        const matchesCountry =
          selectedCountry === "All countries" ||
          occurrence.country === selectedCountry;

        return matchesSearch && matchesCountry;
      }),
    [occurrences, search, selectedCountry, commonNameSearchTaxonKeys],
  );
  return (
    <div>
      <h1>Endangered Species Explorer</h1>
      {loading && <p>Loading species observations...</p>}
      {error && <p>Error loading observations: {error}</p>}
      {!loading && !error && (
        <>
          <div>
            <label htmlFor="species-search">Search species: </label>
            <input
              id="species-search"
              type="text"
              placeholder="Enter a species name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="country-filter">Filter by country: </label>
            <select
              id="country-filter"
              value={selectedCountry}
              onChange={(event) => setSelectedCountry(event.target.value)}
            >
              <option value="All countries">All countries</option>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCountry("All countries");
            }}
          >
            Clear Filters
          </button>
          <p>Showing {filteredOccurrences.length} observations from GBIF.</p>
          <InteractiveMap
            occurrences={filteredOccurrences}
            selectedOccurrence={selectedOccurrence}
            onSelectOccurrence={handleSelectOccurrence}
          />
          {selectedOccurrence && (
            <div className="species-info-panel">
              <h2>{selectedOccurrence.commonName}</h2>

              <p>
                <strong>Scientific Name:</strong>{" "}
                <em>{selectedOccurrence.scientificName}</em>
              </p>

              <p>
                <strong>Country:</strong> {selectedOccurrence.country}
              </p>

              <p>
                <strong>Conservation Status:</strong>{" "}
                {selectedOccurrence.conservationStatus || "Not available"}
              </p>

              <p>
                <strong>Latitude:</strong> {selectedOccurrence.latitude}
              </p>

              <p>
                <strong>Longitude:</strong> {selectedOccurrence.longitude}
              </p>
            </div>
          )}
          {filteredOccurrences.length === 0 && (
            <p>
              No species observations match your filters. Try changing your
              search or country.
            </p>
          )}
        </>
      )}
    </div>
  );
}
export default App;
