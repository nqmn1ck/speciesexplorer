import { useEffect, useMemo, useState } from "react";
import InteractiveMap from "./map/InteractiveMap";
import {
  getEnglishCommonName,
  searchGBIFByCommonName,
} from "../gbif-data/services/apiGbifService";
import type {
  Species,
  SpeciesOccurrence,
} from "../iNaturalist/types/species";

const commonNameOverrides: Record<string, string> = {
  "Oryctolagus cuniculus (Linnaeus, 1758)": "European Rabbit",
};

export default function SpeciesExplorer({
  species,
  loading: pageLoading,
  error: pageError,
  onSelectOccurrence,
}: {
  species: Species[];
  loading: boolean;
  error: string | null;
  onSelectOccurrence: (occurrence: SpeciesOccurrence) => void;
}) {
  const [occurrences, setOccurrences] = useState<SpeciesOccurrence[]>([]);
  const [loading, setLoading] = useState(pageLoading);
  const [error, setError] = useState(pageError);
  const [search, setSearch] = useState("");
  const [selectedOccurrence, setSelectedOccurrence] =
    useState<SpeciesOccurrence | null>(null);

  const handleSelectOccurrence = async (occurrence: SpeciesOccurrence) => {
    onSelectOccurrence(occurrence);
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
        setLoading(pageLoading);
        setError(pageError);

        const response = species.flatMap((item) =>
          item.occurrences.map((occurrence) => ({
            ...occurrence,
            speciesId: item.id,
          })),
        );

        //keeps records with valid coordinates
        const mappedOccurrences: SpeciesOccurrence[] = response
          .filter(
            (record) =>
              typeof record.lat === "number" &&
              typeof record.lon === "number" &&
              Number.isFinite(record.lat) &&
              Number.isFinite(record.lon),
          )
          .map((record) => ({
            id: Number(record.key),
            speciesId: record.speciesId,
            taxonKey: Number(record.speciesId),
            scientificName: record.scientificName,
            commonName: record.commonName ?? record.scientificName,
            latitude: record.lat,
            longitude: record.lon,
            country: record.country ?? "Unknown",
            conservationStatus: record.status,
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
      }
    }
    loadOccurrences();
    return () => {
      cancelled = true;
    };
  }, [species, pageLoading, pageError]);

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
    <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
          <InteractiveMap
            occurrences={filteredOccurrences}
            selectedOccurrence={selectedOccurrence}
            onSelectOccurrence={handleSelectOccurrence}
          />
    </div>
  );
}
